export type Locale = "ar" | "en";

export interface LocalizedText {
  ar: string;
  en: string;
}

export type SectionType =
  | "hero"
  | "quiz_banner"
  | "coffee_story"
  | "products"
  | "brewing"
  | "why_sokoon"
  | "faq"
  | "promo_banner";

export type ActionType = "section" | "whatsapp" | "quiz" | "external" | "cart";

export interface ActionConfig {
  enabled: boolean;
  label: LocalizedText;
  actionType: ActionType;
  target: string;
}

export interface HeroSectionProps {
  showLogo: boolean;
  logoUrl: string;
  logoAlt: LocalizedText;
  showHeading: boolean;
  headingLine1: LocalizedText;
  headingLine2: LocalizedText;
  showDescription: boolean;
  description: LocalizedText;
  showPrimaryButton: boolean;
  primaryButton: ActionConfig;
  showSecondaryButton: boolean;
  secondaryButton: ActionConfig;
  showBackgroundImage: boolean;
  desktopImage: string;
  mobileImage: string;
  showBadge: boolean;
  badgeText: LocalizedText;
}

export interface QuizBannerProps {
  showIcon: boolean;
  showTitle: boolean;
  title: LocalizedText;
  showDescription: boolean;
  description: LocalizedText;
  showButton: boolean;
  buttonLabel: LocalizedText;
}

export interface JourneyStepItem {
  id: string;
  tabLabel: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  enabled: boolean;
}

export interface CoffeeStoryProps {
  showTitle: boolean;
  sectionTitle: LocalizedText;
  showCtaButton: boolean;
  ctaButton: ActionConfig;
  steps: JourneyStepItem[];
}

export interface ProductsSectionProps {
  showHeading: boolean;
  title: LocalizedText;
  showDescription: boolean;
  description: LocalizedText;
  showBranchDivider: boolean;
  showFilters: boolean;
  showRoastFilter: boolean;
  showBlendFilter: boolean;
  showSizeFilter: boolean;
  addToCartLabel: LocalizedText;
  addedLabel: LocalizedText;
  outOfStockLabel: LocalizedText;
  lowStockLabel: LocalizedText;
  priceOnRequestLabel: LocalizedText;
}

export interface BrewingStepItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  enabled: boolean;
}

export interface BrewingSectionProps {
  showTitle: boolean;
  title: LocalizedText;
  showDescription: boolean;
  description: LocalizedText;
  showImage: boolean;
  imageUrl: string;
  imageAlt: LocalizedText;
  showBranchBadge: boolean;
  steps: BrewingStepItem[];
}

export interface WhySokoonFeature {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  iconPath: string;
  enabled: boolean;
}

export interface ReviewItem {
  id: string;
  author: string;
  ar: string;
  en: string;
  enabled: boolean;
}

export interface WhySokoonProps {
  showTitle: boolean;
  title: LocalizedText;
  features: WhySokoonFeature[];
  showReviews: boolean;
  reviewsTitle: LocalizedText;
  reviews: ReviewItem[];
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  enabled: boolean;
}

export interface FaqSectionProps {
  showTitle: boolean;
  title: LocalizedText;
  showImage: boolean;
  imageUrl: string;
  imageAlt: LocalizedText;
  items: FaqItem[];
}

export type BannerKind = "announcement" | "discount" | "image" | "cta" | "countdown";

export interface PromoBannerProps {
  bannerKind: BannerKind;
  showText: boolean;
  title: LocalizedText;
  showDescription: boolean;
  description: LocalizedText;
  showImage: boolean;
  desktopImage: string;
  mobileImage: string;
  imageAlt: LocalizedText;
  showButton: boolean;
  button: ActionConfig;
  couponCode: string;
  showCountdown: boolean;
  countdownEndsAt: string | null;
  dismissible: boolean;
}

export type SectionPropsMap = {
  hero: HeroSectionProps;
  quiz_banner: QuizBannerProps;
  coffee_story: CoffeeStoryProps;
  products: ProductsSectionProps;
  brewing: BrewingSectionProps;
  why_sokoon: WhySokoonProps;
  faq: FaqSectionProps;
  promo_banner: PromoBannerProps;
};

