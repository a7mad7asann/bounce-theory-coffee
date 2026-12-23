import type { ShippingZone } from "../types/storefront";

export const EGYPT_GOVERNORATES: readonly { code: string; nameAr: string; nameEn: string }[] = [
  { code: "CAI", nameAr: "القاهرة", nameEn: "Cairo" },
  { code: "GIZ", nameAr: "الجيزة", nameEn: "Giza" },
  { code: "ALX", nameAr: "الإسكندرية", nameEn: "Alexandria" },
  { code: "QAL", nameAr: "القليوبية", nameEn: "Qalyubia" },
  { code: "DKH", nameAr: "الدقهلية", nameEn: "Dakahlia" },
  { code: "SHQ", nameAr: "الشرقية", nameEn: "Sharqia" },
  { code: "GHB", nameAr: "الغربية", nameEn: "Gharbia" },
  { code: "MNF", nameAr: "المنوفية", nameEn: "Monufia" },
  { code: "BHR", nameAr: "البحيرة", nameEn: "Beheira" },
  { code: "KFS", nameAr: "كفر الشيخ", nameEn: "Kafr El Sheikh" },
  { code: "DMT", nameAr: "دمياط", nameEn: "Damietta" },
  { code: "PTS", nameAr: "بورسعيد", nameEn: "Port Said" },
  { code: "ISM", nameAr: "الإسماعيلية", nameEn: "Ismailia" },
  { code: "SUZ", nameAr: "السويس", nameEn: "Suez" },
  { code: "FYM", nameAr: "الفيوم", nameEn: "Fayoum" },
  { code: "BNS", nameAr: "بني سويف", nameEn: "Beni Suef" },
  { code: "MNY", nameAr: "المنيا", nameEn: "Minya" },
  { code: "AST", nameAr: "أسيوط", nameEn: "Asyut" },
  { code: "SHG", nameAr: "سوهاج", nameEn: "Sohag" },
  { code: "QNA", nameAr: "قنا", nameEn: "Qena" },
  { code: "LXR", nameAr: "الأقصر", nameEn: "Luxor" },
  { code: "ASW", nameAr: "أسوان", nameEn: "Aswan" },
  { code: "RDS", nameAr: "البحر الأحمر", nameEn: "Red Sea" },
  { code: "WAD", nameAr: "الوادي الجديد", nameEn: "New Valley" },
  { code: "MTR", nameAr: "مطروح", nameEn: "Matrouh" },
  { code: "NSN", nameAr: "شمال سيناء", nameEn: "North Sinai" },
  { code: "SSN", nameAr: "جنوب سيناء", nameEn: "South Sinai" },
];

export function createDefaultShippingZones(): ShippingZone[] {
  return EGYPT_GOVERNORATES.map((g) => ({
    id: `zone-${g.code.toLowerCase()}`,
    governorateCode: g.code,
    nameAr: g.nameAr,
    nameEn: g.nameEn,
    // Keep disabled until the owner configures approved real shipping fees in the dashboard.
    enabled: false,
    feePiastres: 0,
    actualCostPiastres: 0,
    estimatedDeliveryAr: "",
    estimatedDeliveryEn: "",
    freeShippingThresholdPiastres: null,
    notes: "",
  }));
}
