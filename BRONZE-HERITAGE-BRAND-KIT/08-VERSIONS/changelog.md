# Changelog

## 2026-12-13 — Bronze Heritage Audit, Code Fixes & Brand Kit Completion
- Replaced remaining `BOUNCE THEORY` page `<title>` and legacy Google Fonts in `index.html`.
- Fixed undefined CSS variables (`--gold`, `--caramel`, `--cream`, `--espresso`, `--taupe`) in `CartDrawer.tsx` and `FooterSection.tsx`.
- Converted CartDrawer and WhatsApp checkout to EGP / جنيه مصري.
- Configured all 6 potential packaging formats (`10g`, `50g` design reference, `100g`, `125g`, `200g`, `250g`) in `src/data/catalog.ts` with `approvalStatus` and `approvedForSale` flags.
- Removed remaining unverified claims in `src/data/translations.ts` (Arabic `anatomy` Swiss valve/3-layer/antioxidant claims, `11.2%` moisture, `64mm titanium burrs`, `93°م`).
- Expanded `01-VISUAL-IDENTITY/design-tokens.css`, `04-AI-GENERATION/*`, and `08-VERSIONS/pending-decisions.md`.
- Generated visual reference exports (`brand-color-reference.png`, `typography-reference.png`, `visual-identity-board.png`, `brand-overview.pdf`) in `07-EXPORTS/` and reference SVG assets in `05-ASSETS/`.
