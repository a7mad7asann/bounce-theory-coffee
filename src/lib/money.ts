export function formatEGP(piastres: number, locale: "ar" | "en" = "ar"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-EG" : "ar-EG", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(piastres / 100);
}

export function egpToPiastres(egp: number | string | null | undefined): number | null {
  if (egp === null || egp === undefined || egp === "") return null;
  const num = Number(egp);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

export function piastresToEgpInput(piastres: number | null | undefined): string {
  if (piastres === null || piastres === undefined) return "";
  return String(Math.round(piastres) / 100);
}

export function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}
