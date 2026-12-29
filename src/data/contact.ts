function socialProfile(value: string | undefined, domain: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && url.hostname.replace(/^www\./, "") === domain && url.pathname.length > 1) {
      return url.href;
    }
  } catch {
    return;
  }
}

export const instagram = socialProfile(import.meta.env.VITE_INSTAGRAM_URL, "instagram.com");
export const facebook = socialProfile(import.meta.env.VITE_FACEBOOK_URL, "facebook.com");

export function normalizeContactNumber(raw: string | undefined) {
  const digits = (raw || "")
    .replace(/[٠-٩]/g, (digit: string) => String(digit.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, "")
    .replace(/^(\+|00)/, "");
  const number = /^01[0125]\d{8}$/.test(digits) ? "20" + digits.slice(1) : digits;

  return /^[1-9]\d{7,14}$/.test(number) ? number : "";
}
export const contactNumber = normalizeContactNumber(import.meta.env.VITE_WHATSAPP_NUMBER);
export const hasOrderNumber = Boolean(contactNumber);

export function getWhatsAppUrl(message: string): string {
  return "https://wa.me/" + contactNumber + "?text=" + encodeURIComponent(message);
}
