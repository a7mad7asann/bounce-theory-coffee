import { applyCors, getBody, getServiceSupabase, type ApiRequest, type ApiResponse } from "../../_lib/supabase.js";
import { computeAuthoritativeQuote } from "../../_lib/pricing.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(503).json({ error: "Database not configured" });

  try {
    const body = getBody(req);
    const items = Array.isArray(body.items) ? (body.items as { variantId: string; quantity: number }[]) : [];
    const code = typeof body.code === "string" ? body.code : "";
    const governorateCode = typeof body.governorateCode === "string" ? body.governorateCode : undefined;

    if (!code.trim()) {
      return res.status(400).json({ valid: false, messageAr: "أدخل كود الخصم.", messageEn: "Enter a coupon code." });
    }

    const quote = await computeAuthoritativeQuote(supabase, { items, governorateCode, couponCode: code });
    return res.status(200).json({
      valid: quote.couponValid,
      code: quote.couponCode ?? code.trim().toUpperCase(),
      discountPiastres: quote.discountPiastres,
      freeShipping: quote.freeShippingApplied,
      messageAr: quote.couponMessageAr ?? "كود الخصم غير صالح.",
      messageEn: quote.couponMessageEn ?? "Invalid coupon code.",
    });
  } catch (err) {
    console.error("coupon validate error:", err);
    return res.status(500).json({ error: "Failed to validate coupon" });
  }
}
