# DOMAIN_MIGRATION.md — دليل الانتقال من الدومين المؤقت إلى الدومين الدائم

الدومين المؤقت الحالي (`https://bounce-theory-coffeee.vercel.app/`) **غير مكتوب داخل أي مكوّن أو رابط داخلي**. جميع الروابط الداخلية نسبية، والعنوان العام يُدار مركزيًا من `VITE_SITE_URL`.

## خطوات النقل بدون إعادة بناء أو هجرة قاعدة بيانات
1. **إضافة الدومين في Vercel:** من Project Settings → Domains أضف دومينك الجديد (مثل `sokooncoffee.com` و`www`).
2. **إعداد DNS:** أضف سجلات `A` / `CNAME` التي يعرضها Vercel وانتظر تفعيل شهادة **HTTPS** تلقائيًا.
3. **تحديث متغيرات البيئة في Vercel:**
   - حدّث `VITE_SITE_URL` إلى `https://YOUR_NEW_DOMAIN` (بدون شرطة مائلة في النهاية).
   - حدّث `ALLOWED_ORIGINS` إلى `https://YOUR_NEW_DOMAIN`.
   - أعد البناء (**Redeploy**) حتى تتحدث روابط `canonical` و`og:url` و`og:image`.
4. **تحديث روابط Supabase Auth:**
   - من Authentication → URL Configuration حدّث `Site URL` وأضف `https://YOUR_NEW_DOMAIN/admin/login` إلى `Redirect URLs`.
5. **تحويل دائم (301/308) من الدومين القديم:**
   - أبقِ الدومين المؤقت مربوطًا في Vercel مع تحويل دائم إلى الدومين الجديد مع **حفظ المسار الكامل ومعاملات UTM و`?product=...`** حتى لا تنكسر روابط الحملات أو مشاركات المنتجات.
6. **فحص `robots.txt` و`sitemap`:**
   - تأكد أن `/robots.txt` يسمح بفهرسة `/` ويمنع `/admin` و`/api/admin/`.
7. **فحص التحليلات وروابط الحملات:**
   - اختبر رابط حملة يحتوي على `utm_source` و`utm_campaign` و`?product=...` وتأكد من وصوله حتى رسالة واتساب والطلب المسجّل في اللوحة.
   - اطبع رموز QR على العبوات فقط بعد تثبيت الدومين الدائم المملوك.
