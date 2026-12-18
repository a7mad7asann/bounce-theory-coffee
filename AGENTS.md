# سُكون | SOKOON | دليل المشروع

ابدأ كل مهمة بهذا الملف. اختَر الصف المناسب واقرأ فقط الملفات المرتبطة بالطلب. تتبّع الاستيرادات عند الحاجة أو عند اختلاف الكود عن الدليل. حدّث هذا الملف في نفس التعديل لو اتغيّر مسار أو مصدر بيانات أو إعداد تشغيل. لا تنسخ الكود هنا.

## الهوية المعتمدة

- شعار سُكون من حزمة Sokoon في `public/sokoon/`. استخدم Header للقائمة وTransparent على الخلفية الفاتحة وWhite على الداكنة وBranch للغصن. أيقونات الموقع وصورة المشاركة مرتبطة في `index.html`.
- ألوان الشعار هي النحاسي `#AC5725` والبني `#43200E` والكريمي `#FFF5E7`.
- صور العبوات المطبوعة الشفافة في `src/assets/packs/` باسم مثل `light-spiced-250.webp` حسب التحميص light/medium/dark والخلطة plain/spiced والوزن بالجرام. يلتقطها `src/data/products.ts` تلقائيًا ويعرضها ProductCarousel دون ملصق. عند غياب صورة مطابقة فقط يستخدم PackImage الصورة القديمة وملصق سُكون المحدد في `src/packLabel.ts`.

## خريطة الصفحة

صفحة واحدة بالعربية RTL والإنجليزية LTR. العربية هي الافتراضية. يبدأ التحميل من `index.html` ثم `src/main.tsx` ثم `src/App.tsx`. أسماء المكونات في الجدول تحت `src/components/` وامتدادها `.tsx`.

| المطلوب | مكان التعديل | ارتباطات مهمة |
| --- | --- | --- |
| عنوان الصفحة وبيانات المشاركة والأيقونات | `index.html` | الصور في `public/` |
| اللغة والترجمة | `src/LanguageProvider.tsx` و`src/data/english.ts` | زر اللغة في Navbar، والحفظ في localStorage بالمفتاح sokoon-language. مرّر النص العربي إلى t وأضف الترجمة الإنجليزية بنفس المفتاح. أبقِ قيم الفلاتر ثابتة وترجم عرضها فقط. |
| ترتيب الأقسام والتمرير | `src/App.tsx` | Lenis وGSAP وScrollTrigger |
| القائمة وروابط الأقسام | `sections/Navbar` و`sections/Footer` | قائمة الموبايل داخل Navbar هي dialog جانبي تحت 1024 بكسل. حافظ على تطابق المعرفات أدناه |
| بداية الصفحة | `sections/HeroSection` | `#hero` والشجرة وظلال الأوراق |
| رحلة البن | `sections/ScrollStory` | `#story` والنصوص والصور وتوقيت الحركة |
| طريقة التحضير | `sections/BrewingRitual` | `#ritual` ثلاث خطوات مرقّمة مع صورة `src/assets/photos/pouring.webp` |
| عرض المجموعة واختيار المنتج | `sections/ProductCarousel` | `#products` يستخدم Swiper React باتجاه اللغة المختارة مع Navigation وA11y. زر الطلب بعرض الكارد الداخلي. |
| الأسعار والأوزان وصور المنتجات | `src/data/products.ts` | ROASTS وBLENDS وPRODUCT_SIZES |
| طلب واتساب | `ui/WhatsAppOrderButton` و`ui/OrderProvider` داخل App | ترسل بطاقة المنتج product لملء الاختيارات. يجهز getWhatsAppOrderUrl رابط الرسالة بعد مراجعة العدد والمواصفات |
| التواصل والشبكات الاجتماعية | `sections/Footer` | `#footer-cta` |
| شاشة التحميل والمؤشر وظهور النص | `ui/Preloader` و`ui/CustomCursor` و`ui/RevealText` | Framer Motion |
| الألوان والخطوط والتنسيق العام | `src/styles/tokens.css` ثم `src/index.css` | ترتيب الاستيراد في main.tsx |
| الصور والفيديو | `public/assets/` | المسارات تبدأ بـ `/assets/`، والملفات المستوردة مباشرة في `src/assets/` |

انتبه لتشابه الأسماء. الصفحة الحالية تستخدم `ProductCarousel` بالمفرد و`ScrollStory` و`Footer`. المكونات `ProductsCarousel` و`ScrollStorySection` و`FooterSection` وملفات البيانات `rawnaqData.ts` و`catalog.ts` و`translations.ts` خارج مسار العرض الحالي. فحص TypeScript يشمل كل src.

فلاتر البن مستقلة ومتقاطعة. التحميص فاتح أو وسط أو غامق، والخلطة محوج أو سادة، والوزن 250 أو 125 أو 100 أو 50 جم أو تلقيمة 10 جم. يولّد PRODUCTS كل التركيبات، ولا يدخل نوع التغليف في التصنيف. يعرض PackImage الخلطة والتحميص فوق نص العبوة القديم.

## المشهد والحركة

- الأزرار ثابتة عند المرور والضغط. تغييرات اللون والتحديد فورية بدون حركة أو لمعان.

- في HeroSection تستخدم خلفية hero-landscape ظل صورة شجرة البن نفسها مع تلال CoffeeHills. اضبط حجم الشجرة وحركة النسيم في .hero-tree وtree-breeze في src/index.css. لا تضع حبوبًا محمّصة بجانب الشجرة.
- البانر الرئيسي بدون عبوة أو شارة تحميص. Hero3D وPouch خارج مسار العرض، وتظهر العبوات في قسم المنتجات.
- مراحل الرحلة الست في ScrollStory. يحدد IntersectionObserver المرحلة في منتصف الشاشة. تنسيقات journey في src/index.css تثبّت الصورة داخل القسم من عرض 900 وارتفاع 560 بكسل، وتظهر الصور مع النصوص مباشرة على الشاشات الأصغر وعند تقليل الحركة.
- محرك choreography/engine.ts وBeanField وParticles وBrewingAndPouring3D خارج مسار العرض الحالي. اختبر التمرير في الاتجاهين على الكمبيوتر والموبايل وتقليل الحركة.

## التشغيل والتحقق

- React 19 وVite 6 وTailwind 4 وTypeScript بوضع strict. يضبط `vite.config.ts` الاختصار `@` لمجلد src وتقسيم الحزم. إعدادات الأنواع في `tsconfig.json`.
- استخدم المعاينة القائمة في Figma Make. للتشغيل المحلي المستقل عند الحاجة استخدم `npm ci` مع `package-lock.json` ثم `npm run dev` على المنفذ 5173. افحص التثبيت المحلي أولًا عند ظهور أخطاء استيراد كثيرة.
- رقم الطلبات من `VITE_WHATSAPP_NUMBER` في `.env.local` بصيغة دولية أو رقم موبايل مصري محلي. أعد تشغيل Vite بعد تغييره وأعد البناء للنشر. عند غياب الرقم يفتح رابط واتساب اختيار المستلم مع رسالة الطلب الجاهزة. يرسل العميل الرسالة بنفسه داخل واتساب.
- شغّل `npm run typecheck` ثم `npm run build`. يعرض `npm run preview` ناتج البناء. لا تعدّل `dist/` أو `node_modules/` يدويًا.

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