export interface PageSection<T extends SectionType = SectionType> {
  id: string;
  sectionKey: string;
  type: T;
  anchorId: string;
  position: number;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  props: SectionPropsMap[T];
}

export interface NavItemConfig {
  id: string;
  sectionId: string;
  href: string;
  label: LocalizedText;
  iconPath: string;
  enabled: boolean;
}

export interface NavbarConfig {
  showLogo: boolean;
  logoUrl: string;
  logoAlt: LocalizedText;
  showTagline: boolean;
  tagline: LocalizedText;
  showLanguageSwitcher: boolean;
  showCart: boolean;
  showContactButton: boolean;
  contactLabel: LocalizedText;
  links: NavItemConfig[];
}

export interface FooterConfig {
  showLogo: boolean;
  logoUrl: string;
  description: LocalizedText;
  showLinks: boolean;
  links: { id: string; sectionId: string; href: string; label: LocalizedText; enabled: boolean }[];
  showSocials: boolean;
  copyrightText: LocalizedText;
  originBadge: LocalizedText;
}

export interface SiteSettings {
  siteName: LocalizedText;
  defaultLanguage: Locale;
  whatsappNumber: string;
  contactEmail: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  businessHours: LocalizedText;
  seoTitle: LocalizedText;
  metaDescription: LocalizedText;
  ogImageUrl: string;
  maintenanceMode: boolean;
  maintenanceMessage: LocalizedText;
  currency: "EGP";
  timezone: "Africa/Cairo";
  loyaltyEnabled: boolean;
  loyaltySpendPerPointPiastres: number;
  loyaltyPointValuePiastres: number;
  loyaltyMinRedeemPoints: number;
  loyaltyMaxRedeemPoints: number;
  loyaltyExpiryDays: number | null;
  allowCouponStacking: boolean;
}

export interface SystemMessages {
  emptyCartTitle: LocalizedText;
  emptyCartDescription: LocalizedText;
  checkoutHintWithNumber: LocalizedText;
  checkoutHintNoNumber: LocalizedText;
  outOfStockMessage: LocalizedText;
  loadingErrorMessage: LocalizedText;
  retryLabel: LocalizedText;
  orderCreatedSuccess: LocalizedText;
  orderCreateError: LocalizedText;
  couponAppliedSuccess: LocalizedText;
  couponInvalidError: LocalizedText;
  shippingUnavailableError: LocalizedText;
  contactDialogTitle: LocalizedText;
  contactDialogDescription: LocalizedText;
  contactWhatsappCta: LocalizedText;
}

export interface QuizOption {
  id: string;
  label: LocalizedText;
  value: string;
  valueLabel: LocalizedText;
  imageUrl?: string;
  enabled: boolean;
}

export interface QuizQuestion {
  id: string;
  key: "roast" | "blend" | "size" | string;
  title: LocalizedText;
  enabled: boolean;
  options: QuizOption[];
}

export interface QuizConfig {
  enabled: boolean;
  title: LocalizedText;
  description: LocalizedText;
  resultHeading: LocalizedText;
  ctaLabel: LocalizedText;
  retryLabel: LocalizedText;
  outOfStockNote: LocalizedText;
  alternativeHeading: LocalizedText;
  questions: QuizQuestion[];
}

export type RoastValue = "فاتح" | "وسط" | "غامق";
export type BlendValue = "محوج" | "سادة";
export type SizeValue = "250 جم" | "125 جم" | "100 جم" | "50 جم" | "تلقيمة 10 جم";
export type PackagingType = "zip_pouch" | "sealed_bag";
export type InventoryStatus = "available" | "low_stock" | "out_of_stock" | "hidden";

export interface PublicProductVariant {
  id: string;
  productId: string;
  sku: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  roast: RoastValue;
  blend: BlendValue;
  size: SizeValue;
  weightGrams: number;
  servings: string;
  packagingType: PackagingType;
  pricePiastres: number | null;
  compareAtPricePiastres: number | null;
  discountPricePiastres: number | null;
  effectivePricePiastres: number | null;
  stockQty: number;
  lowStockThreshold: number;
  inventoryStatus: InventoryStatus;
  available: boolean;
  featured: boolean;
  visible: boolean;
  displayOrder: number;
  image: string;
  hasPrintedPack: boolean;
}

