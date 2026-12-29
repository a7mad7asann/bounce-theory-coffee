-- ==============================================================================
-- SOKOON Coffee — Initial Normalized Database Schema (PostgreSQL / Supabase)
-- All monetary values are stored as INTEGER Egyptian piastres (1 EGP = 100 piastres).
-- All timestamps are stored as TIMESTAMPTZ (UTC). UI converts to Africa/Cairo.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function to maintain updated_at automatically
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Single-owner admin allowlist (linked to auth.users)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'مالك سُكون',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. site_settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 3. site_versions (immutable published snapshots + mutable draft)
CREATE TABLE IF NOT EXISTS site_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_number INTEGER NOT NULL UNIQUE,
  revision INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  label TEXT NOT NULL DEFAULT '',
  document JSONB NOT NULL,
  scheduled_publish_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_site_versions_status ON site_versions(status, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_site_versions_schedule ON site_versions(scheduled_publish_at) WHERE scheduled_publish_at IS NOT NULL;

-- 4. page_sections (normalized mirror of sections for querying/scheduling)
CREATE TABLE IF NOT EXISTS page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id UUID NOT NULL REFERENCES site_versions(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  section_type TEXT NOT NULL CHECK (section_type IN ('hero', 'quiz_banner', 'coffee_story', 'products', 'brewing', 'why_sokoon', 'faq', 'promo_banner')),
  anchor_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  props JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at),
  UNIQUE (version_id, section_key)
);
CREATE INDEX IF NOT EXISTS idx_page_sections_version_pos ON page_sections(version_id, position);

-- 5. section_blocks (sub-items such as journey steps, brewing steps, features, FAQ items)
CREATE TABLE IF NOT EXISTS section_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES page_sections(id) ON DELETE CASCADE,
  block_key TEXT NOT NULL,
  block_type TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  props JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (section_id, block_key)
);

-- 6. content_translations (global/system strings in ar & en)
CREATE TABLE IF NOT EXISTS content_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_key TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('ar', 'en')),
  value TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'system',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (translation_key, locale)
);

-- 7. media_assets
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket TEXT NOT NULL DEFAULT 'sokoon-media',
  storage_path TEXT UNIQUE NOT NULL,
  public_url TEXT NOT NULL,
  folder TEXT NOT NULL DEFAULT 'general',
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  width INTEGER,
  height INTEGER,
  alt_ar TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL DEFAULT '',
  is_repo_asset BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. products (logical blend families: e.g. light-plain, medium-spiced, etc.)
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_key TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  roast TEXT NOT NULL CHECK (roast IN ('فاتح', 'وسط', 'غامق')),
  blend TEXT NOT NULL CHECK (blend IN ('محوج', 'سادة')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. product_variants (actual purchasable SKUs)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  size_label TEXT NOT NULL CHECK (size_label IN ('250 جم', '125 جم', '100 جم', '50 جم', 'تلقيمة 10 جم')),
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  servings_label TEXT NOT NULL DEFAULT '',
  packaging_type TEXT NOT NULL DEFAULT 'zip_pouch' CHECK (packaging_type IN ('zip_pouch', 'sealed_bag')),
  price_piastres INTEGER CHECK (price_piastres IS NULL OR price_piastres >= 0),
  compare_at_price_piastres INTEGER CHECK (compare_at_price_piastres IS NULL OR compare_at_price_piastres >= 0),
  discount_price_piastres INTEGER CHECK (discount_price_piastres IS NULL OR discount_price_piastres >= 0),
  cost_piastres INTEGER NOT NULL DEFAULT 0 CHECK (cost_piastres >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  has_printed_pack BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_variants_slug ON product_variants(slug);
CREATE INDEX IF NOT EXISTS idx_variants_visible ON product_variants(visible, archived, display_order);

-- 10. shipping_zones (27 Egyptian governorates)
CREATE TABLE IF NOT EXISTS shipping_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  governorate_code TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  fee_piastres INTEGER NOT NULL DEFAULT 0 CHECK (fee_piastres >= 0),
  actual_cost_piastres INTEGER NOT NULL DEFAULT 0 CHECK (actual_cost_piastres >= 0),
  estimated_delivery_ar TEXT NOT NULL DEFAULT '',
  estimated_delivery_en TEXT NOT NULL DEFAULT '',
  free_shipping_threshold_piastres INTEGER CHECK (free_shipping_threshold_piastres IS NULL OR free_shipping_threshold_piastres >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. coupons
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  title_ar TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'free_shipping')),
  discount_value INTEGER NOT NULL CHECK (discount_value >= 0),
  min_order_piastres INTEGER NOT NULL DEFAULT 0 CHECK (min_order_piastres >= 0),
  max_discount_piastres INTEGER CHECK (max_discount_piastres IS NULL OR max_discount_piastres >= 0),
  usage_limit INTEGER CHECK (usage_limit IS NULL OR usage_limit > 0),
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  stackable BOOLEAN NOT NULL DEFAULT FALSE,
  applicable_variant_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at),
  CHECK (discount_type <> 'percentage' OR discount_value <= 100)
);

