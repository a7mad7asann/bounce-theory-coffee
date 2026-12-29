-- Only the service client supplies the server-computed monetary snapshots.
CREATE OR REPLACE FUNCTION public.create_pending_order(
  p_order jsonb, p_items jsonb, p_free_shipping boolean
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  saved orders%ROWTYPE;
  balance integer;
BEGIN
  IF coalesce(jsonb_array_length(p_items), 0) = 0 THEN
    RAISE EXCEPTION 'Missing items';
  END IF;

  INSERT INTO orders (
    order_no, request_key, governorate_code, governorate_name_ar, governorate_name_en,
    customer_name, customer_phone, delivery_address, order_notes, subtotal_piastres,
    discount_piastres, loyalty_discount_piastres, shipping_fee_piastres,
    actual_shipping_cost_piastres, total_piastres, coupon_id, coupon_code, campaign_id,
    utm_source, utm_medium, utm_campaign, utm_content, loyalty_wallet_id,
    loyalty_points_redeemed, whatsapp_message
  )
  SELECT order_no, request_key, governorate_code, governorate_name_ar, governorate_name_en,
    customer_name, customer_phone, delivery_address, order_notes, subtotal_piastres,
    discount_piastres, loyalty_discount_piastres, shipping_fee_piastres,
    actual_shipping_cost_piastres, total_piastres, coupon_id, coupon_code, campaign_id,
    utm_source, utm_medium, utm_campaign, utm_content, loyalty_wallet_id,
    loyalty_points_redeemed, whatsapp_message
  FROM jsonb_populate_record(NULL::orders, p_order)
  ON CONFLICT (request_key) DO NOTHING RETURNING * INTO saved;

  IF NOT FOUND THEN
    SELECT * INTO STRICT saved FROM orders WHERE request_key = p_order->>'request_key';
    IF NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = saved.id) THEN
      RAISE EXCEPTION 'Incomplete existing order';
    END IF;
    RETURN jsonb_build_object('order', saved, 'duplicate', true);
  END IF;

  INSERT INTO order_items (order_id, variant_id, sku, slug, name_ar, name_en,
    roast, blend, size_label, quantity, unit_price_piastres, unit_cost_piastres, line_total_piastres, line_discount_piastres)
  SELECT saved.id, variant_id, sku, slug, name_ar, name_en, roast, blend, size_label,
    quantity, unit_price_piastres, unit_cost_piastres, line_total_piastres, coalesce(line_discount_piastres, 0)
  FROM jsonb_populate_recordset(NULL::order_items, p_items);

  INSERT INTO order_status_history (order_id, to_status, note)
  VALUES (saved.id, 'pending', 'تم إنشاء الطلب من الموقع قبل فتح واتساب');

  IF saved.coupon_id IS NOT NULL THEN
    UPDATE coupons SET usage_count = usage_count + 1
    WHERE id = saved.coupon_id AND active
      AND (usage_limit IS NULL OR usage_count < usage_limit)
      AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now());
    IF NOT FOUND THEN RAISE EXCEPTION 'Coupon unavailable'; END IF;
    INSERT INTO coupon_redemptions (coupon_id, order_id, discount_applied_piastres, free_shipping_applied)
    VALUES (saved.coupon_id, saved.id, saved.discount_piastres, p_free_shipping);
  END IF;

  IF saved.loyalty_points_redeemed > 0 THEN
    UPDATE loyalty_wallets SET balance_points = balance_points - saved.loyalty_points_redeemed,
      lifetime_redeemed_points = lifetime_redeemed_points + saved.loyalty_points_redeemed
    WHERE id = saved.loyalty_wallet_id AND active AND (expires_at IS NULL OR expires_at > now())
      AND balance_points >= saved.loyalty_points_redeemed
    RETURNING balance_points INTO balance;
    IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient loyalty balance'; END IF;
    INSERT INTO loyalty_transactions (wallet_id, order_id, delta_points, balance_after, reason, event_key)
    VALUES (saved.loyalty_wallet_id, saved.id, -saved.loyalty_points_redeemed, balance,
      'order_redeem', 'loyalty_redeem:' || saved.id);
  END IF;

  INSERT INTO analytics_events (event_name, utm_source, utm_medium, utm_campaign, utm_content, payload)
  VALUES ('whatsapp_order_created', saved.utm_source, saved.utm_medium, saved.utm_campaign,
    saved.utm_content, jsonb_build_object('order_no', saved.order_no, 'total_piastres', saved.total_piastres));
  RETURN jsonb_build_object('order', saved, 'duplicate', false);
END;
$$;

REVOKE ALL ON FUNCTION public.create_pending_order(jsonb, jsonb, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_pending_order(jsonb, jsonb, boolean) TO service_role;
