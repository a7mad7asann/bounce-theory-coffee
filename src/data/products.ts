import { pricesEGP } from "./store";

export const ROASTS = ["فاتح", "وسط", "غامق"] as const;
export const BLENDS = ["محوج", "سادة"] as const;
export const PRODUCT_SIZES = ["250 جم", "125 جم", "100 جم", "50 جم", "تلقيمة 10 جم"] as const;

const servings = {
  "250 جم": "٣٢ إلى ٣٥ فنجاناً",
  "125 جم": "١٦ إلى ١٨ فنجاناً",
  "100 جم": "١٢ إلى ١٤ فنجاناً",
  "50 جم": "٥ إلى ٧ فناجين",
  "تلقيمة 10 جم": "فنجان واحد",
};

const printedPacks = import.meta.glob<string>("../assets/packs/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const roastKeys = { فاتح: "light", وسط: "medium", غامق: "dark" };
const blendKeys = { محوج: "spiced", سادة: "plain" };

export const PRODUCTS = PRODUCT_SIZES.flatMap((size) =>
  ROASTS.flatMap((roast) =>
    BLENDS.map((blend) => {
      const weight = size.replace(/\D/g, "");
      const slug = [roastKeys[roast], blendKeys[blend], weight].join("-");
      const photo = printedPacks[`../assets/packs/${slug}.webp`];
      const price = pricesEGP[slug];
      return {
        id: [roast, blend, size].join("-"),
        name: "بن " + roast + " " + blend,
        roast,
        blend,
        size,
        servings: servings[size],
        slug,
        pricePiastres: price !== undefined && Number.isFinite(price) && price > 0 ? Math.round(price * 100) : null,
        image: photo ?? `/assets/pack-${weight}.webp`,
        hasPrintedPack: Boolean(photo),
      };
    })
  )
);

export type ProductItem = (typeof PRODUCTS)[number];

export function formatPrice(piastres: number, english: boolean) {
  return new Intl.NumberFormat(english ? "en-EG" : "ar-EG", {
    style: "currency", currency: "EGP", minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(piastres / 100);
}
