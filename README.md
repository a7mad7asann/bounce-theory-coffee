# رُونَق (Rawnaq) — Luxury Turkish Coffee 3D Landing Page

Arabic-first (`lang="ar"`, `dir="rtl"`), scroll-driven 3D landing experience for **رُونَق (Rawnaq)** built with **Vite + React 19 + TypeScript**, **Tailwind CSS v4**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), **GSAP ScrollTrigger**, **Lenis**, and **Framer Motion**.

## Local Development

```bash
pnpm install
pnpm dev
pnpm build
```

## Vercel Deployment & Environment Variables

1. Push the repository (including `pnpm-lock.yaml`) to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Vite`, `Install Command: pnpm install --frozen-lockfile`, `Build Command: pnpm build`, `Output Directory: dist`).
3. Add environment variable:
   - `VITE_WHATSAPP_NUMBER`: WhatsApp business phone number with country code and no `+` or spaces (e.g. `201001234567`). If omitted, `"اطلب الآن"` displays a friendly inline configuration notice instead of a broken link.

## Swapping Pouch Textures & Editing Products

- **3D Pouch & Scene Assets** (`public/assets/`):
  - `pouch-front-250.webp` (front face)
  - `pouch-back-250.webp` (back face — replace with `/assets/pouch-back-fixed.webp` or overwrite `pouch-back-250.webp`)
  - `pouch-side.webp` (side gusset)
  - `beans-sheet.png` (4×3 12-angle bean sprites)
  - `cezve.png`, `cup-side.png`, `cup-top.png`, `roaster.webp`, `dates.webp`, `hero-bg.webp`, `pattern-copper.webp`
- **Products**: Edit `PRODUCTS` and `PRODUCT_SIZES` in `src/data/products.ts`.

## Assets Needed

- **Pillow 50g & 250g pack photos** (`public/assets/pack-pillow-50.webp`, `public/assets/pack-pillow-250.webp`): currently use the original supplied `pillow.jpg` crops whose pouch label reads `قهوة تركية فاخرة` on those two weights; supply dedicated `قهوة تركي`-labeled pillow renders if desired.
- **Corrected back pouch texture** (`public/assets/pouch-back-fixed.webp` / `pouch-back-250.webp`): replace once final print-proofed Arabic back label copy is exported.
- **Verified brand social URLs**: replace the placeholder `instagram.com` / `facebook.com` links in `src/components/sections/Footer.tsx` with official Rawnaq handles.
