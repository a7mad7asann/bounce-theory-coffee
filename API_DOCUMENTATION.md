# API_DOCUMENTATION.md — توثيق واجهة البرمجة (Vercel Serverless API)

جميع المسارات تستخدم JSON. الأسعار والمبالغ تُحسب بالقروش (`piastres`) على الخادم.

> **توزيع الدوال على Vercel Hobby:** تُوجَّه جميع المسارات عبر `vercel.json` إلى **3 دوال خادم فقط** (`api/public.ts` و`api/admin.ts` و`api/cron/publish-scheduled.ts`) بينما توجد المنفّذات داخل `api/_handlers/` لتظل أقل بكثير من حد خطة Hobby (12 دالة) مع الحفاظ على جميع الروابط العامة والإدارية كما هي.

## المسارات العامة (Public)

| الطريقة | المسار | الوصف |
|---|---|---|
| `GET` | `/api/storefront?lang=ar\|en` | يُرجع النسخة المنشورة النشطة، الأقسام المجدولة وفق وقت الخادم، البانرات النشطة، الكتالوج العام (بدون التكلفة)، ومناطق الشحن المفعّلة. يقبل `?banners_only=1`. |
| `GET` | `/api/products` | الكتالوج العام من `public_catalog_view` (بدون `cost_piastres`) مع حالة التوفر الحية. |
| `GET` | `/api/shipping` | المحافظات المفعّلة فقط مع رسوم العميل (بدون `actual_cost_piastres`). |
| `GET` | `/api/quiz` | إعدادات اختبار «اكتشف قهوتك» المنشورة. |
| `POST` | `/api/coupons/validate` | التحقق من صلاحية الكوبون وحدوده ووقت الخادم. |
| `POST` | `/api/checkout/quote` | حساب تسعيرة السلة (إجمالي، خصم كوبون، خصم ولاء، شحن المحافظة، إجمالي نهائي) بدون إنشاء طلب. |
| `POST` | `/api/orders` | إنشاء طلب `pending` بشكل متكرر آمن (**Idempotent**) عبر `requestKey` مع rate-limit وإرجاع `orderNo` و`whatsappUrl` **قبل** فتح واتساب. |
| `POST` | `/api/loyalty/lookup` | الاستعلام عن رصيد كارت ولاء عبر بصمة HMAC-SHA256 فقط. |
| `POST` | `/api/analytics/event` | تسجيل حدث تفاعل خفيف (بدون أي رموز ولاء أو بيانات شخصية). |

## مسارات المالك المحمية (Admin — تتطلب `Authorization: Bearer <Supabase JWT>`)

تتحقق جميع المسارات عبر `requireOwnerAuth` من:
1. صحة توكن جلسة Supabase.
2. مطابقة `ADMIN_OWNER_EMAIL` (إذا كان مضبوطًا).
3. وجود المستخدم داخل جدول `admin_users`.

| الطريقة | المسار | الوصف |
|---|---|---|
| `GET` | `/api/admin/content` | جلب المسودة الحالية والنسخة المنشورة وسجل النسخ. |
| `PUT` | `/api/admin/content` | حفظ المسودة مع تحقق `expectedRevision` لمنع الكتابة فوق تعديل أحدث (`409`). |
| `POST` | `/api/admin/publish` | التحقق من الحقول المطلوبة والجدولة ثم النشر الذري أو استرجاع نسخة سابقة عبر `publish_site_version`. |
| `POST` | `/api/admin/inventory/adjust` | تعديل مخزون صنف ذريًا عبر `adjust_inventory_atomic` مع منع الرصيد السالب وتسجيل السبب. |
| `PATCH` | `/api/admin/orders/:id/status` | تحويل حالة الطلب ذريًا عبر `transition_order_status` (مع آثار المخزون ونقاط الولاء مرة واحدة فقط). |
| `POST` | `/api/admin/loyalty/issue` | إصدار كارت ولاء عشوائي جديد (`SKN-XXXX-XXXX-XXXX`) وحفظ بصمته المشفّرة (`HMAC-SHA256`) وآخر 4 حروف فقط. يُرجع الكود الكامل مرة واحدة فقط، ويدعم رصيدًا افتتاحيًا وملاحظة داخلية. |

## مسار المهام المجدولة (Vercel Cron — يتطلب `Authorization: Bearer <CRON_SECRET>`)

| الطريقة | المسار | الوصف |
|---|---|---|
| `GET` / `POST` | `/api/cron/publish-scheduled` | يبحث عن أحدث مسودة حان موعدها (`scheduled_publish_at <= NOW()`)، يتحقق منها عبر `validateDocumentBeforePublish`، وينشرها ذريًا عبر `publish_site_version`. يرفض التنفيذ تمامًا عند غياب أو عدم تطابق `CRON_SECRET`. |

> ملاحظة: خطة Vercel Hobby تدعم تشغيل الـ Cron مرة واحدة يوميًا (`0 6 * * *` في `vercel.json` = 08:00 صباحًا بتوقيت القاهرة). لنشر أدق بالدقيقة/الساعة، استخدم خطة Pro أو استدعِ المسار نفسه من مجدول خارجي مع تمرير `Authorization: Bearer <CRON_SECRET>`.
