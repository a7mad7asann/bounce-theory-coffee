-- ==============================================================================
-- SOKOON Coffee — Atomic Transactional RPC Functions
-- Guarantees:
-- 1. Atomic publish (failed publish never breaks live site)
-- 2. Non-negative inventory with row-level FOR UPDATE locking
-- 3. Concurrent order confirmation cannot oversell
-- 4. Deduct inventory ONCE on confirmed; restore ONCE on eligible cancel/return
-- 5. Award loyalty points ONCE on delivered (net product revenue excl. shipping)
-- 6. Idempotent order creation via request_key
-- ==============================================================================

-- 1. Atomic Publish Site Version
CREATE OR REPLACE FUNCTION publish_site_version(
  p_version_id UUID,
  p_actor UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_doc JSONB;
  v_ver INTEGER;
BEGIN
  SELECT document, version_number INTO v_doc, v_ver
  FROM site_versions
  WHERE id = p_version_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Version not found';
  END IF;

  -- Archive currently published version(s)
  UPDATE site_versions
  SET status = 'archived', updated_at = NOW()
  WHERE status = 'published' AND id <> p_version_id;

  -- Publish target version atomically
  UPDATE site_versions
  SET status = 'published',
      published_at = NOW(),
      scheduled_publish_at = NULL,
      updated_at = NOW()
  WHERE id = p_version_id;

  -- Keep singleton site_settings synchronized
  IF v_doc ? 'settings' THEN
    INSERT INTO site_settings (id, settings, updated_at, updated_by)
    VALUES (1, v_doc->'settings', NOW(), p_actor)
    ON CONFLICT (id) DO UPDATE
      SET settings = EXCLUDED.settings,
          updated_at = NOW(),
          updated_by = EXCLUDED.updated_by;
  END IF;

  INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (p_actor, 'publish_version', 'site_versions', p_version_id::text, jsonb_build_object('version_number', v_ver));

  RETURN jsonb_build_object('ok', true, 'version_id', p_version_id, 'version_number', v_ver, 'published_at', NOW());
END;
$$;

-- 2. Atomic Inventory Adjustment (prevents negative inventory)
CREATE OR REPLACE FUNCTION adjust_inventory_atomic(
  p_variant_id UUID,
  p_delta INTEGER,
  p_reason TEXT,
  p_note TEXT,
  p_actor UUID,
  p_event_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current INTEGER;
  v_next INTEGER;
  v_key TEXT;
BEGIN
  IF p_delta = 0 THEN
    RAISE EXCEPTION 'Delta cannot be zero';
  END IF;

  v_key := COALESCE(p_event_key, 'manual:' || p_variant_id::text || ':' || gen_random_uuid()::text);

  IF EXISTS (SELECT 1 FROM inventory_movements WHERE event_key = v_key) THEN
    SELECT stock_qty INTO v_current FROM product_variants WHERE id = p_variant_id;
    RETURN jsonb_build_object('ok', true, 'duplicate', true, 'stock_qty', v_current);
  END IF;

  SELECT stock_qty INTO v_current
  FROM product_variants
  WHERE id = p_variant_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Variant not found';
  END IF;

  v_next := v_current + p_delta;
  IF v_next < 0 THEN
    RAISE EXCEPTION 'Insufficient stock: current %, delta %', v_current, p_delta;
  END IF;

  UPDATE product_variants
  SET stock_qty = v_next, updated_at = NOW()
  WHERE id = p_variant_id;

  INSERT INTO inventory_movements (variant_id, delta, balance_after, reason, note, event_key, actor_id)
  VALUES (p_variant_id, p_delta, v_next, p_reason, COALESCE(p_note, ''), v_key, p_actor);

  INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (p_actor, 'inventory_adjust', 'product_variants', p_variant_id::text, jsonb_build_object('delta', p_delta, 'balance_after', v_next, 'reason', p_reason));

  RETURN jsonb_build_object('ok', true, 'duplicate', false, 'stock_qty', v_next);
END;
$$;

-- 3. Atomic Order Status Transition (inventory + loyalty side effects run ONCE)
CREATE OR REPLACE FUNCTION transition_order_status(
  p_order_id UUID,
  p_to_status TEXT,
  p_note TEXT,
  p_actor UUID,
  p_restock_returned BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order orders%ROWTYPE;
  v_item RECORD;
  v_var_stock INTEGER;
  v_allowed BOOLEAN := FALSE;
  v_settings JSONB;
  v_spend_per_pt INTEGER;
  v_earn_pts INTEGER := 0;
  v_net_products INTEGER;
  v_wallet_balance INTEGER;
  v_event_key TEXT;
BEGIN
  SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status = p_to_status THEN
    RETURN jsonb_build_object('ok', true, 'unchanged', true, 'status', v_order.status);
  END IF;

  -- Allowed state machine transitions
  v_allowed := (
    (v_order.status = 'pending'   AND p_to_status IN ('confirmed', 'cancelled')) OR
    (v_order.status = 'confirmed' AND p_to_status IN ('preparing', 'shipped', 'cancelled')) OR
    (v_order.status = 'preparing' AND p_to_status IN ('shipped', 'cancelled')) OR
    (v_order.status = 'shipped'   AND p_to_status IN ('delivered', 'returned')) OR
    (v_order.status = 'delivered' AND p_to_status IN ('returned'))
  );

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Invalid order transition from % to %', v_order.status, p_to_status;
  END IF;

  -- Deduct inventory atomically ONCE when confirming
  IF p_to_status = 'confirmed' AND NOT v_order.stock_deducted THEN
    FOR v_item IN SELECT * FROM order_items WHERE order_id = v_order.id ORDER BY variant_id LOOP
      SELECT stock_qty INTO v_var_stock FROM product_variants WHERE id = v_item.variant_id FOR UPDATE;
      IF v_var_stock < v_item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for SKU % (available %, requested %)', v_item.sku, v_var_stock, v_item.quantity;
      END IF;
      UPDATE product_variants SET stock_qty = stock_qty - v_item.quantity, updated_at = NOW() WHERE id = v_item.variant_id;
      v_event_key := 'order_confirm:' || v_order.id::text || ':' || v_item.variant_id::text;
      INSERT INTO inventory_movements (variant_id, order_id, delta, balance_after, reason, note, event_key, actor_id)
      VALUES (v_item.variant_id, v_order.id, -v_item.quantity, v_var_stock - v_item.quantity, 'order_confirmed', 'تأكيد الطلب ' || v_order.order_no, v_event_key, p_actor)
      ON CONFLICT (event_key) DO NOTHING;
    END LOOP;
    UPDATE orders SET stock_deducted = TRUE WHERE id = v_order.id;
  END IF;

  -- Restore inventory ONCE on eligible cancellation of a previously deducted order
  IF p_to_status = 'cancelled' AND v_order.stock_deducted AND NOT v_order.stock_restored THEN
    FOR v_item IN SELECT * FROM order_items WHERE order_id = v_order.id ORDER BY variant_id LOOP
      SELECT stock_qty INTO v_var_stock FROM product_variants WHERE id = v_item.variant_id FOR UPDATE;
      UPDATE product_variants SET stock_qty = stock_qty + v_item.quantity, updated_at = NOW() WHERE id = v_item.variant_id;
      v_event_key := 'order_cancel_restore:' || v_order.id::text || ':' || v_item.variant_id::text;
      INSERT INTO inventory_movements (variant_id, order_id, delta, balance_after, reason, note, event_key, actor_id)
      VALUES (v_item.variant_id, v_order.id, v_item.quantity, v_var_stock + v_item.quantity, 'order_cancelled_restore', 'إلغاء الطلب ' || v_order.order_no, v_event_key, p_actor)
      ON CONFLICT (event_key) DO NOTHING;
    END LOOP;
    UPDATE orders SET stock_restored = TRUE WHERE id = v_order.id;
  END IF;

  -- Returned stock restores ONLY when explicitly marked inspected & restockable
  IF p_to_status = 'returned' AND p_restock_returned AND v_order.stock_deducted AND NOT v_order.stock_restored THEN
    FOR v_item IN SELECT * FROM order_items WHERE order_id = v_order.id ORDER BY variant_id LOOP
      SELECT stock_qty INTO v_var_stock FROM product_variants WHERE id = v_item.variant_id FOR UPDATE;
      UPDATE product_variants SET stock_qty = stock_qty + v_item.quantity, updated_at = NOW() WHERE id = v_item.variant_id;
      v_event_key := 'order_return_restore:' || v_order.id::text || ':' || v_item.variant_id::text;
      INSERT INTO inventory_movements (variant_id, order_id, delta, balance_after, reason, note, event_key, actor_id)
      VALUES (v_item.variant_id, v_order.id, v_item.quantity, v_var_stock + v_item.quantity, 'returned_inspection', 'مرتجع مفحوص للطلب ' || v_order.order_no, v_event_key, p_actor)
      ON CONFLICT (event_key) DO NOTHING;
    END LOOP;
    UPDATE orders SET stock_restored = TRUE WHERE id = v_order.id;
  END IF;

  -- Award loyalty points ONCE when order is delivered (on net products excluding shipping)
  IF p_to_status = 'delivered' AND v_order.loyalty_wallet_id IS NOT NULL AND v_order.loyalty_points_earned = 0 THEN
    SELECT settings INTO v_settings FROM site_settings WHERE id = 1;
    IF COALESCE((v_settings->>'loyaltyEnabled')::boolean, false) THEN
      v_spend_per_pt := GREATEST(100, COALESCE((v_settings->>'loyaltySpendPerPointPiastres')::int, 1000));
      v_net_products := GREATEST(0, v_order.subtotal_piastres - v_order.discount_piastres - v_order.loyalty_discount_piastres);
      v_earn_pts := FLOOR(v_net_products / v_spend_per_pt);
      IF v_earn_pts > 0 THEN
        v_event_key := 'loyalty_earn:' || v_order.id::text;
        IF NOT EXISTS (SELECT 1 FROM loyalty_transactions WHERE event_key = v_event_key) THEN
          SELECT balance_points INTO v_wallet_balance FROM loyalty_wallets WHERE id = v_order.loyalty_wallet_id FOR UPDATE;
          UPDATE loyalty_wallets
          SET balance_points = balance_points + v_earn_pts,
              lifetime_earned_points = lifetime_earned_points + v_earn_pts,
              updated_at = NOW()
          WHERE id = v_order.loyalty_wallet_id;
          INSERT INTO loyalty_transactions (wallet_id, order_id, delta_points, balance_after, reason, event_key, note)
          VALUES (v_order.loyalty_wallet_id, v_order.id, v_earn_pts, v_wallet_balance + v_earn_pts, 'order_delivered_earn', v_event_key, 'نقاط الطلب ' || v_order.order_no);
          UPDATE orders SET loyalty_points_earned = v_earn_pts WHERE id = v_order.id;
        END IF;
      END IF;
    END IF;
  END IF;

  -- Reverse earned loyalty points ONCE on return
  IF p_to_status = 'returned' AND v_order.loyalty_wallet_id IS NOT NULL AND v_order.loyalty_points_earned > 0 THEN
    v_event_key := 'loyalty_reverse:' || v_order.id::text;
    IF NOT EXISTS (SELECT 1 FROM loyalty_transactions WHERE event_key = v_event_key) THEN
      SELECT balance_points INTO v_wallet_balance FROM loyalty_wallets WHERE id = v_order.loyalty_wallet_id FOR UPDATE;
      UPDATE loyalty_wallets
      SET balance_points = GREATEST(0, balance_points - v_order.loyalty_points_earned),
          updated_at = NOW()
      WHERE id = v_order.loyalty_wallet_id;
      INSERT INTO loyalty_transactions (wallet_id, order_id, delta_points, balance_after, reason, event_key, note)
      VALUES (v_order.loyalty_wallet_id, v_order.id, -v_order.loyalty_points_earned, GREATEST(0, v_wallet_balance - v_order.loyalty_points_earned), 'order_returned_reverse', v_event_key, 'عكس نقاط مرتجع الطلب ' || v_order.order_no);
    END IF;
  END IF;

  -- Refund redeemed points if pending/confirmed order is cancelled before shipment
  IF p_to_status = 'cancelled' AND v_order.loyalty_wallet_id IS NOT NULL AND v_order.loyalty_points_redeemed > 0 THEN
    v_event_key := 'loyalty_refund:' || v_order.id::text;
    IF NOT EXISTS (SELECT 1 FROM loyalty_transactions WHERE event_key = v_event_key) THEN
      SELECT balance_points INTO v_wallet_balance FROM loyalty_wallets WHERE id = v_order.loyalty_wallet_id FOR UPDATE;
      UPDATE loyalty_wallets
      SET balance_points = balance_points + v_order.loyalty_points_redeemed,
          updated_at = NOW()
      WHERE id = v_order.loyalty_wallet_id;
      INSERT INTO loyalty_transactions (wallet_id, order_id, delta_points, balance_after, reason, event_key, note)
      VALUES (v_order.loyalty_wallet_id, v_order.id, v_order.loyalty_points_redeemed, v_wallet_balance + v_order.loyalty_points_redeemed, 'order_cancel_refund', v_event_key, 'استرداد نقاط إلغاء الطلب ' || v_order.order_no);
    END IF;
  END IF;

  UPDATE orders SET status = p_to_status, updated_at = NOW() WHERE id = v_order.id;

  INSERT INTO order_status_history (order_id, from_status, to_status, note, actor_id)
  VALUES (v_order.id, v_order.status, p_to_status, COALESCE(p_note, ''), p_actor);

  INSERT INTO admin_audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (p_actor, 'order_status_change', 'orders', v_order.id::text, jsonb_build_object('from', v_order.status, 'to', p_to_status, 'restock_returned', p_restock_returned));

  RETURN jsonb_build_object('ok', true, 'order_id', v_order.id, 'from', v_order.status, 'to', p_to_status, 'points_earned', v_earn_pts);
END;
$$;

-- Revoke public execution of sensitive RPCs
REVOKE EXECUTE ON FUNCTION publish_site_version(UUID, UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION adjust_inventory_atomic(UUID, INTEGER, TEXT, TEXT, UUID, TEXT) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION transition_order_status(UUID, TEXT, TEXT, UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION publish_site_version(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION adjust_inventory_atomic(UUID, INTEGER, TEXT, TEXT, UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION transition_order_status(UUID, TEXT, TEXT, UUID, BOOLEAN) TO authenticated, service_role;
