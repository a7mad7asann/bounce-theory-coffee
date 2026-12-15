export type CoffeeWeight = "10g" | "50g" | "100g" | "125g" | "250g";

export interface ProductItem {
  id: string;
  line: "قهوة تركي" | "قهوة تركية فاخرة";
  name: string;
  size: CoffeeWeight;
  price: string;
  servings: string;
  roast: string;
  image: string;
}

export const WHATSAPP_NUMBER: string = (
  import.meta.env.VITE_WHATSAPP_NUMBER || ""
).replace(/[^\d]/g, "");

export const HAS_WHATSAPP_NUMBER: boolean = WHATSAPP_NUMBER.length >= 8;

export const PRODUCTS: ProductItem[] = [
  // خط: قهوة تركية فاخرة (أكياس بسوستة)
  {
    id: "luxury-250",
    line: "قهوة تركية فاخرة",
    name: "رُونَق — قهوة تركية فاخرة",
    size: "250g",
    price: "السعر عند الطلب",
    servings: "٣٢ إلى ٣٥ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-250.webp",
  },
  {
    id: "luxury-125",
    line: "قهوة تركية فاخرة",
    name: "رُونَق — قهوة تركية فاخرة",
    size: "125g",
    price: "السعر عند الطلب",
    servings: "١٦ إلى ١٨ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-125.webp",
  },
  {
    id: "luxury-100",
    line: "قهوة تركية فاخرة",
    name: "رُونَق — قهوة تركية فاخرة",
    size: "100g",
    price: "السعر عند الطلب",
    servings: "١٢ إلى ١٤ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-100.webp",
  },
  {
    id: "luxury-50",
    line: "قهوة تركية فاخرة",
    name: "رُونَق — قهوة تركية فاخرة",
    size: "50g",
    price: "السعر عند الطلب",
    servings: "٥ إلى ٧ فناجين",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-50.webp",
  },
  {
    id: "luxury-10",
    line: "قهوة تركية فاخرة",
    name: "رُونَق — قهوة تركية فاخرة",
    size: "10g",
    price: "السعر عند الطلب",
    servings: "فنجان واحد",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-10.webp",
  },

  // خط: قهوة تركي (أكياس ملحومة)
  {
    id: "classic-250",
    line: "قهوة تركي",
    name: "رُونَق — قهوة تركي",
    size: "250g",
    price: "السعر عند الطلب",
    servings: "٣٢ إلى ٣٥ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-pillow-250.webp",
  },
  {
    id: "classic-125",
    line: "قهوة تركي",
    name: "رُونَق — قهوة تركي",
    size: "125g",
    price: "السعر عند الطلب",
    servings: "١٦ إلى ١٨ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-pillow-125.webp",
  },
  {
    id: "classic-100",
    line: "قهوة تركي",
    name: "رُونَق — قهوة تركي",
    size: "100g",
    price: "السعر عند الطلب",
    servings: "١٢ إلى ١٤ فنجاناً",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-pillow-100.webp",
  },
  {
    id: "classic-50",
    line: "قهوة تركي",
    name: "رُونَق — قهوة تركي",
    size: "50g",
    price: "السعر عند الطلب",
    servings: "٥ إلى ٧ فناجين",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-pillow-50.webp",
  },
  {
    id: "classic-10",
    line: "قهوة تركي",
    name: "رُونَق — قهوة تركي",
    size: "10g",
    price: "السعر عند الطلب",
    servings: "فنجان واحد",
    roast: "فاتح سادة • بن أصيل",
    image: "/assets/pack-pillow-10.webp",
  },
];

export const PRODUCT_SIZES: CoffeeWeight[] = ["10g", "50g", "100g", "125g", "250g"];

export function getWhatsAppOrderUrl(productName?: string, size?: string): string | null {
  if (!HAS_WHATSAPP_NUMBER) return null;
  const msg = productName
    ? `مرحباً، أرغب في طلب ${productName}${size ? ` (${size})` : ""} من رُونَق.`
    : "مرحباً، أرغب في طلب قهوة رُونَق التركية الفاخرة.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
