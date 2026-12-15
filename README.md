# رُونَق (Rawnaq) — Luxury Turkish Coffee 3D Landing Page

Arabic-first (`lang="ar"`, `dir="rtl"`), scroll-driven 3D landing experience for **رُونَق (Rawnaq)** built with **Vite + React 19 + TypeScript**, **Tailwind CSS v4**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), **GSAP ScrollTrigger**, **Lenis**, and **Framer Motion**.

## Run Locally & Build for Vercel

```bash
npm install
npm run dev
npm run build
```

Deploy directly to Vercel (framework preset: **Vite**, build command: `npm run build`, output directory: `dist`).

## Configure WhatsApp Order Number

Set `VITE_WHATSAPP_NUMBER` in your `.env` or Vercel environment variables (digits with country code, e.g. `201001234567`):

```env
VITE_WHATSAPP_NUMBER=201001234567
```

## Swapping Pouch Textures

All 3D and UI assets live in `public/assets/`:
- `public/assets/pouch-front-250.webp` — Front face of the 3D stand-up pouch
- `public/assets/pouch-back-250.webp` — Back face of the 3D stand-up pouch
- `public/assets/pouch-side.webp` — Side gusset texture
- `public/assets/beans-sheet.png` — 4×3 sprite sheet of 12 bean angles
- `public/assets/cezve.png`, `cup-side.png`, `cup-top.png`, `roaster.webp`, `dates.webp`, `hero-bg.webp`, `pattern-copper.webp`

Replace any file in `public/assets/` with the same filename to update it without touching component code.

## Editing Products

Edit `PRODUCTS` and `PRODUCT_SIZES` in `src/data/products.ts` (`name`, `line`, `size`, `price`, `servings`, `roast`, `image`).
