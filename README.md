# رُونَق (Rawnaq) — Luxury Turkish Coffee 3D Landing Page

An immersive, RTL (`dir="rtl"`, `lang="ar"`), scroll-driven 3D landing experience built with **Vite + React 19 + TypeScript**, **Tailwind CSS v4**, **Three.js** (`@react-three/fiber`, `@react-three/drei`), **GSAP ScrollTrigger**, **Lenis**, and **Framer Motion**.

## Development

```bash
npm install
npm run dev
npm run build
```

## Swapping Pouch Textures or Adding a Draco GLB Model

All 3D textures and product metadata are centralized in `src/data/rawnaqData.ts`:

1. **Swap Pouch Textures (WebP):**
   - Replace the files in `src/assets/textures/` or `src/assets/products/` (`standup-250g.webp`, `pillow-front.webp`, `pouch-back.webp`, `pouch-side.webp`), or update `TEXTURE_ASSETS` in `src/data/rawnaqData.ts`.
2. **Use a Custom Draco-Compressed `.glb` Mesh:**
   - Place your compressed `.glb` file in `public/models/rawnaq-pouch.glb`.
   - Set `TEXTURE_ASSETS.pouchGlbUrl = "/models/rawnaq-pouch.glb"` in `src/data/rawnaqData.ts`.
   - Update `src/components/three/Pouch3D.tsx` to load it via `useGLTF(TEXTURE_ASSETS.pouchGlbUrl, true)` from `@react-three/drei`.

## Editing Product Lines & Sizes

Update `PRODUCT_LINES` and `BRAND_COPY` in `src/data/rawnaqData.ts`:
- **Lines:** `قهوة تركية فاخرة` (stand-up zipper pouches) and `قهوة تركي` (pillow pouches).
- **Sizes:** `10g`, `50g`, `100g`, `125g`, `250g`.
- **WhatsApp Ordering:** Update `BRAND_COPY.whatsappNumber` in `src/data/rawnaqData.ts`.

## Performance & Accessibility

- 3D `<Canvas>` stages (`ExperienceCanvas`, `PouchPreviewCanvas`) are lazy-loaded via `React.lazy` and `Suspense`.
- Mobile devices automatically reduce particle counts, lower DPR (`[1, 1.35]`), and disable heavy contact shadows.
- When WebGL is unavailable or `prefers-reduced-motion: reduce` is enabled, the site gracefully falls back to static product imagery and standard scrolling.