-- 12. marketing_campaigns
CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'tiktok', 'whatsapp', 'google', 'other')),
  objective TEXT NOT NULL DEFAULT '',
  budget_piastres INTEGER NOT NULL DEFAULT 0 CHECK (budget_piastres >= 0),
  actual_spend_piastres INTEGER NOT NULL DEFAULT 0 CHECK (actual_spend_piastres >= 0),
  utm_source TEXT NOT NULL DEFAULT '',
  utm_medium TEXT NOT NULL DEFAULT '',
  utm_campaign TEXT NOT NULL DEFAULT '',
  utm_content TEXT NOT NULL DEFAULT '',
  destination_path TEXT NOT NULL DEFAULT '/',
  associated_coupon_code TEXT,
  associated_variant_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);

-- 13. campaign_expenses (granular daily/line spend entries)
CREATE TABLE IF NOT EXISTS campaign_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES marketing_campaigns(id) ON DELETE CASCADE,
  expense_date DATE NOT NULL,
  amount_piastres INTEGER NOT NULL CHECK (amount_piastres >= 0),
  note TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. loyalty_wallets (anonymous card token hash ONLY — no PII, no CRM)
CREATE TABLE IF NOT EXISTS loyalty_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_token_hash TEXT UNIQUE NOT NULL,
  card_hint TEXT NOT NULL DEFAULT '', -- last 4 chars for owner support only
  balance_points INTEGER NOT NULL DEFAULT 0 CHECK (balance_points >= 0),
  lifetime_earned_points INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_earned_points >= 0),
  lifetime_redeemed_points INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_redeemed_points >= 0),
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. orders (no customer CRM table; fulfillment info scoped to individual order)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no TEXT UNIQUE NOT NULL,
  request_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'returned')),
  governorate_code TEXT NOT NULL REFERENCES shipping_zones(governorate_code),
  governorate_name_ar TEXT NOT NULL,
  governorate_name_en TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  delivery_address TEXT NOT NULL DEFAULT '',
  order_notes TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  subtotal_piastres INTEGER NOT NULL CHECK (subtotal_piastres >= 0),
  discount_piastres INTEGER NOT NULL DEFAULT 0 CHECK (discount_piastres >= 0),
  loyalty_discount_piastres INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_discount_piastres >= 0),
  shipping_fee_piastres INTEGER NOT NULL DEFAULT 0 CHECK (shipping_fee_piastres >= 0),
  actual_shipping_cost_piastres INTEGER NOT NULL DEFAULT 0 CHECK (actual_shipping_cost_piastres >= 0),
  total_piastres INTEGER NOT NULL CHECK (total_piastres >= 0),
  coupon_id UUID REFERENCES coupons(id) ON DELETE SET NULL,
  coupon_code TEXT,
  campaign_id UUID REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  loyalty_wallet_id UUID REFERENCES loyalty_wallets(id) ON DELETE SET NULL,
  loyalty_points_earned INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_points_earned >= 0),
  loyalty_points_redeemed INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_points_redeemed >= 0),
  stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,
  stock_restored BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_message TEXT NOT NULL DEFAULT '',
  whatsapp_opened_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_campaign ON orders(campaign_id) WHERE campaign_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_gov ON orders(governorate_code);

-- 16. order_items (immutable historical snapshots)
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  slug TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  roast TEXT NOT NULL,
  blend TEXT NOT NULL,
  size_label TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_piastres INTEGER NOT NULL CHECK (unit_price_piastres >= 0),
  unit_cost_piastres INTEGER NOT NULL DEFAULT 0 CHECK (unit_cost_piastres >= 0),
  line_discount_piastres INTEGER NOT NULL DEFAULT 0 CHECK (line_discount_piastres >= 0),
  line_total_piastres INTEGER NOT NULL CHECK (line_total_piastres >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant ON order_items(variant_id);

-- 17. order_status_history
CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  actor_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. inventory_movements (ledger — prevents negative stock & duplicate deductions)
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  delta INTEGER NOT NULL CHECK (delta <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  reason TEXT NOT NULL CHECK (reason IN ('manual_adjustment', 'restock', 'damage', 'order_confirmed', 'order_cancelled_restore', 'returned_inspection', 'audit_correction')),
  note TEXT NOT NULL DEFAULT '',
  event_key TEXT UNIQUE NOT NULL,
  actor_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_variant ON inventory_movements(variant_id, created_at DESC);

-- 19. coupon_redemptions
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE RESTRICT,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  discount_applied_piastres INTEGER NOT NULL CHECK (discount_applied_piastres >= 0),
  free_shipping_applied BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (coupon_id, order_id)
);

-- 20. promotional_banners
CREATE TABLE IF NOT EXISTS promotional_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  banner_kind TEXT NOT NULL CHECK (banner_kind IN ('announcement', 'discount', 'image', 'cta', 'countdown')),
  placement TEXT NOT NULL CHECK (placement IN ('top_bar', 'below_hero', 'above_products', 'between_sections')),
  position INTEGER NOT NULL DEFAULT 0,
  priority INTEGER NOT NULL DEFAULT 0,
  desktop_image TEXT NOT NULL DEFAULT '',
  mobile_image TEXT NOT NULL DEFAULT '',
  image_alt_ar TEXT NOT NULL DEFAULT '',
  image_alt_en TEXT NOT NULL DEFAULT '',
  cta_label_ar TEXT NOT NULL DEFAULT '',
  cta_label_en TEXT NOT NULL DEFAULT '',
  cta_action_type TEXT NOT NULL DEFAULT 'section',
  cta_target TEXT NOT NULL DEFAULT '#products',
  linked_coupon_code TEXT NOT NULL DEFAULT '',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);

