import type { CouponType } from "../../types/storefront";

export interface SokoonOccasion {
  id: string;
  nameAr: string;
  category: "promo" | "greeting_only" | "season";
  /** Main holiday/occasion date in Africa/Cairo (`YYYY-MM-DD`). */
  eventDate: string;
  /** Recommended promo launch date (`YYYY-MM-DD`). Null for greeting-only days. */
  prepStartDate: string | null;
  /** Recommended promo end date (`YYYY-MM-DD`). Null for greeting-only days. */
  prepEndDate: string | null;
  suggestedCode: string | null;
  suggestedOfferType: CouponType | null;
  /** Percentage (e.g. 10) or fixed EGP string — ignored for free_shipping. */
  suggestedOfferValue: string;
  suggestedOfferLabelAr: string;
  tipAr: string;
  approximate?: boolean;
}

export interface CouponPrefill {
  code: string;
  titleAr: string;
  discountType: CouponType;
  discountValue: string;
  startsAt: string;
  endsAt: string;
  notes: string;
}

export const COUPON_PREFILL_STORAGE_KEY = "sokoon-coupon-prefill-v1";

/**
 * Egyptian holidays & seasonal coffee campaigns (2027).
 * Lunar Islamic dates are marked `approximate: true` to remind the owner to confirm moon sighting.
 * Dates from Jan–Apr 2027 match SOKOON's 4-month social media plan.
 */
