-- ==============================================================================
-- SOKOON Coffee — Row Level Security (RLS) Policies
-- Principle of least privilege:
-- - Public visitors see ONLY published website content, active banners,
--   enabled shipping zones (without actual shipping costs), and public_catalog_view
--   (without product cost_piastres).
-- - Owner (authenticated user present in admin_users) gets full dashboard access.
-- - Sensitive mutations (orders, stock movements, loyalty, publish) go through
--   atomic SECURITY DEFINER RPCs or server-side service role API routes.
-- ==============================================================================

CREATE OR REPLACE FUNCTION is_sokoon_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

-- Enable RLS on ALL tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE section_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotional_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_recommendation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE operating_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_rate_limits ENABLE ROW LEVEL SECURITY;

-- Grant public read ONLY to the safe catalog view (no cost_piastres)
GRANT SELECT ON public_catalog_view TO anon, authenticated;

-- Admin self-read
CREATE POLICY admin_users_self ON admin_users FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Public-readable published content
CREATE POLICY site_versions_public_read ON site_versions
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR is_sokoon_admin());

CREATE POLICY site_versions_admin_all ON site_versions
  FOR ALL TO authenticated
  USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

CREATE POLICY page_sections_public_read ON page_sections
  FOR SELECT TO anon, authenticated
  USING (
    is_sokoon_admin() OR (
      enabled = TRUE
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (ends_at IS NULL OR ends_at >= NOW())
      AND EXISTS (SELECT 1 FROM site_versions v WHERE v.id = version_id AND v.status = 'published')
    )
  );
CREATE POLICY page_sections_admin_all ON page_sections FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

CREATE POLICY section_blocks_public_read ON section_blocks
  FOR SELECT TO anon, authenticated
  USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY section_blocks_admin_all ON section_blocks FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

CREATE POLICY site_settings_admin_all ON site_settings FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
-- Note: Public storefront API reads safe subset of site_settings via server route.

CREATE POLICY translations_public_read ON content_translations FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY translations_admin_all ON content_translations FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

CREATE POLICY media_public_read ON media_assets FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY media_admin_all ON media_assets FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

-- Products & variants: ONLY admin reads raw tables directly (because product_variants holds cost_piastres!).
-- Public visitors read through public_catalog_view or /api/products.
CREATE POLICY products_admin_all ON products FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY variants_admin_all ON product_variants FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

-- Shipping zones: admin reads raw table (holds actual_cost_piastres); public reads via /api/shipping.
CREATE POLICY shipping_zones_admin_all ON shipping_zones FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

-- Promotional banners: public sees only currently active visible banners
CREATE POLICY banners_public_read ON promotional_banners
  FOR SELECT TO anon, authenticated
  USING (
    is_sokoon_admin() OR (
      visible = TRUE
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (ends_at IS NULL OR ends_at >= NOW())
    )
  );
CREATE POLICY banners_admin_all ON promotional_banners FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

-- Quiz tables: public sees enabled questions/answers/rules
CREATE POLICY quiz_q_public_read ON quiz_questions FOR SELECT TO anon, authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_q_admin_all ON quiz_questions FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_a_public_read ON quiz_answers FOR SELECT TO anon, authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_a_admin_all ON quiz_answers FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_r_public_read ON quiz_recommendation_rules FOR SELECT TO anon, authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_r_admin_all ON quiz_recommendation_rules FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());

-- Strictly admin-only tables (NEVER accessible to anon)
CREATE POLICY coupons_admin_all ON coupons FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY campaigns_admin_all ON marketing_campaigns FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY campaign_expenses_admin_all ON campaign_expenses FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY loyalty_wallets_admin_all ON loyalty_wallets FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY loyalty_tx_admin_all ON loyalty_transactions FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY orders_admin_all ON orders FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY order_items_admin_all ON order_items FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY order_history_admin_all ON order_status_history FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY inv_movements_admin_all ON inventory_movements FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY coupon_redemptions_admin_all ON coupon_redemptions FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY analytics_events_admin_read ON analytics_events FOR SELECT TO authenticated USING (is_sokoon_admin());
CREATE POLICY analytics_events_admin_del ON analytics_events FOR DELETE TO authenticated USING (is_sokoon_admin());
CREATE POLICY op_expenses_admin_all ON operating_expenses FOR ALL TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY audit_logs_admin_read ON admin_audit_logs FOR SELECT TO authenticated USING (is_sokoon_admin());
