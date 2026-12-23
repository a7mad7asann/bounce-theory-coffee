# PROJECT_AUDIT.md — فحص مشروع سُكون (SOKOON Coffee)

## 1. ملخص البنية الحالية
- **إطار العمل:** React 19 + Vite 6 + Tailwind CSS v4 + TypeScript (Strict Mode).
- **نقطة الدخول العامة:** `index.html` ← `src/main.tsx` ← `src/client.tsx` ← `src/App.tsx`.
- **التصيير المسبق (SSR Prerender):** `vite.config.ts` يستخدم `src/prerender.tsx` لتوليد نسختين ثابتتين (`ar` افتراضي و`en` داخل `<template id="english-page">`).
- **مدير الحزم:** يوجد `package-lock.json` و`pnpm-lock.yaml`. بيئة Vercel تعتمد pnpm.
- **اللغة:** العربية RTL افتراضيًا مع دعم الإنجليزية LTR عبر `src/LanguageProvider.tsx` و`src/data/english.ts` (حفظ الاختيار في `localStorage` بمفتاح `sokoon-language`).

## 2. الأقسام النشطة في الصفحة الرئيسية (بالترتيب المعتمد)
| الترتيب | المكوّن | المسار | المعرّف |
|---|---|---|---|
| 1 | `Navbar` | `src/components/sections/Navbar.tsx` | ثابت أعلى الصفحة |
| 2 | `HeroSection` | `src/components/sections/HeroSection.tsx` | `#hero` |
| 3 | شريط «اكتشف قهوتك» | داخل `src/App.tsx` | `#quiz-banner` |
| 4 | `ScrollStory` + `journeyScene.ts` | `src/components/sections/ScrollStory.tsx` | `#story` |
| 5 | `ProductHeading` + `ProductCarousel` (Lazy) | `src/components/sections/ProductCarousel.tsx` | `#products` |
| 6 | `BrewingRitual` | `src/components/sections/BrewingRitual.tsx` | `#ritual` |
| 7 | `WhySokoon` | `src/components/sections/WhySokoon.tsx` | `#why-sokoon` |
| 8 | `Faq` | `src/components/sections/Faq.tsx` | `#faq` |
| 9 | `Footer` | `src/components/sections/Footer.tsx` | `#footer-cta` |

### ملفات قديمة خارج مسار العرض الحالي
تم التحقق منها وإبقاؤها دون مساس لتجنب أي آثار جانبية:
- `src/data/catalog.ts`، `src/data/rawnaqData.ts`، `src/data/translations.ts`
- `src/components/sections/ProductsCarousel.tsx`، `ScrollStorySection.tsx`، `FooterSection.tsx`

## 3. مصدر بيانات المنتجات الحالي
- الملف النشط: `src/data/products.ts` مع `src/data/store.ts`.
- يولّد 30 تركيبة حقيقية (`3 تحميص × 2 خلطة × 5 أوزان`): فاتح/وسط/غامق × سادة/محوج × (250/125/100/50/10 جم).
- صور العبوات المطبوعة الشفافة: `src/assets/packs/*.webp` (30 صورة مطبوعة — لم يتم تعديل أو لمس أي صورة!).
- الأسعار في `src/data/store.ts` كانت فارغة (`{}`) ويظهر «السعر عند الطلب».

## 4. السلة وطلبات واتساب
- الملف النشط: `src/components/ui/OrderProvider.tsx`.
- تُحفظ معرّفات الأصناف والكميات فقط في `localStorage` بمفتاح `sokoon-cart-v1`.
- رقم واتساب يُقرأ من `VITE_WHATSAPP_NUMBER` عبر `src/data/contact.ts`.

## 5. الخلفية وقاعدة البيانات قبل الدمج
- لم تكن هناك أي قاعدة بيانات أو دوال خادم (`/api/*`) أو ملف `vercel.json` أو مسارات `/admin/*`.
- تم بناء بنية Supabase + Vercel Serverless API كاملة مع فصل تام بين حزمة الصفحة العامة (`/`) وحزمة لوحة الإدارة (`/admin/*`).

## 6. الصور والأصول
- جميع الصور في `public/` و`src/assets/` **لم تُعدّل نهائيًا** وتم الحفاظ عليها في أماكنها الأصلية داخل Git (بدون Git LFS).
