# SUPABASE_SETUP.md — دليل إعداد Supabase خطوة بخطوة

## 1. إنشاء المشروع
1. ادخل إلى لوحة Supabase وأنشئ مشروعًا جديدًا في أقرب منطقة لمصر (مثل Frankfurt أو Bahrain).
2. احتفظ بالقيم التالية من **Project Settings → API**:
   - `Project URL`
   - `anon public key`
   - `service_role secret key` (**سري جدًا — للخادم فقط، لا تضعه أبدًا في `VITE_*`!**)

## 2. تعطيل التسجيل العام
من **Authentication → Providers → Email**:
- عطّل **Allow new users to sign up** حتى لا يستطيع أي شخص إنشاء حساب جديد.

## 3. تطبيق ملفات الترحيل (Migrations)
من **SQL Editor** نفّذ الملفات الأربعة بالترتيب:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_and_security.sql`
3. `supabase/migrations/0003_rpc_functions.sql`
4. `supabase/migrations/0004_storage_buckets.sql`

## 4. إنشاء حساب المالك الوحيد
1. من **Authentication → Users → Add User** أنشئ حسابك ببريدك الإلكتروني وكلمة مرور قوية (وفعّل Email Auto Confirm).
2. ثم نفّذ في **SQL Editor**:
```sql
INSERT INTO admin_users (user_id, email, display_name)
SELECT id, email, 'مالك سُكون'
FROM auth.users
WHERE email = 'YOUR_OWNER_EMAIL@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

## 5. استيراد البيانات الفعلية للمشروع (بدون أسعار أو شحن وهمي)
أضف القيم في `.env.local` ثم شغّل:
```bash
SUPABASE_URL=https://YOUR_PROJECT.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
node scripts/import-existing-data.mjs
```
السكربت آمن وقابل لإعادة التشغيل (**idempotent**) ولا يمس أي أسعار أو مخزون أو طلبات قمت بتعديلها مسبقًا.

## 6. إعداد روابط المصادقة وإعادة التعيين
من **Authentication → URL Configuration**:
- `Site URL`: رابط موقعك الحالي (وحدّثه عند الانتقال للدومين الدائم).
- `Redirect URLs`: أضف `https://YOUR_DOMAIN/admin/login` و`http://localhost:5173/admin/login`.

## 7. أول نشر من لوحة الإدارة
1. افتح `/admin/login` وسجّل الدخول.
2. افتح **محرر الصفحة الرئيسية** واضغط **«نشر الآن»** لحفظ ونشر النسخة الأولى `v1` في `site_versions`.
3. ادخل **المنتجات والأنواع** لإدخال أسعار البيع والتكلفة الحقيقية، و**المخزون** لإدخال الكميات الفعلية، و**الشحن** لتفعيل المحافظات وأسعار التوصيل المعتمدة.
