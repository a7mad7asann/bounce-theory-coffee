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
      const photo = printedPacks[`../assets/packs/${roastKeys[roast]}-${blendKeys[blend]}-${weight}.webp`];
      return {
        id: [roast, blend, size].join("-"),
        name: "بن " + roast + " " + blend,
        roast,
        blend,
        size,
        servings: servings[size],
        price: "السعر عند الطلب",
        image: photo ?? `/assets/pack-${weight}.webp`,
        hasPrintedPack: Boolean(photo),
      };
    })
  )
);

export type ProductItem = (typeof PRODUCTS)[number];

const digits = (import.meta.env.VITE_WHATSAPP_NUMBER || "")
  .replace(/[٠-٩]/g, (digit: string) => String(digit.charCodeAt(0) - 1632))
  .replace(/[\s()-]/g, "")
  .replace(/^(\+|00)/, "");
const number = /^01[0125]\d{8}$/.test(digits) ? "20" + digits.slice(1) : digits;

export const hasOrderNumber = /^[1-9]\d{7,14}$/.test(number);

export function getWhatsAppOrderUrl(message: string): string {
  const recipient = hasOrderNumber ? number : "";
  return "https://wa.me/" + recipient + "?text=" + encodeURIComponent(message);
}
