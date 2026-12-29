export const CAIRO_TIMEZONE = "Africa/Cairo";

/**
 * Converts a UTC ISO string into a `YYYY-MM-DDTHH:mm` string formatted in Africa/Cairo timezone
 * suitable for `<input type="datetime-local">`.
 */
export function utcToCairoInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

/**
 * Converts a `YYYY-MM-DDTHH:mm` string entered in Africa/Cairo timezone into a UTC ISO string.
 * Handles Cairo DST automatically via Intl.DateTimeFormat.
 */
export function cairoInputToUtc(localValue: string | null | undefined): string | null {
  if (!localValue || !localValue.trim()) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localValue.trim());
  if (!match) return null;
  const [, y, m, d, h, min] = match;
  const naiveUtc = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(h), Number(min));
  const probe = new Date(naiveUtc);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(probe);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = get("hour") === 24 ? 0 : get("hour");
  const cairoAtProbe = Date.UTC(get("year"), get("month") - 1, get("day"), hour, get("minute"));
  const offsetMs = cairoAtProbe - naiveUtc;
  return new Date(naiveUtc - offsetMs).toISOString();
}

export function formatCairoDateTime(iso: string | null | undefined, locale: "ar" | "en" = "ar"): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "en" ? "en-EG" : "ar-EG", {
    timeZone: CAIRO_TIMEZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function isWithinSchedule(
  startsAt: string | null | undefined,
  endsAt: string | null | undefined,
  nowMs = Date.now()
): boolean {
  if (startsAt) {
    const startMs = new Date(startsAt).getTime();
    if (Number.isFinite(startMs) && nowMs < startMs) return false;
  }
  if (endsAt) {
    const endMs = new Date(endsAt).getTime();
    if (Number.isFinite(endMs) && nowMs > endMs) return false;
  }
  return true;
}
