# DEPLOYMENT_GUIDE.md — دليل التشغيل المحلي والنشر على Vercel

## التشغيل المحلي
```bash
npm ci
cp .env.example .env.local
# أضف القيم الحقيقية داخل .env.local
npm run dev
```
- الموقع العام: `http://localhost:5173/`
- لوحة الإدارة: `http://localhost:5173/admin`
- فحص الأنواع: `npm run typecheck`
- بناء الإنتاج: `npm run build`
- معاينة الإنتاج: `npm run preview`

## ملاحظات مهمة لـ Vercel

حدّث دالة الطلبات من `0008_atomic_checkout.sql` وطبّق الترحيلات حتى `0009_return_loyalty.sql` حسب SUPABASE_SETUP.md قبل نشر دالة الطلبات. أضف رابط `/admin/login` الكامل إلى Redirect URLs في Supabase لاستعادة كلمة المرور. أعد البناء بعد ضبط متغيرات الواجهة. تحقّق من أن `/api/storefront?lang=ar` يرجع `source=database` قبل استقبال الطلبات. خادم Vite المحلي وحده لا يشغّل دوال Vercel.

- يستخدم Vercel **pnpm**. تم تحديث ومزامنة كلا ملفي القفل `package-lock.json` و`pnpm-lock.yaml` معًا.
- ملف `vercel.json` يضبط:
  - إعادة توجيه `/admin` و`/admin/*` إلى `/admin.html` مع رأس `X-Robots-Tag: noindex, nofollow`.
  - تفعيل `/api/*` كدوال خادم Serverless.
- **متغيرات البيئة في Vercel Project Settings:**
  - `VITE_SITE_URL`
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` أو `VITE_SUPABASE_PUBLISHABLE_KEY` (مفتاح الواجهة العام فقط)
  - `VITE_WHATSAPP_NUMBER`
  - `VITE_INSTAGRAM_URL` (اختياري)
  - `VITE_FACEBOOK_URL` (اختياري)
  - `VITE_STORE_EVENTS` (`false` افتراضيًا)
  - `SUPABASE_URL` (خادم فقط)
  - `SUPABASE_SERVICE_ROLE_KEY` (خادم فقط — **لا تضعه أبدًا مع `VITE_`**)
  - `ADMIN_OWNER_EMAIL` (خادم فقط — اختياري لتأكيد بريد المالك الوحيد)
  - `LOYALTY_TOKEN_PEPPER` (خادم فقط — سلسلة عشوائية طويلة)
  - `ALLOWED_ORIGINS` (اختياري)
