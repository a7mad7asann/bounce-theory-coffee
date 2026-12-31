# سُكون | SOKOON | دليل المشروع

ابدأ كل مهمة بهذا الملف. اختَر الصف المناسب واقرأ فقط الملفات المرتبطة بالطلب. تتبّع الاستيرادات عند الحاجة أو عند اختلاف الكود عن الدليل. حدّث هذا الملف في نفس التعديل لو اتغيّر مسار أو مصدر بيانات أو إعداد تشغيل. لا تنسخ الكود هنا.

## الهوية المعتمدة

- شعار سُكون من حزمة Sokoon في `public/sokoon/`. استخدم Header للقائمة وTransparent على الخلفية الفاتحة وWhite على الداكنة وBranch للغصن. أيقونات الموقع وصورة المشاركة مرتبطة في `index.html`.
- ألوان الشعار هي النحاسي `#AC5725` والبني `#43200E` والكريمي `#FFF5E7`.
- صور العبوات المطبوعة الشفافة في `src/assets/packs/` باسم مثل `light-spiced-250.webp` حسب التحميص light/medium/dark والخلطة plain/spiced والوزن بالجرام. يلتقطها `src/data/products.ts` تلقائيًا ويعرضها ProductCarousel دون ملصق. عند غياب صورة مطابقة فقط يستخدم PackImage الصورة القديمة وملصق سُكون المحدد في `src/packLabel.ts`.

## خريطة الصفحة

صفحة واحدة بالعربية RTL والإنجليزية LTR. العربية هي الافتراضية. يبدأ التحميل من `index.html` ثم `src/main.tsx` ثم `src/client.tsx` ثم `src/App.tsx`. أسماء المكونات في الجدول تحت `src/components/` وامتدادها `.tsx`.