export const EGYPT_OCCASIONS_2027: SokoonOccasion[] = [
  {
    id: "new-year-launch-2027",
    nameAr: "رأس السنة وعرض التجربة الافتتاحي",
    category: "promo",
    eventDate: "2027-01-01",
    prepStartDate: "2027-01-26",
    prepEndDate: "2027-01-31",
    suggestedCode: "WELCOME10",
    suggestedOfferType: "percentage",
    suggestedOfferValue: "10",
    suggestedOfferLabelAr: "خصم 10% لأول طلب تجربة قبل رمضان",
    tipAr: "ابدأ بالتمهيد والتعريف أول الشهر، ونزّل كود التجربة آخر أسبوع في يناير فقط.",
  },
  {
    id: "ramadan-2027",
    nameAr: "رمضان المبارك (باقة سُكون رمضان)",
    category: "promo",
    eventDate: "2027-02-08",
    prepStartDate: "2027-02-03",
    prepEndDate: "2027-02-07",
    suggestedCode: "RAMADAN_SHIP",
    suggestedOfferType: "free_shipping",
    suggestedOfferValue: "0",
    suggestedOfferLabelAr: "شحن مجاني على باقات 250 جم قبل زحمة رمضان",
    tipAr: "الشحن المجاني بيرفع قيمة الطلب في رمضان أكتر من خصم النسبة — افتح العرض قبل أول ليلة بـ 5 أيام.",
    approximate: true,
  },
  {
    id: "warm-feb-14-2027",
    nameAr: "فنجانك ليك وفنجان للي بتحبهم (14 فبراير)",
    category: "greeting_only",
    eventDate: "2027-02-14",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "بوست دافئ راقي بدون خصم مباشر",
    tipAr: "مناسب كمحتوى اجتماعي هادئ يحافظ على فخامة البراند بدون ازدحام عروض.",
  },
  {
    id: "eid-fitr-2027",
    nameAr: "عيد الفطر المبارك (الحجز المبكر)",
    category: "promo",
    eventDate: "2027-03-09",
    prepStartDate: "2027-02-25",
    prepEndDate: "2027-03-04",
    suggestedCode: "EID_EARLY",
    suggestedOfferType: "percentage",
    suggestedOfferValue: "10",
    suggestedOfferLabelAr: "حجز مبكر لهدايا وضيافة صباح العيد",
    tipAr: "اقفل العرض قبل إجازة شركات الشحن بـ 4–5 أيام، ويوم العيد نزّل تهنئة فقط بدون بيع.",
    approximate: true,
  },
  {
    id: "mothers-day-2027",
    nameAr: "عيد الأم",
    category: "promo",
    eventDate: "2027-03-21",
    prepStartDate: "2027-03-13",
    prepEndDate: "2027-03-18",
    suggestedCode: "MAMA15",
    suggestedOfferType: "percentage",
    suggestedOfferValue: "15",
    suggestedOfferLabelAr: "خصم 15% على باقة هدية عيد الأم",
    tipAr: "وضّح آخر 48 ساعة للشحن لضمان وصول الهدية قبل 21 مارس، ويوم المناسبة تهنئة فقط.",
  },
  {
    id: "sinai-liberation-2027",
    nameAr: "عيد تحرير سيناء",
    category: "greeting_only",
    eventDate: "2027-04-25",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "بوست تهنئة وطنية هادئ بدون بيع",
    tipAr: "التزم بقاعدة البراند: ممنوع عروض بيع صريحة في المناسبات الوطنية.",
  },
  {
    id: "sham-el-nessim-2027",
    nameAr: "شم النسيم وعطلة الربيع",
    category: "promo",
    eventDate: "2027-05-03",
    prepStartDate: "2027-04-26",
    prepEndDate: "2027-04-30",
    suggestedCode: "SPRING_SHIP",
    suggestedOfferType: "free_shipping",
    suggestedOfferValue: "0",
    suggestedOfferLabelAr: "شحن مجاني على باقة العيلة قبل إجازة الربيع",
    tipAr: "فكّر العملاء السابقين بكارت الولاء واطلب قبل إجازة الشحن.",
  },
  {
    id: "eid-adha-2027",
    nameAr: "عيد الأضحى المبارك",
    category: "promo",
    eventDate: "2027-05-16",
    prepStartDate: "2027-05-06",
    prepEndDate: "2027-05-12",
    suggestedCode: "ADHA_GIFT",
    suggestedOfferType: "free_shipping",
    suggestedOfferValue: "0",
    suggestedOfferLabelAr: "باقة ضيافة العيد بشحن مجاني مشروط",
    tipAr: "أكد التاريخ الهجري بعد الرؤية الشرعية وحدّد آخر موعد شحن قبل وقفة عرفات.",
    approximate: true,
  },
  {
    id: "islamic-new-year-2027",
    nameAr: "رأس السنة الهجرية",
    category: "greeting_only",
    eventDate: "2027-06-06",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "تهنئة هادئة بدون خصم",
    tipAr: "راجع التاريخ الرسمي عند إعلان دار الإفتاء.",
    approximate: true,
  },
  {
    id: "july-23-2027",
    nameAr: "ذكرى ثورة 23 يوليو",
    category: "greeting_only",
    eventDate: "2027-07-23",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "تهنئة فقط بدون بيع",
    tipAr: "مناسب لبوست صباحي بسيط مع فنجان سُكون.",
  },
  {
    id: "mawlid-2027",
    nameAr: "المولد النبوي الشريف",
    category: "greeting_only",
    eventDate: "2027-08-15",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "تهنئة دافئة وهادئة بدون خصومات صاخبة",
    tipAr: "راجع الموعد الرسمي بعد ثبوت الرؤية.",
    approximate: true,
  },
  {
    id: "october-6-2027",
    nameAr: "ذكرى نصر 6 أكتوبر",
    category: "greeting_only",
    eventDate: "2027-10-06",
    prepStartDate: null,
    prepEndDate: null,
    suggestedCode: null,
    suggestedOfferType: null,
    suggestedOfferValue: "",
    suggestedOfferLabelAr: "بوست تهنئة وطنية فقط",
    tipAr: "حافظ على النبرة الهادئة بدون أسعار أو أكواد.",
  },
  {
    id: "black-friday-2027",
    nameAr: "الجمعة البيضاء (أقوى موسم شراء)",
    category: "promo",
    eventDate: "2027-11-26",
    prepStartDate: "2027-11-20",
    prepEndDate: "2027-11-28",
    suggestedCode: "SOKOON_BF",
    suggestedOfferType: "percentage",
    suggestedOfferValue: "15",
    suggestedOfferLabelAr: "خصم 15% أو باقات توفير محدودة السقف",
    tipAr: "راجع تكلفة كل عبوة وهامش الربح في /admin/products قبل تشغيل العرض.",
  },
  {
    id: "winter-season-2027",
    nameAr: "موسم الشتاء (دفء الفنجان)",
    category: "season",
    eventDate: "2027-12-21",
    prepStartDate: "2027-12-15",
    prepEndDate: "2027-12-25",
    suggestedCode: "WINTER_SHIP",
    suggestedOfferType: "free_shipping",
    suggestedOfferValue: "0",
    suggestedOfferLabelAr: "شحن مجاني للطلبات المؤهلة في بداية الشتاء",
    tipAr: "ذروة استهلاك القهوة التركي في مصر — ركّز على باقات 250 جم والولاء.",
  },
];

export function getTodayCairoYmd(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function diffDaysYmd(targetYmd: string, baseYmd: string): number {
  const [ty, tm, td] = targetYmd.split("-").map(Number);
  const [by, bm, bd] = baseYmd.split("-").map(Number);
  const targetUtc = Date.UTC(ty, tm - 1, td);
  const baseUtc = Date.UTC(by, bm - 1, bd);
  return Math.round((targetUtc - baseUtc) / 86_400_000);
}

export function formatCairoDateShort(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}
