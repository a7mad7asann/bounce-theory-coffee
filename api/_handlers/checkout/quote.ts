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
    if (!items.length) return res.status(400).json({ error: "Cart is empty" });

    const quote = await computeAuthoritativeQuote(supabase, {
      items,
      governorateCode: typeof body.governorateCode === "string" ? body.governorateCode : undefined,
      couponCode: typeof body.couponCode === "string" ? body.couponCode : undefined,
      loyaltyCardCode: typeof body.loyaltyCardCode === "string" ? body.loyaltyCardCode : undefined,
      loyaltyPointsToRedeem: Number(body.loyaltyPointsToRedeem || 0),
    });

    return res.status(200).json({
      subtotalPiastres: quote.subtotalPiastres,
      discountPiastres: quote.discountPiastres,
      loyaltyDiscountPiastres: quote.loyaltyDiscountPiastres,
      shippingFeePiastres: quote.shippingFeePiastres,
      totalPiastres: quote.totalPiastres,
      couponValid: quote.couponValid,
      couponCode: quote.couponCode,
      couponMessageAr: quote.couponMessageAr,
      couponMessageEn: quote.couponMessageEn,
      freeShippingApplied: quote.freeShippingApplied,
      pointsWillEarn: quote.pointsWillEarn,
      items: quote.lines.map((l) => ({
        variantId: l.variantId,
        sku: l.sku,
        slug: l.slug,
        quantity: l.quantity,
        unitPricePiastres: l.unitPricePiastres,
        lineTotalPiastres: l.lineTotalPiastres,
        available: l.available,
        stockQty: l.stockQty,
      })),
      errors: quote.errors,
    });
  } catch (err) {
    console.error("quote error:", err);
    return res.status(500).json({ error: "Failed to calculate quote" });
  }
}
