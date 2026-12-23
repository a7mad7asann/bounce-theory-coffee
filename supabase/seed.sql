-- ==============================================================================
-- SOKOON Coffee — Minimal Idempotent SQL Seed (27 Egyptian Governorates)
-- Safe to run multiple times without overwriting configured fees.
-- For full catalog & repo asset import, run: node scripts/import-existing-data.mjs
-- ==============================================================================

INSERT INTO shipping_zones (governorate_code, name_ar, name_en, enabled, fee_piastres, actual_cost_piastres)
VALUES
  ('CAI', 'القاهرة', 'Cairo', FALSE, 0, 0),
  ('GIZ', 'الجيزة', 'Giza', FALSE, 0, 0),
  ('ALX', 'الإسكندرية', 'Alexandria', FALSE, 0, 0),
  ('QAL', 'القليوبية', 'Qalyubia', FALSE, 0, 0),
  ('DKH', 'الدقهلية', 'Dakahlia', FALSE, 0, 0),
  ('SHQ', 'الشرقية', 'Sharqia', FALSE, 0, 0),
  ('GHB', 'الغربية', 'Gharbia', FALSE, 0, 0),
  ('MNF', 'المنوفية', 'Monufia', FALSE, 0, 0),
  ('BHR', 'البحيرة', 'Beheira', FALSE, 0, 0),
  ('KFS', 'كفر الشيخ', 'Kafr El Sheikh', FALSE, 0, 0),
  ('DMT', 'دمياط', 'Damietta', FALSE, 0, 0),
  ('PTS', 'بورسعيد', 'Port Said', FALSE, 0, 0),
  ('ISM', 'الإسماعيلية', 'Ismailia', FALSE, 0, 0),
  ('SUZ', 'السويس', 'Suez', FALSE, 0, 0),
  ('FYM', 'الفيوم', 'Fayoum', FALSE, 0, 0),
  ('BNS', 'بني سويف', 'Beni Suef', FALSE, 0, 0),
  ('MNY', 'المنيا', 'Minya', FALSE, 0, 0),
  ('AST', 'أسيوط', 'Asyut', FALSE, 0, 0),
  ('SHG', 'سوهاج', 'Sohag', FALSE, 0, 0),
  ('QNA', 'قنا', 'Qena', FALSE, 0, 0),
  ('LXR', 'الأقصر', 'Luxor', FALSE, 0, 0),
  ('ASW', 'أسوان', 'Aswan', FALSE, 0, 0),
  ('RDS', 'البحر الأحمر', 'Red Sea', FALSE, 0, 0),
  ('WAD', 'الوادي الجديد', 'New Valley', FALSE, 0, 0),
  ('MTR', 'مطروح', 'Matrouh', FALSE, 0, 0),
  ('NSN', 'شمال سيناء', 'North Sinai', FALSE, 0, 0),
  ('SSN', 'جنوب سيناء', 'South Sinai', FALSE, 0, 0)
ON CONFLICT (governorate_code) DO NOTHING;

-- Note: After creating your single owner user in Supabase Auth, grant access via:
-- INSERT INTO admin_users (user_id, email, display_name)
-- SELECT id, email, 'مالك سُكون' FROM auth.users WHERE email = 'YOUR_OWNER_EMAIL';