-- 21. quiz_questions
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_key TEXT UNIQUE NOT NULL,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. quiz_answers
CREATE TABLE IF NOT EXISTS quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  answer_value TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  label_en TEXT NOT NULL DEFAULT '',
  value_label_ar TEXT NOT NULL,
  value_label_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. quiz_recommendation_rules
CREATE TABLE IF NOT EXISTS quiz_recommendation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roast TEXT NOT NULL,
  blend TEXT NOT NULL,
  size_label TEXT NOT NULL,
  target_variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  fallback_variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  note_ar TEXT NOT NULL DEFAULT '',
  note_en TEXT NOT NULL DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (roast, blend, size_label)
);

-- 24. loyalty_transactions (ledger — prevents duplicate issuance/reversal)
CREATE TABLE IF NOT EXISTS loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES loyalty_wallets(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  delta_points INTEGER NOT NULL CHECK (delta_points <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  reason TEXT NOT NULL CHECK (reason IN ('order_delivered_earn', 'order_redeem', 'order_cancel_refund', 'order_returned_reverse', 'manual_adjustment', 'expiry')),
  event_key TEXT UNIQUE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. analytics_events (lightweight non-PII events: clicks, whatsapp_open, quiz_complete)
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time ON analytics_events(event_name, created_at DESC);

-- 26. operating_expenses (optional real overhead tracking before ever calling a number "Net Profit")
CREATE TABLE IF NOT EXISTS operating_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_date DATE NOT NULL,
  category TEXT NOT NULL,
  amount_piastres INTEGER NOT NULL CHECK (amount_piastres >= 0),
  note TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. admin_audit_logs
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 28. order_rate_limits (DB-backed fallback rate limiter for serverless functions)
CREATE TABLE IF NOT EXISTS order_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  hit_count INTEGER NOT NULL DEFAULT 1,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Apply updated_at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'site_settings','site_versions','page_sections','section_blocks','content_translations',
    'media_assets','products','product_variants','shipping_zones','coupons',
    'marketing_campaigns','loyalty_wallets','orders','promotional_banners',
    'quiz_questions'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Public-safe catalog view (EXPLICITLY EXCLUDES cost_piastres)
CREATE OR REPLACE VIEW public_catalog_view AS
SELECT
  v.id,
  v.product_id,
  p.product_key,
  v.sku,
  v.slug,
  p.name_ar,
  p.name_en,
  p.description_ar,
  p.description_en,
  p.roast,
  p.blend,
  v.size_label,
  v.weight_grams,
  v.servings_label,
  v.packaging_type,
  v.price_piastres,
  v.compare_at_price_piastres,
  v.discount_price_piastres,
  COALESCE(v.discount_price_piastres, v.price_piastres) AS effective_price_piastres,
  v.stock_qty,
  v.low_stock_threshold,
  CASE
    WHEN NOT v.visible OR v.archived OR NOT p.visible OR p.archived THEN 'hidden'
    WHEN v.stock_qty <= 0 THEN 'out_of_stock'
    WHEN v.stock_qty <= v.low_stock_threshold THEN 'low_stock'
    ELSE 'available'
  END AS inventory_status,
  (v.stock_qty > 0 AND v.visible AND NOT v.archived AND p.visible AND NOT p.archived) AS available,
  v.featured,
  v.visible,
  v.display_order,
  v.image_url,
  v.has_printed_pack
FROM product_variants v
JOIN products p ON p.id = v.product_id
WHERE v.visible = TRUE AND v.archived = FALSE AND p.visible = TRUE AND p.archived = FALSE
ORDER BY v.display_order ASC;
