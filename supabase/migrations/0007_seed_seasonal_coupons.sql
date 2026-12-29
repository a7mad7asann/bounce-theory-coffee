-- ==============================================================================
-- SOKOON Coffee — Pre-seeded Seasonal Promo Coupons (ALL INACTIVE by default)
-- Owner activates any coupon with 1 click from /admin or /admin/coupons.
-- Safe & repeatable (ON CONFLICT (code) DO NOTHING).
-- ==============================================================================

INSERT INTO public.coupons (
  code, title_ar, title_en, discount_type, discount_value,
  min_order_piastres, max_discount_piastres, usage_limit,
  starts_at, ends_at, active, stackable, notes
) VALUES
  ('WELCOME10', 'خصم 10% لأول طلب تجربة قبل رمضان', '10% off launch trial order', 'percentage', 10, 0, NULL, NULL,
   '2027-01-26T07:00:00Z', '2027-01-31T21:59:59Z', FALSE, FALSE,
   'ابدأ بالتمهيد والتعريف أول الشهر، ونزّل كود التجربة آخر أسبوع في يناير فقط.'),
  ('RAMADAN_SHIP', 'شحن مجاني على باقات 250 جم قبل زحمة رمضان', 'Free shipping for Ramadan bundle', 'free_shipping', 0, 0, NULL, NULL,
   '2027-02-03T07:00:00Z', '2027-02-07T21:59:59Z', FALSE, FALSE,
   'الشحن المجاني بيرفع قيمة الطلب في رمضان أكتر من خصم النسبة — افتح العرض قبل أول ليلة بـ 5 أيام.'),
  ('EID_EARLY', 'حجز مبكر لهدايا وضيافة صباح العيد', 'Early Eid al-Fitr booking 10% off', 'percentage', 10, 0, NULL, NULL,
   '2027-02-25T07:00:00Z', '2027-03-04T21:59:59Z', FALSE, FALSE,
   'اقفل العرض قبل إجازة شركات الشحن بـ 4–5 أيام، ويوم العيد نزّل تهنئة فقط بدون بيع.'),
  ('MAMA15', 'خصم 15% على باقة هدية عيد الأم', 'Mother''s Day 15% off', 'percentage', 15, 0, NULL, NULL,
   '2027-03-13T07:00:00Z', '2027-03-18T21:59:59Z', FALSE, FALSE,
   'وضّح آخر 48 ساعة للشحن لضمان وصول الهدية قبل 21 مارس، ويوم المناسبة تهنئة فقط.'),
  ('SPRING_SHIP', 'شحن مجاني على باقة العيلة قبل إجازة الربيع', 'Free shipping for Sham El-Nessim', 'free_shipping', 0, 0, NULL, NULL,
   '2027-04-26T07:00:00Z', '2027-04-30T21:59:59Z', FALSE, FALSE,
   'فكّر العملاء السابقين بكارت الولاء واطلب قبل إجازة الشحن.'),
  ('ADHA_GIFT', 'باقة ضيافة عيد الأضحى بشحن مجاني مشروط', 'Free shipping for Eid al-Adha', 'free_shipping', 0, 0, NULL, NULL,
   '2027-05-06T07:00:00Z', '2027-05-12T21:59:59Z', FALSE, FALSE,
   'أكد التاريخ الهجري بعد الرؤية الشرعية وحدّد آخر موعد شحن قبل وقفة عرفات.'),
  ('SOKOON_BF', 'خصم 15% بمناسبة الجمعة البيضاء', 'Black Friday 15% off', 'percentage', 15, 0, NULL, NULL,
   '2027-11-20T07:00:00Z', '2027-11-28T21:59:59Z', FALSE, FALSE,
   'راجع تكلفة كل عبوة وهامش الربح في /admin/products قبل تشغيل العرض.'),
  ('WINTER_SHIP', 'شحن مجاني للطلبات المؤهلة في بداية الشتاء', 'Winter launch free shipping', 'free_shipping', 0, 0, NULL, NULL,
   '2027-12-15T07:00:00Z', '2027-12-25T21:59:59Z', FALSE, FALSE,
   'ذروة استهلاك القهوة التركي في مصر — ركّز على باقات 250 جم والولاء.')
ON CONFLICT (code) DO NOTHING;
