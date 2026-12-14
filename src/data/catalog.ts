import coffeeBeansImg from "../assets/products/coffee-beans.jpg";
import galleryCezveImg from "../assets/products/gallery-cezve.jpg";
import galleryCupImg from "../assets/products/gallery-cup.jpg";

export type ApprovalStatus = "pending" | "approved";

export interface BrandConfig {
  nameEn: string;
  nameAr: string;
  directionName: string;
  currency: "EGP";
  currencyAr: "جنيه مصري";
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
}

export const BRAND_CONFIG: BrandConfig = {
  nameEn: "RAWNQ",
  nameAr: "رُونَق",
  directionName: "RAWNQ TURKISH COFFEE",
  currency: "EGP",
  currencyAr: "جنيه مصري",
  whatsappNumber: "",
  instagramUrl: "#contact",
  facebookUrl: "#contact",
};

export interface CartItem {
  name: string;
  price: number;
  qty: number;
}

export interface ProductFormat {
  id: string;
  weightGrams: number;
  approvalStatus: ApprovalStatus;
  approvedForSale: boolean;
  standupDimAr: string;
  standupDimEn: string;
  pillowDimAr: string;
  pillowDimEn: string;
  gussetAr: string;
  gussetEn: string;
  nameEn: string;
  nameAr: string;
  notesEn: string;
  notesAr: string;
  priceEgp: number | null;
  bagColor: string;
  labelColor: string;
  code: string;
}

/**
 * The five official RAWNQ net weights and exact dimensions from the production spec PDF:
 * 10g, 50g, 100g, 125g, 250g.
 */
export const PRODUCT_FORMATS: ProductFormat[] = [
  {
    id: "fmt-10g",
    weightGrams: 10,
    approvalStatus: "pending",
    approvedForSale: false,
    standupDimAr: "7 × 11 سم (بدون سوستة لصغر الحجم)",
    standupDimEn: "7 × 11 cm (no zipper due to compact size)",
    pillowDimAr: "6.5 × 9.5 سم",
    pillowDimEn: "6.5 × 9.5 cm",
    gussetAr: "عرض القاعدة السفلية: 3 سم",
    gussetEn: "Bottom gusset: 3 cm",
    nameEn: `${BRAND_CONFIG.nameEn} — 10g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 10g`,
    notesEn: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "10g",
  },
  {
    id: "fmt-50g",
    weightGrams: 50,
    approvalStatus: "pending",
    approvedForSale: false,
    standupDimAr: "10 × 15 سم",
    standupDimEn: "10 × 15 cm",
    pillowDimAr: "9 × 13 سم",
    pillowDimEn: "9 × 13 cm",
    gussetAr: "عرض القاعدة السفلية: 5 سم",
    gussetEn: "Bottom gusset: 5 cm",
    nameEn: `${BRAND_CONFIG.nameEn} — 50g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 50g`,
    notesEn: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "50g",
  },
  {
    id: "fmt-100g",
    weightGrams: 100,
    approvalStatus: "pending",
    approvedForSale: false,
    standupDimAr: "11 × 17 سم",
    standupDimEn: "11 × 17 cm",
    pillowDimAr: "10 × 15 سم",
    pillowDimEn: "10 × 15 cm",
    gussetAr: "عرض القاعدة السفلية: 6 سم",
    gussetEn: "Bottom gusset: 6 cm",
    nameEn: `${BRAND_CONFIG.nameEn} — 100g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 100g`,
    notesEn: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "100g",
  },
  {
    id: "fmt-125g",
    weightGrams: 125,
    approvalStatus: "pending",
    approvedForSale: false,
    standupDimAr: "12 × 18 سم",
    standupDimEn: "12 × 18 cm",
    pillowDimAr: "11 × 16.5 سم",
    pillowDimEn: "11 × 16.5 cm",
    gussetAr: "عرض القاعدة السفلية: 6 سم",
    gussetEn: "Bottom gusset: 6 cm",
    nameEn: `${BRAND_CONFIG.nameEn} — 125g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 125g`,
    notesEn: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "125g",
  },
  {
    id: "fmt-250g",
    weightGrams: 250,
    approvalStatus: "pending",
    approvedForSale: false,
    standupDimAr: "15 × 22 سم",
    standupDimEn: "15 × 22 cm",
    pillowDimAr: "13 × 20 سم",
    pillowDimEn: "13 × 20 cm",
    gussetAr: "عرض القاعدة السفلية: 8 سم",
    gussetEn: "Bottom gusset: 8 cm",
    nameEn: `${BRAND_CONFIG.nameEn} — 250g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 250g`,
    notesEn: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "250g",
  },
];

export interface GalleryItem {
  span: string;
  category: "roast" | "brew";
  title: string;
  titleAr: string;
  desc: string;
  descAr: string;
  heading: string;
  headingAr: string;
  image: string;
  alt: string;
  altAr: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    span: "span-7",
    category: "roast",
    title: "Freshly Roasted Coffee Beans",
    titleAr: "حبوب البن المحمصة طازجاً",
    desc: "Carefully roasted coffee beans cooling after drum development.",
    descAr: "حبوب البن المحمصة بعناية لإبراز القوام والرائحة العطرية.",
    heading: "Carefully Roasted Beans",
    headingAr: "حبوب البن المحمصة بعناية",
    image: coffeeBeansImg,
    alt: "Freshly roasted coffee beans on wood and marble",
    altAr: "حبوب البن المحمصة على الخشب والرخام",
  },
  {
    span: "span-5",
    category: "brew",
    title: "Copper Kanaka Brewing",
    titleAr: "تحضير القهوة بالكنكة النحاسية",
    desc: "Traditional Turkish coffee simmering slowly in a hammered copper cezve.",
    descAr: "تحضير القهوة التركية التقليدية على نار هادئة في الكنكة النحاسية.",
    heading: "Copper Kanaka Simmer",
    headingAr: "الكنكة النحاسية على نار هادئة",
    image: galleryCezveImg,
    alt: "Traditional hammered copper Turkish coffee cezve simmering",
    altAr: "كنكة نحاسية مطروقة تغلي القهوة التركية برغوة ذهبية",
  },
  {
    span: "span-12",
    category: "brew",
    title: "Turkish Coffee Cup Service",
    titleAr: "تقديم فنجان القهوة التركية",
    desc: "Poured fresh into a warmed ceramic cup with rich crema foam.",
    descAr: "تُصب طازجة في فنجان دافئ برغوة غنية ورائحة تأسر القلوب.",
    heading: "Rich Turkish Coffee Cup",
    headingAr: "فنجان القهوة التركية الغني",
    image: galleryCupImg,
    alt: "Traditional small ceramic Turkish coffee finjan with rich crema",
    altAr: "فنجان قهوة تركية تقليدي برغوة غنية على الرخام",
  },
];