export interface AdminProductVariant extends PublicProductVariant {
  costPiastres: number;
  archived: boolean;
  updatedAt: string;
}

export interface ShippingZone {
  id: string;
  governorateCode: string;
  nameAr: string;
  nameEn: string;
  enabled: boolean;
  feePiastres: number;
  actualCostPiastres?: number;
  estimatedDeliveryAr: string;
  estimatedDeliveryEn: string;
  freeShippingThresholdPiastres: number | null;
  notes: string;
}

export type CouponType = "percentage" | "fixed" | "free_shipping";

export interface CouponRecord {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  discountType: CouponType;
  discountValue: number; // percentage (1-100) or piastres for fixed
  minOrderPiastres: number;
  maxDiscountPiastres: number | null;
  usageLimit: number | null;
  usageCount: number;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  stackable: boolean;
  applicableVariantIds: string[];
  notes: string;
  createdAt: string;
}

export type BannerPlacement = "top_bar" | "between_sections" | "above_products" | "below_hero";

export interface PromotionalBannerRecord {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  bannerKind: BannerKind;
  placement: BannerPlacement;
  position: number;
  priority: number;
  desktopImage: string;
  mobileImage: string;
  imageAltAr: string;
  imageAltEn: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  ctaActionType: ActionType;
  ctaTarget: string;
  linkedCouponCode: string;
  startsAt: string | null;
  endsAt: string | null;
  visible: boolean;
  createdAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export interface OrderItemSnapshot {
  id: string;
  variantId: string;
  sku: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  roast: string;
  blend: string;
  size: string;
  quantity: number;
  unitPricePiastres: number;
  unitCostPiastres: number;
  lineDiscountPiastres: number;
  lineTotalPiastres: number;
}

export interface OrderRecord {
  id: string;
  orderNo: string;
  requestKey: string;
  status: OrderStatus;
  governorateCode: string;
  governorateNameAr: string;
  governorateNameEn: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderNotes: string;
  internalNotes: string;
  subtotalPiastres: number;
  discountPiastres: number;
  loyaltyDiscountPiastres: number;
  shippingFeePiastres: number;
  actualShippingCostPiastres: number;
  totalPiastres: number;
  couponCode: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  campaignId: string | null;
  loyaltyWalletId: string | null;
  loyaltyPointsEarned: number;
  loyaltyPointsRedeemed: number;
  stockDeducted: boolean;
  stockRestored: boolean;
  whatsappMessage: string;
  whatsappOpenedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemSnapshot[];
}

export interface SiteDocument {
  version: number;
  revision: number;
  status: "draft" | "published" | "archived";
  label: string;
  updatedAt: string;
  publishedAt: string | null;
  scheduledPublishAt: string | null;
  settings: SiteSettings;
  navbar: NavbarConfig;
  footer: FooterConfig;
  systemMessages: SystemMessages;
  quiz: QuizConfig;
  sections: PageSection[];
}

export interface StorefrontPayload {
  source: "database" | "default";
  version: number;
  publishedAt: string | null;
  serverTime: string;
  settings: SiteSettings;
  navbar: NavbarConfig;
  footer: FooterConfig;
  systemMessages: SystemMessages;
  quiz: QuizConfig;
  sections: PageSection[];
  activeBanners: PromotionalBannerRecord[];
  products: PublicProductVariant[];
  shippingZones: ShippingZone[];
}

export interface CheckoutQuote {
  subtotalPiastres: number;
  discountPiastres: number;
  loyaltyDiscountPiastres: number;
  shippingFeePiastres: number;
  totalPiastres: number;
  couponValid: boolean;
  couponCode: string | null;
  couponMessageAr: string | null;
  couponMessageEn: string | null;
  freeShippingApplied: boolean;
  pointsWillEarn: number;
  items: {
    variantId: string;
    sku: string;
    slug: string;
    quantity: number;
    unitPricePiastres: number;
    lineTotalPiastres: number;
    available: boolean;
    stockQty: number;
  }[];
  errors: string[];
}