| المطلوب | مكان التعديل | ارتباطات مهمة |
| --- | --- | --- |
| عنوان الصفحة وبيانات المشاركة والأيقونات | `index.html` | الصور في `public/`. يضيف vite.config.ts روابط المشاركة المطلقة وcanonical عند تمرير VITE_SITE_URL في بيئة عملية البناء. |
| اللغة والترجمة | `src/LanguageProvider.tsx` و`src/data/english.ts` | زر اللغة في Navbar، والحفظ في localStorage بالمفتاح sokoon-language. مرّر النص العربي إلى t وأضف الترجمة الإنجليزية بنفس المفتاح. أبقِ قيم الفلاتر ثابتة وترجم عرضها فقط. |
| ترتيب الأقسام والتمرير | `src/App.tsx` | يدير scrollToSection روابط الأقسام وسجل الرجوع والتقدّم. تمرير المتصفح على أجهزة اللمس وعند تقليل الحركة، وLenis على الكمبيوتر. يظهر لودر سُكون في index.html عند فتح المتجر ويختفي بعد جاهزية App وصورة البانر أو بعد ٤ ثوانٍ كحد أقصى. لا يظهر عند التنقل بين الأقسام. |
| القائمة وروابط الأقسام | `sections/Navbar` و`sections/Footer` | قائمة الموبايل داخل Navbar هي dialog جانبي تحت 1024 بكسل. حافظ على تطابق المعرفات أدناه |
| بداية الصفحة | `sections/HeroSection` | `#hero` والشجرة وظلال الأوراق |
| اكتشف قهوتك | `ui/CoffeeFinder` و`src/App.tsx` | زر البانر والشريط قبيل الرحلة يفتحان #coffee-finder. يحمّل App محتوى النافذة عند فتحها. الأسئلة تختار التحميص والخلطة والوزن من PRODUCTS. الترتيب من التجربة للاستهلاك العائلي هو 10 و50 و100 و125 و250 جم. تضيف النتيجة عبوة عبر CartContext وتفتح السلة. |
| رحلة البن | `sections/ScrollStory` و`sections/journeyScene.ts` | `#story` والنصوص ومؤشر التقدّم في ScrollStory. يرسم journeyScene شوال الخيش والمحمصة والمطحنة على Canvas ويستخدم صور bean-green.webp وbean-roasted.webp من public/assets عند اقتراب القسم وعبوات 250 جم من src/assets/packs عند مرحلة التحميص. تستخدم خلفية النقشة public/assets/pattern-copper-tile.webp. |
| طريقة التحضير | `sections/BrewingRitual` | `#ritual` ثلاث خطوات مرقّمة مع صورة `src/assets/photos/pouring.webp` |
| عرض المجموعة واختيار المنتج | `sections/ProductCarousel` و`sections/ProductHeading` و`sections/ProductSkeleton` | يثبّت App عنوان #products ويعرض كروت تحميل لحين جاهزية Swiper React. طابق عددها مع نقاط التغيير 600 و920 و1240 بكسل. يحفظ السلايدر موضعه عند تغيير اللغة. يمسح continueShopping الفلاتر عند بقاء نتيجة واحدة فقط. تحت 640 بكسل يعرض FilterPanel الفلاتر في نافذة سفلية. |
| الأزرار العائمة | `ui/FloatingActions` داخل App | يفتح واتساب السلة أو نموذج الطلب السريع لو السلة فارغة، ويظهر سهم العودة بعد التمرير 360 بكسل. تتحرك الأزرار فوق منطقة data-product-details حتى لا تغطيها. |
| الأسعار والأوزان وصور المنتجات | `src/data/products.ts` و`src/data/store.ts` و`src/contexts/StorefrontProvider.tsx` | ضع الأسعار المعتمدة بالجنيه في pricesEGP بمفتاح مثل light-plain-250، أو أدرها من لوحة الإدارة `/admin/products` بعد توصيل Supabase. الحساب بالقروش. عند غياب أي سعر يظهر «السعر عند الطلب» بدل إجمالي ناقص. |
| لوحة الإدارة والربط بقاعدة البيانات | `admin.html` و`src/admin/` و`api/` و`supabase/migrations/` | مسارات `/admin/*` معزولة بالكامل في `admin.html` مع `noindex` ولا تزيد حزمة `/`. تدعم محرر الصفحة المباشر والمنتجات والمخزون والطلبات والشحن (27 محافظة) والكوبونات والبانرات والاختبار والوسائط والحملات والولاء (شامل إصدار كارت جديد عبر `/api/admin/loyalty/issue`) والأرباح والإعدادات، إضافةً إلى `/api/cron/publish-scheduled` لنشر المسودات المجدولة عبر `CRON_SECRET`. التفاصيل في `DASHBOARD_GUIDE_AR.md` و`SUPABASE_SETUP.md` و`API_DOCUMENTATION.md`. |
| مشاركة المنتج | `ui/ShareProduct` و`ui/OrderProvider` | رابط مثل `?product=dark-spiced-125#products` يفتح معاينة الصنف. مشاركة الجهاز أو نسخ الرابط متاحان من المعاينة. |
| ليه تختار سُكون والتقييمات | `sections/WhySokoon` | التقييمات في reviews بملف `src/data/store.ts` باسم العميل والنصين العربي والإنجليزي. يختفي القسم عند غياب التقييمات. |
| قياس أحداث المتجر | `src/storeEvents.ts` | معطل افتراضيًا. عند استخدام وسوم gtag وfbq المهيأة بموافقة الزائر على الاستضافة، فعّل VITE_STORE_EVENTS=true وأعد البناء. يرسل معرّفات الأصناف والكميات عند الإضافة والانتقال لواتساب فقط. لا يعتبر فتح واتساب عملية بيع. عطّل تسجيل الروابط الخارجية تلقائيًا في الوسوم حتى لا تسجّل رسالة الطلب. |
| السلة وطلب واتساب | `ui/OrderProvider` داخل App | يفتح Navbar السلة ويعرض إجمالي عدد العبوات. ينقل HeroSection إلى المنتجات. يضيف زر الكارد عبوة مباشرة عبر CartContext وتفتح الصورة معاينة قابلة للتكبير. تدمج السلة الأصناف المتطابقة وتحفظ المعرّفات والكميات فقط في localStorage بالمفتاح sokoon-cart-v1. بيانات العميل الاختيارية في ذاكرة الصفحة فقط. يجهز getWhatsAppUrl رابط رسالة واحدة لكل الأصناف. |
| الأسئلة الشائعة | `sections/Faq` | `#faq` بعد «ليه تختار سُكون؟» وقبل الفوتر. الصورة في `src/assets/photos/faq.webp`. يُفتح سؤال واحد فقط، والضغط عليه مرة أخرى يغلقه. حركة الإجابات تراعي تقليل الحركة. الترجمة في src/data/english.ts. |
| التواصل والشبكات الاجتماعية | `sections/Navbar` و`ui/ContactDialog` و`sections/Footer` | «تواصل معنا» يغلق القائمة ويفتح #contact-dialog بدون تمرير. يجمع src/data/contact.ts رقم الاتصال وواتساب من VITE_WHATSAPP_NUMBER وروابط VITE_INSTAGRAM_URL وVITE_FACEBOOK_URL. تستخدم النافذة الصفحات الرئيسية للمنصتين مؤقتًا عند غياب الروابط، ويعرض الفوتر الحسابات المهيأة فقط. اضبط القيم في .env.local وأعد البناء. |
| المؤشر وظهور النص | `ui/CustomCursor` و`src/index.css` | حركة hero-intro في CSS وتفضيل تقليل الحركة في `src/useReducedMotion.ts`. خطوط Fontsource محلية في `src/fonts.css`. الشجرة وظلها في public/assets. استخدم coffee-tree-mobile.webp تحت عرض 768 بكسل، وcoffee-tree-desktop.webp للكمبيوتر تحت 1.5dppx وcoffee-tree.webp للكثافات الأعلى. طابق شروط التحميل في index.html وHeroSection وCSS لتفادي تكرار التنزيل. يحمّل App السلايدر عند أول تمرير أو ظهور المنتجات أو فتح رابط قسم. |
| الألوان والخطوط والتنسيق العام | `src/styles/tokens.css` ثم `src/index.css` | ترتيب الاستيراد في main.tsx |
| الصور والفيديو | `public/assets/` | المسارات تبدأ بـ `/assets/`، والملفات المستوردة مباشرة في `src/assets/` |

