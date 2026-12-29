-- Run against an isolated database after migrations. No data is retained.
BEGIN;
DO $$
DECLARE
  product uuid;
  variant uuid;
  wallet uuid;
  coupon uuid;
  header jsonb;
  line jsonb;
  result jsonb;
  key text := gen_random_uuid()::text;
BEGIN
  INSERT INTO products (product_key, name_ar, name_en, roast, blend)
    VALUES (key, 'بن', 'Coffee', 'فاتح', 'محوج') RETURNING id INTO product;
  INSERT INTO product_variants (product_id, sku, slug, size_label, weight_grams, stock_qty, price_piastres)
    VALUES (product, key, key, '250 جم', 250, 1, 10000) RETURNING id INTO variant;
  INSERT INTO shipping_zones (governorate_code, name_ar, name_en, enabled)
    VALUES (key, 'القاهرة', 'Cairo', true);
  INSERT INTO loyalty_wallets (wallet_token_hash, balance_points) VALUES (key, 20) RETURNING id INTO wallet;
  INSERT INTO coupons (code, discount_type, discount_value, usage_limit)
    VALUES (key, 'fixed', 500, 1) RETURNING id INTO coupon;
  header := jsonb_build_object(
    'order_no', key, 'request_key', key, 'governorate_code', key, 'governorate_name_ar', 'القاهرة',
    'governorate_name_en', 'Cairo', 'customer_name', '', 'customer_phone', '', 'delivery_address', '',
    'order_notes', '', 'subtotal_piastres', 10000, 'discount_piastres', 500, 'loyalty_discount_piastres', 500,
    'shipping_fee_piastres', 0, 'actual_shipping_cost_piastres', 0, 'total_piastres', 9000,
    'coupon_id', coupon, 'loyalty_wallet_id', wallet, 'loyalty_points_redeemed', 10, 'whatsapp_message', 'test'
  );
  line := jsonb_build_object(
    'variant_id', variant, 'sku', key, 'slug', key, 'name_ar', 'بن', 'name_en', 'Coffee',
    'roast', 'فاتح', 'blend', 'محوج', 'size_label', '250 جم', 'quantity', 1,
    'unit_price_piastres', 10000, 'unit_cost_piastres', 5000, 'line_total_piastres', 10000,
    'line_discount_piastres', 1000
  );
  BEGIN
    PERFORM create_pending_order(header, jsonb_build_array(line || '{"quantity":0}'::jsonb), false);
    RAISE EXCEPTION 'Invalid line accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  ASSERT NOT EXISTS (SELECT 1 FROM orders WHERE request_key = key);
  result := create_pending_order(header, jsonb_build_array(line), false);
  ASSERT result->>'duplicate' = 'false';
  result := create_pending_order(header, jsonb_build_array(line), false);
  ASSERT result->>'duplicate' = 'true';
  ASSERT (SELECT count(*) FROM order_items WHERE variant_id = variant) = 1;
  ASSERT (SELECT line_discount_piastres FROM order_items WHERE variant_id = variant) = 1000;
  ASSERT (SELECT balance_points FROM loyalty_wallets WHERE id = wallet) = 10;
  ASSERT (SELECT usage_count FROM coupons WHERE id = coupon) = 1;
  BEGIN
    PERFORM create_pending_order(header || jsonb_build_object('order_no', key || '2', 'request_key', key || '2'),
      jsonb_build_array(line), false);
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Coupon limit ignored';
  EXCEPTION WHEN raise_exception THEN
    ASSERT SQLERRM = 'Coupon unavailable';
  END;
  ASSERT NOT EXISTS (SELECT 1 FROM orders WHERE request_key = key || '2');
  ASSERT (SELECT balance_points FROM loyalty_wallets WHERE id = wallet) = 10;
  PERFORM transition_order_status(id, 'confirmed', '', null) FROM orders WHERE request_key = key;
  PERFORM transition_order_status(id, 'shipped', '', null) FROM orders WHERE request_key = key;
  PERFORM transition_order_status(id, 'returned', '', null, false) FROM orders WHERE request_key = key;
  PERFORM transition_order_status(id, 'returned', '', null, false) FROM orders WHERE request_key = key;
  ASSERT (SELECT balance_points FROM loyalty_wallets WHERE id = wallet) = 20;
  ASSERT (SELECT count(*) FROM loyalty_transactions WHERE wallet_id = wallet AND reason = 'order_return_refund') = 1;
  ASSERT (SELECT stock_qty FROM product_variants WHERE id = variant) = 0;
END;
$$;
ROLLBACK;
