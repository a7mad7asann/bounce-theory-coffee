export type ApprovalStatus = "pending" | "approved";

export interface BrandConfig {
  nameEn: string;
  nameAr: string;
  directionName: string;
  currency: "EGP";
  currencyAr: "جنيه مصري";
  whatsappNumber: string; // Empty until approved; opens wa.me share sheet cleanly
  instagramUrl: string;
  facebookUrl: string;
  salesPolicyNoteEn: string;
  salesPolicyNoteAr: string;
  privacyPolicyNoteEn: string;
  privacyPolicyNoteAr: string;
}

export const BRAND_CONFIG: BrandConfig = {
  nameEn: "[BRAND NAME PENDING]",
  nameAr: "[اسم العلامة قيد الاعتماد]",
  directionName: "BRONZE HERITAGE",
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
  formatType: "sachet" | "pouch";
  approvalStatus: ApprovalStatus;
  approvedForSale: boolean;
  isDesignReference?: boolean;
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
 * Centralized product & format configuration.
 * All 6 potential packaging formats are prepared here.
 * Only items with approvedForSale === true and non-null priceEgp can be added to the cart.
 */
export const PRODUCT_FORMATS: ProductFormat[] = [
  {
    id: "fmt-10g",
    weightGrams: 10,
    formatType: "sachet",
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · 10g Sachet (Pending)",
    metaAr: "قهوة تركية نقية · ظرف 10 جم (قيد الاعتماد)",
    nameEn: `${BRAND_CONFIG.nameEn} — 10g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 10 جم`,
    notesEn: "Single-serve format concept. 100% roasted and ground coffee, no cardamom or additives.",
    notesAr: "مقترح ظرف فردي. بن محمص ومطحون 100% بدون هيل أو إضافات.",
    priceEgp: null,
    bagColor: "var(--color-text)",
    labelColor: "var(--color-surface)",
    code: "10G",
  },
  {
    id: "fmt-50g",
    weightGrams: 50,
    formatType: "pouch",
    approvalStatus: "pending",
    approvedForSale: false,
    isDesignReference: true,
    metaEn: "Pure Turkish Coffee · 50g Design Reference",
    metaAr: "قهوة تركية نقية · 50 جم (مرجع تصميمي)",
    nameEn: `${BRAND_CONFIG.nameEn} — 50g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 50 جم`,
    notesEn: "Approved visual pouch reference. Final commercial availability and EGP price pending approval.",
    notesAr: "المرجع التصميمي المعتمد للكيس. التوفر التجاري والسعر بالجنيه المصري قيد الاعتماد.",
    priceEgp: null,
    bagColor: "var(--color-text)",
    labelColor: "var(--color-surface)",
    code: "50G REF",
  },
  {
    id: "fmt-100g",
    weightGrams: 100,
    formatType: "pouch",
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · 100g Pouch (Pending)",
    metaAr: "قهوة تركية نقية · عبوة 100 جم (قيد الاعتماد)",
    nameEn: `${BRAND_CONFIG.nameEn} — 100g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 100 جم`,
    notesEn: "100% pure Turkish coffee, roasted and ground, without cardamom or flavouring.",
    notesAr: "قهوة تركية نقية 100% محمصة ومطحونة بدون هيل أو منكهات.",
    priceEgp: null,
    bagColor: "var(--color-primary-hover)",
    labelColor: "var(--color-surface)",
    code: "100G",
  },
  {
    id: "fmt-125g",
    weightGrams: 125,
    formatType: "pouch",
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · 125g Pouch (Pending)",
    metaAr: "قهوة تركية نقية · عبوة 125 جم (قيد الاعتماد)",
    nameEn: `${BRAND_CONFIG.nameEn} — 125g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 125 جم`,
    notesEn: "100% pure Turkish coffee, roasted and ground, without cardamom or flavouring.",
    notesAr: "قهوة تركية نقية 100% محمصة ومطحونة بدون هيل أو منكهات.",
    priceEgp: null,
    bagColor: "var(--color-primary)",
    labelColor: "var(--color-surface)",
    code: "125G",
  },
  {
    id: "fmt-200g",
    weightGrams: 200,
    formatType: "pouch",
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · 200g Pouch (Pending)",
    metaAr: "قهوة تركية نقية · عبوة 200 جم (قيد الاعتماد)",
    nameEn: `${BRAND_CONFIG.nameEn} — 200g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 200 جم`,
    notesEn: "100% pure Turkish coffee, roasted and ground, without cardamom or flavouring.",
    notesAr: "قهوة تركية نقية 100% محمصة ومطحونة بدون هيل أو منكهات.",
    priceEgp: null,
    bagColor: "var(--color-text)",
    labelColor: "var(--color-background)",
    code: "200G",
  },
  {
    id: "fmt-250g",
    weightGrams: 250,
    formatType: "pouch",
    approvalStatus: "pending",
    approvedForSale: false,
    metaEn: "Pure Turkish Coffee · 250g Pouch (Pending)",
    metaAr: "قهوة تركية نقية · عبوة 250 جم (قيد الاعتماد)",
    nameEn: `${BRAND_CONFIG.nameEn} — 250g`,
    nameAr: `${BRAND_CONFIG.nameAr} — 250 جم`,
    notesEn: "100% pure Turkish coffee, roasted and ground, without cardamom or flavouring.",
    notesAr: "قهوة تركية نقية 100% محمصة ومطحونة بدون هيل أو منكهات.",
    priceEgp: null,
    bagColor: "var(--color-text)",
    labelColor: "var(--color-surface)",
    code: "250G",
  },
];

export interface GalleryItem {
  span: string;
  category: "origin" | "roast" | "brew";
  title: string;
  desc: string;
  tag: string;
  heading: string;
  image: string;
  alt: string;
  fallback: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    span: "span-7",
    category: "origin",
    title: "Coffee Origin · Details pending",
    desc: "Origin and sourcing details are pending approval. This visual journal preserves the coffee journey without making unsupported claims.",
    tag: "Origin · Pending",
    heading: "The Coffee Origin",
    image:
      "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1100&q=80",
    alt: "Fresh coffee cherries on branch",
    fallback: "https://placehold.co/900x500/3B261D/EFE6D8?text=Coffee+Origin+Pending",
  },
  {
    span: "span-5",
    category: "roast",
    title: "Roasting Journey",
    desc: "A visual study of the roasting journey; exact roast profile details remain pending approval.",
    tag: "Roastery · Pending",
    heading: "Roasting Development",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    alt: "Freshly roasted coffee beans cooling",
    fallback: "https://placehold.co/700x500/3B261D/EFE6D8?text=Roasting+Journey",
  },
  {
    span: "span-4",
    category: "roast",
    title: "Roasted Coffee, Ground Fresh",
    desc: "A visual study of roasted coffee becoming a fine ground coffee prepared for Turkish brewing.",
    tag: "Grind · Process",
    heading: "The Ground Coffee",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    alt: "Specialty coffee preparation",
    fallback: "https://placehold.co/600x500/3B261D/EFE6D8?text=Ground+Turkish+Coffee",
  },
  {
    span: "span-4",
    category: "brew",
    title: "Copper Kanaka Slow Simmer",
    desc: "Traditional Turkish coffee preparation using a copper cezve / kanaka.",
    tag: "The Ritual",
    heading: "Copper Kanaka Simmer",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    alt: "Traditional copper coffee pot brewing",
    fallback: "https://placehold.co/600x500/3B261D/EFE6D8?text=Copper+Kanaka+Ritual",
  },
  {
    span: "span-4",
    category: "brew",
    title: "The Turkish Coffee Pour",
    desc: "Poured fresh into a warmed cup as part of the Turkish coffee ritual.",
    tag: "Final Pour",
    heading: "Velvet Cup Service",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    alt: "Velvet coffee pour in ceramic cup",
    fallback: "https://placehold.co/600x500/3B261D/EFE6D8?text=Turkish+Coffee+Pour",
  },
];