انتبه لتشابه الأسماء. الصفحة الحالية تستخدم `ProductCarousel` بالمفرد و`ScrollStory` و`Footer`. المكونات `ProductsCarousel` و`ScrollStorySection` و`FooterSection` وملفات البيانات `rawnaqData.ts` و`catalog.ts` و`translations.ts` خارج مسار العرض الحالي. فحص TypeScript يشمل كل src.

فلاتر البن مستقلة ومتقاطعة. التحميص فاتح أو وسط أو غامق، والخلطة محوج أو سادة، والوزن 250 أو 125 أو 100 أو 50 جم أو تلقيمة 10 جم. يولّد PRODUCTS كل التركيبات، ولا يدخل نوع التغليف في التصنيف. يعرض PackImage الخلطة والتحميص فوق نص العبوة القديم.

عندما تعيد قاعدة البيانات منتجات ظاهرة كل أسعارها غير محددة ولا توجد محافظات شحن مفعّلة، يستخدم المتجر السلة لتجهيز استفسار واتساب عن السعر والتوفر فقط، حتى مع مخزون صفري. لا يُنشئ الاستفسار طلبًا أو حركة مخزون. يتوقف هذا الوضع تلقائيًا عند إدخال أول سعر أو تفعيل الشحن. لا يُستخدم عند خطأ الاتصال.

## المشهد والحركة

- ترتيب العرض من البانر إلى شريط «اكتشف قهوتك»، ثم رحلة البن، فالمنتجات، فالتحضير، ثم «ليه تختار سُكون؟» والأسئلة الشائعة والفوتر. حافظ على ترتيب الروابط المناظرة في Navbar وFooter. زر «تسوّق الآن» ينتقل للمنتجات مباشرة.

- استخدم rounded-xl للأزرار. الأزرار ثابتة عند المرور والضغط. تغييرات اللون والتحديد فورية بدون حركة أو لمعان. حركة القوائم وظهور المحتوى على الموبايل في `src/index.css` تراعي تقليل الحركة.

- في HeroSection تستخدم خلفية hero-landscape ظل صورة شجرة البن نفسها مع تلال CoffeeHills. اضبط حجم الشجرة وحركة النسيم في .hero-tree وtree-breeze في src/index.css. لا تضع حبوبًا محمّصة بجانب الشجرة.
- البانر الرئيسي بدون عبوة أو شارة تحميص. Hero3D وPouch خارج مسار العرض، وتظهر العبوات في قسم المنتجات.
- مراحل الرحلة الخمس من البن الأخضر للتحميص والطحن والتعبئة ثم المجموعة. تثبّت تنسيقات journey في src/index.css المشهد على الموبايل والكمبيوتر. تنقل أزرار المراحل إلى مواضعها على مسار التمرير نفسه. يحدد موضع التمرير إطار الحركة في الاتجاهين، وعند تقليل الحركة تظهر لقطة ثابتة لكل مرحلة. يمرّر App دالة الانتقال للمنتجات.
- محرك choreography/engine.ts وBeanField وParticles وBrewingAndPouring3D خارج مسار العرض الحالي. اختبر التمرير في الاتجاهين على الكمبيوتر والموبايل وتقليل الحركة.

