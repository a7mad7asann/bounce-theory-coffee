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
  salesPolicyNoteEn: string;
  salesPolicyNoteAr: string;
  privacyPolicyNoteEn: string;
  privacyPolicyNoteAr: string;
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
  salesPolicyNoteEn: "Sales & pricing terms pending commercial approval (EGP).",
  salesPolicyNoteAr: "سياسة البيع والأسعار قيد الاعتماد التجاري (جنيه مصري).",
  privacyPolicyNoteEn: "Privacy policy pending final publication.",
  privacyPolicyNoteAr: "سياسة الخصوصية قيد الاعتماد النهائي.",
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
  metaEn: string;
  metaAr: string;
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
 * The five official RAWNQ net weights matching standup.jpg and pillow.jpg:
 * 10g, 50g, 100g, 125g, 250g.
 */
export const PRODUCT_FORMATS: ProductFormat[] = [
  {
    id: "fmt-10g",
    weightGrams: 10,
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · Net Weight: 10g",
    metaAr: "قهوة تركية فاخرة · الوزن الصافي: 10g",
    nameEn: `${BRAND_CONFIG.nameEn} — 10g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 10g`,
    notesEn: "Light Plain • Authentic Coffee. A distinctive blend of the finest carefully roasted coffee beans.",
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
    metaEn: "Pure Turkish Coffee · Net Weight: 50g",
    metaAr: "قهوة تركية فاخرة · الوزن الصافي: 50g",
    nameEn: `${BRAND_CONFIG.nameEn} — 50g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 50g`,
    notesEn: "Light Plain • Authentic Coffee. A distinctive blend of the finest carefully roasted coffee beans.",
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
    metaEn: "Pure Turkish Coffee · Net Weight: 100g",
    metaAr: "قهوة تركية فاخرة · الوزن الصافي: 100g",
    nameEn: `${BRAND_CONFIG.nameEn} — 100g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 100g`,
    notesEn: "Light Plain • Authentic Coffee. A distinctive blend of the finest carefully roasted coffee beans.",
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
    metaEn: "Pure Turkish Coffee · Net Weight: 125g",
    metaAr: "قهوة تركية فاخرة · الوزن الصافي: 125g",
    nameEn: `${BRAND_CONFIG.nameEn} — 125g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 125g`,
    notesEn: "Light Plain • Authentic Coffee. A distinctive blend of the finest carefully roasted coffee beans.",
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
    metaEn: "Pure Turkish Coffee · Net Weight: 250g",
    metaAr: "قهوة تركية فاخرة · الوزن الصافي: 250g",
    nameEn: `${BRAND_CONFIG.nameEn} — 250g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 250g`,
    notesEn: "Light Plain • Authentic Coffee. A distinctive blend of the finest carefully roasted coffee beans.",
    notesAr: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
    priceEgp: null,
    bagColor: "var(--color-blush)",
    labelColor: "var(--color-surface)",
    code: "250g",
  },
];

export interface GalleryItem {
  span: string;
  category: "origin" | "roast" | "brew";
  title: string;
  titleAr: string;
  desc: string;
  descAr: string;
  tag: string;
  tagAr: string;
  heading: string;
  headingAr: string;
  image: string;
  alt: string;
  altAr: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    span: "span-7",
    category: "origin",
    title: "Coffee Origin · Details pending",
    titleAr: "مصدر البن · التفاصيل قيد الاعتماد",
    desc: "Origin and sourcing details are pending approval. This visual journal preserves the coffee journey without making unsupported claims.",
    descAr: "تفاصيل المصدر والتوريد قيد الاعتماد. توثّق هذه اليوميات رحلة القهوة دون أي ادعاءات غير معتمدة.",
    tag: "Origin · Pending",
    tagAr: "المصدر · قيد الاعتماد",
    heading: "The Coffee Origin",
    headingAr: "أصل حبوب البن",
    image:
      "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1100&q=80",
    alt: "Fresh coffee cherries on branch",
    altAr: "ثمار القهوة الطازجة على الغصن",
  },
  {
    span: "span-5",
    category: "roast",
    title: "Roasting Journey",
    titleAr: "رحلة التحميص",
    desc: "A visual study of the roasting journey; exact roast profile details remain pending approval.",
    descAr: "دراسة بصرية لرحلة التحميص؛ تفاصيل منحنى التحميص الدقيقة قيد الاعتماد.",
    tag: "Roastery · Pending",
    tagAr: "المحمصة · قيد الاعتماد",
    heading: "Roasting Development",
    headingAr: "تطوير التحميص",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    alt: "Freshly roasted coffee beans cooling",
    altAr: "حبوب البن المحمصة طازجاً",
  },
  {
    span: "span-4",
    category: "roast",
    title: "Roasted Coffee, Ground Fresh",
    titleAr: "بن محمص ومطحون طازجاً",
    desc: "A visual study of roasted coffee becoming a fine ground coffee prepared for Turkish brewing.",
    descAr: "تحوّل البن المحمص إلى طحن ناعم مخصص لتحضير القهوة التركية.",
    tag: "Grind · Process",
    tagAr: "الطحن · التحضير",
    heading: "The Ground Coffee",
    headingAr: "البن المطحون",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    alt: "Specialty coffee preparation",
    altAr: "تحضير القهوة المختصة",
  },
  {
    span: "span-4",
    category: "brew",
    title: "Copper Kanaka Slow Simmer",
    titleAr: "تسخين هادئ بالكنكة النحاسية",
    desc: "Traditional Turkish coffee preparation using a copper cezve / kanaka.",
    descAr: "تحضير القهوة التركية التقليدية باستخدام الكنكة النحاسية.",
    tag: "The Ritual",
    tagAr: "الطقوس",
    heading: "Copper Kanaka Simmer",
    headingAr: "الكنكة النحاسية",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    alt: "Traditional copper coffee pot brewing",
    altAr: "تحضير القهوة في الكنكة النحاسية",
  },
  {
    span: "span-4",
    category: "brew",
    title: "The Turkish Coffee Pour",
    titleAr: "سكب القهوة التركية",
    desc: "Poured fresh into a warmed cup as part of the Turkish coffee ritual.",
    descAr: "تُسكب طازجة في فنجان دافئ ضمن طقوس القهوة التركية.",
    tag: "Final Pour",
    tagAr: "السكب النهائي",
    heading: "Velvet Cup Service",
    headingAr: "تقديم الفنجان",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    alt: "Velvet coffee pour in ceramic cup",
    altAr: "فنجان قهوة تركية برغوة غنية",
  },
];
