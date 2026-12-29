# DATABASE_SCHEMA.md — بنية قاعدة البيانات (PostgreSQL / Supabase)

- **العملة والمبالغ المالية:** جميع الحقول المالية أعداد صحيحة بالقروش (`INTEGER`, `1 EGP = 100 piastres`) لمنع أخطاء الفاصلة العائمة.
- **التوقيت:** جميع الطوابع الزمنية `TIMESTAMPTZ` (UTC)، وتُعرض للمستخدم بتوقيت `Africa/Cairo`.
- **ملفات الترحيل:** تحت `supabase/migrations/`:
  - `0001_initial_schema.sql`
  - `0002_rls_and_security.sql`
  - `0003_rpc_functions.sql`
  - `0004_storage_buckets.sql`
  - `0005_security_hardening.sql`
  - `0006_fk_covering_indexes.sql`
  - `0007_seed_seasonal_coupons.sql`
  - `0008_atomic_checkout.sql` تحفظ دالة create_pending_order الطلب وبنوده وسجل الحالة والكوبون والنقاط والحدث في معاملة واحدة. يحتوي line_discount_piastres على حصة البند من خصمي الكوبون والولاء.
  - `0009_return_loyalty.sql` يرد الخصم المسجّل في دفتر النقاط عند تحويل الطلب إلى مرتجع.

## الجداول الرئيسية
1. `admin_users` — قائمة المالك المصرّح له بالدخول (مرتبطة بـ `auth.users`).
2. `site_settings` — صف واحد (`id = 1`) يحمل الإعدادات العامة وقواعد الولاء.
3. `site_versions` — نسخ الموقع (`draft`, `published`, `archived`) مع رقم مراجعة `revision` وجدولة نشر.
4. `page_sections` و `section_blocks` — تمثيل معياري للأقسام والكتل الفرعية.
5. `content_translations` — النصوص العامة والترجمات (`ar` / `en`).
6. `media_assets` — بيانات الصور والفيديوهات (الـ Repo + Supabase Storage).
7. `products` و `product_variants` — عائلات البن والـ 30 SKU الفعلية.
8. `public_catalog_view` — View عام **يستبعد `cost_piastres` تمامًا**.
9. `inventory_movements` — دفتر حركات المخزون بمفتاح فريد `event_key` لمنع التكرار.
10. `shipping_zones` — المحافظات المصرية الـ 27 (`fee_piastres`, `actual_cost_piastres`, `enabled`).
11. `coupons` و `coupon_redemptions` — قواعد الكوبونات وسجل الاستخدام لمنع الاستخدام المزدوج.
12. `promotional_banners` — البانرات المجدولة المستقلة عن فتح اللوحة.
13. `quiz_questions`, `quiz_answers`, `quiz_recommendation_rules` — إعدادات اختبار «اكتشف قهوتك».
14. `marketing_campaigns` و `campaign_expenses` — الحملات والإنفاق الفعلي وربط UTM.
15. `loyalty_wallets` و `loyalty_transactions` — محافظ الولاء المجهولة (`wallet_token_hash` فقط بلا PII أو CRM).
16. `orders`, `order_items`, `order_status_history` — الطلبات بلقطات أسعار وتكاليف وشحن تاريخية غير قابلة لإعادة الحساب بأثر رجعي.
17. `analytics_events` — أحداث خفيفة (نقرات، فتح واتساب، إلخ) بدون رموز ولاء أو بيانات شخصية.
18. `operating_expenses` — المصروفات التشغيلية لحساب صافي الربح بدقة.
19. `admin_audit_logs` و `order_rate_limits` — سجل تدقيق عمليات المالك وحماية إنشاء الطلبات من التكرار المفرط.

## الدوال الذرية (RPC)
- `publish_site_version(p_version_id, p_actor)` — نشر ذري يضمن عدم كسر الموقع عند فشل النشر.
- `adjust_inventory_atomic(p_variant_id, p_delta, p_reason, p_note, p_actor, p_event_key)` — يمنع الرصيد السالب مع قفل الصف `FOR UPDATE`.
- `transition_order_status(p_order_id, p_to_status, p_note, p_actor, p_restock_returned)` — يتحقق من صحة التحويل، يخصم المخزون مرة واحدة عند التأكيد، يعيده مرة واحدة عند الإلغاء أو المرتجع المفحوص، ويصدر نقاط الولاء مرة واحدة عند التسليم.