## التشغيل والتحقق

- رابط الإنتاج المعتمد هو `https://sokoon-coffee.vercel.app` ومشروع Supabase المقصود هو `sokoon-coffee`. المستودع مرتبط بأكثر من مشروع Vercel. حدّد المشروع من الدومين قبل تعديل متغيرات الإنتاج. راجع `DOMAIN_MIGRATION.md` عند تغيير الدومين.

- يتطلب الربط VITE_SUPABASE_URL مع VITE_SUPABASE_ANON_KEY أو VITE_SUPABASE_PUBLISHABLE_KEY للواجهة، ومفتاح SUPABASE_SERVICE_ROLE_KEY للخادم فقط. عند تهيئة الربط يقرأ المتجر الكتالوج المنشور عند الفتح والعودة للتبويب ولا يستخدم الطلب المباشر عند فشل الاتصال. حدّث `supabase/migrations/0008_atomic_checkout.sql` لحفظ خصم كل بند وطبّق `0009_return_loyalty.sql` لرد النقاط عند المرتجع قبل نشر الـAPI. يوزع AnalyticsPage خصومات الطلبات القديمة نسبيًا عبر `src/lib/allocateDiscount.ts`. اختبار التراجع عن الحفظ في `supabase/tests/atomic_checkout.sql` على قاعدة اختبار. يشمل typecheck مجلد api واستخدم امتداد .js في استيراداته النسبية لتشغيل Node ESM.

- احفظ صور الموقع في `public/` و`src/assets/` مباشرة داخل Git وفق استثناءات `.gitattributes`. نشر Vercel الحالي يعرض مؤشرات Git LFS كنصوص. افحص `git lfs ls-files` قبل رفع الصور وتأكد من تحميلها في المتصفح بعد النشر.

- يستخدم Vercel إصدار pnpm 10 مع `pnpm-lock.yaml`. عند تغيير الاعتماديات حدّث ملفي القفل `package-lock.json` و`pnpm-lock.yaml` مع `package.json` في نفس الالتزام. بعد تعديل الاعتماديات عبر npm شغّل `pnpm install --lockfile-only` وتحقق من `pnpm install --frozen-lockfile` في نسخة نظيفة قبل الرفع.

- أثناء البناء يولّد `vite.config.ts` نسختين من `src/prerender.tsx` ويضمّن CSS الأساسي. يقرأ `index.html` مفتاح sokoon-language قبل العرض ويختار القالب الإنجليزي أو المحتوى العربي الافتراضي. يبدأ `src/client.tsx` بنفس لغة المستند ثم تُستعاد السلة وروابط المنتجات. حافظ على تطابق أول عرض مع البناء. يحمّل `src/main.tsx` الخطوط المحلية والتفاعل بعد أول رسم. راجع Lighthouse على نسخة الإنتاج مع ضغط الملفات. تعليمات الفهرسة في `public/robots.txt`.

- React 19 وVite 6 وTailwind 4 وTypeScript بوضع strict. يضبط `vite.config.ts` الاختصار `@` لمجلد src وتقسيم الحزم. إعدادات الأنواع في `tsconfig.json`.
- استخدم المعاينة القائمة في Figma Make. للتشغيل المحلي المستقل عند الحاجة استخدم `npm ci` مع `package-lock.json` ثم `npm run dev` على المنفذ 5173. افحص التثبيت المحلي أولًا عند ظهور أخطاء استيراد كثيرة.
- رقم الطلبات من `VITE_WHATSAPP_NUMBER` في `.env.local` بصيغة دولية أو رقم موبايل مصري محلي. أعد تشغيل Vite بعد تغييره وأعد البناء للنشر. عند غياب الرقم يفتح رابط واتساب اختيار المستلم مع رسالة الطلب الجاهزة. يرسل العميل الرسالة بنفسه داخل واتساب.
- شغّل `npm run typecheck` ثم `npm run build`. يعرض `npm run preview` ناتج البناء. لا تعدّل `dist/` أو `node_modules/` يدويًا.

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` loads `src/index.css` for defaults and `src/fonts.css` for web fonts. Keep CSS `@import` statements first.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
