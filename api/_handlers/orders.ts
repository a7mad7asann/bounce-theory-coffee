import crypto from "node:crypto";
import {
  applyCors,
  checkOrderRateLimit,
  getBody,
  getClientIp,
  getServiceSupabase,
  type ApiRequest,
  type ApiResponse,
} from "../_lib/supabase.js";
import { buildOrderWhatsAppMessage, computeAuthoritativeQuote } from "../_lib/pricing.js";

function normalizeWaNumber(raw: string): string {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, "")
    .replace(/^(\+|00)/, "");
  const num = /^01[0125]\d{8}$/.test(digits) ? "20" + digits.slice(1) : digits;
  return /^[1-9]\d{7,14}$/.test(num) ? num : "";
}

function generateOrderNo(): string {
  const now = new Date();
  const y = String(now.getUTCFullYear()).slice(2);
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SKN-${y}${m}${d}-${rand}`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(503).json({ error: "Database not configured" });

  try {
    const body = getBody(req);
    const requestKey = typeof body.requestKey === "string" ? body.requestKey.trim() : "";
    if (requestKey.length < 8 || requestKey.length > 120) {
      return res.status(400).json({ error: "Invalid request key" });
    }

    // 1. Idempotency check FIRST (repeated clicks return the exact same order without duplicating!)
    const { data: existing, error: lookupError } = await supabase
      .from("orders")
      .select("id, order_no, status, total_piastres, subtotal_piastres, discount_piastres, loyalty_discount_piastres, shipping_fee_piastres, whatsapp_message, order_items(id)")
      .eq("request_key", requestKey)
      .maybeSingle();

    if (lookupError) throw lookupError;
    const { data: settingsRow } = await supabase.from("site_settings").select("settings").eq("id", 1).maybeSingle();
    const waNumber = normalizeWaNumber(
      String((settingsRow?.settings as any)?.whatsappNumber || process.env.VITE_WHATSAPP_NUMBER || "")
    );

    type SavedOrder = NonNullable<typeof existing>;
    function respond(order: SavedOrder, duplicate: boolean) {
      return res.status(duplicate ? 200 : 201).json({
        orderId: order.id,
        orderNo: order.order_no,
        status: order.status,
        totalPiastres: order.total_piastres,
        subtotalPiastres: order.subtotal_piastres,
        discountPiastres: order.discount_piastres,
        loyaltyDiscountPiastres: order.loyalty_discount_piastres,
        shippingFeePiastres: order.shipping_fee_piastres,
        whatsappMessage: order.whatsapp_message,
        whatsappUrl: `https://wa.me/${waNumber}?text=${encodeURIComponent(order.whatsapp_message)}`,
        duplicate,
      });
    }
    if (existing) {
      if (!existing.order_items.length) return res.status(409).json({ error: "Incomplete order. Contact support." });
      return respond(existing, true);
    }

    // 2. Rate limiting for new public orders
    const allowed = await checkOrderRateLimit(supabase, getClientIp(req));
    if (!allowed) {
      return res.status(429).json({ error: "تم إرسال محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً." });
    }

    const items = Array.isArray(body.items) ? (body.items as { variantId: string; quantity: number }[]) : [];
    const governorateCode = typeof body.governorateCode === "string" ? body.governorateCode.trim() : "";
    const language = body.language === "en" ? "en" : "ar";

    if (!items.length) return res.status(400).json({ error: "السلة فارغة." });
    if (!governorateCode) return res.status(400).json({ error: "اختر محافظة التوصيل أولاً." });

    // 3. Recompute prices, stock, shipping, coupon, loyalty strictly on the server
    const quote = await computeAuthoritativeQuote(supabase, {
      items,
      governorateCode,
      couponCode: typeof body.couponCode === "string" ? body.couponCode : "",
      loyaltyCardCode: typeof body.loyaltyCardCode === "string" ? body.loyaltyCardCode : "",
      loyaltyPointsToRedeem: Number(body.loyaltyPointsToRedeem || 0),
    });

    if (quote.errors.length > 0 || !quote.zone || quote.lines.length === 0) {
      return res.status(409).json({ error: quote.errors[0] || "تعذّر تأكيد بيانات الطلب.", errors: quote.errors });
    }

    if (typeof body.couponCode === "string" && body.couponCode.trim() && !quote.couponValid) {
      return res.status(400).json({ error: language === "en" ? quote.couponMessageEn : quote.couponMessageAr });
    }

    // 4. Match marketing campaign attribution via UTM
    const utm = (body.utm ?? {}) as Record<string, string | null | undefined>;
    let campaignId: string | null = null;
    if (utm.utm_campaign) {
      const { data: camp } = await supabase
        .from("marketing_campaigns")
        .select("id")
        .eq("utm_campaign", String(utm.utm_campaign).slice(0, 160))
        .maybeSingle();
      if (camp) campaignId = camp.id;
    }

    const customerName = String(body.customerName || "").slice(0, 80);
    const customerPhone = String(body.customerPhone || "").slice(0, 24);
    const deliveryAddress = String(body.deliveryAddress || "").slice(0, 240);
    const orderNotes = String(body.orderNotes || "").slice(0, 400);

    const orderNo = generateOrderNo();
    const whatsappMessage = buildOrderWhatsAppMessage({
      orderNo,
      language,
      quote,
      customerName,
      customerPhone,
      deliveryAddress,
      orderNotes,
    });

    // One transaction owns the request key, lines, coupon, wallet and history.
    const { data, error } = await supabase.rpc("create_pending_order", {
      p_order: {
        order_no: orderNo,
        request_key: requestKey,
        governorate_code: quote.zone.code,
        governorate_name_ar: quote.zone.nameAr,
        governorate_name_en: quote.zone.nameEn,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        order_notes: orderNotes,
        subtotal_piastres: quote.subtotalPiastres,
        discount_piastres: quote.discountPiastres,
        loyalty_discount_piastres: quote.loyaltyDiscountPiastres,
        shipping_fee_piastres: quote.shippingFeePiastres,
        actual_shipping_cost_piastres: quote.actualShippingCostPiastres,
        total_piastres: quote.totalPiastres,
        coupon_id: quote.couponId,
        coupon_code: quote.couponCode,
        campaign_id: campaignId,
        utm_source: utm.utm_source ? String(utm.utm_source).slice(0, 120) : null,
        utm_medium: utm.utm_medium ? String(utm.utm_medium).slice(0, 120) : null,
        utm_campaign: utm.utm_campaign ? String(utm.utm_campaign).slice(0, 160) : null,
        utm_content: utm.utm_content ? String(utm.utm_content).slice(0, 160) : null,
        loyalty_wallet_id: quote.loyaltyWalletId,
        loyalty_points_redeemed: quote.loyaltyPointsRedeemed,
        whatsapp_message: whatsappMessage,
      },
      p_items: quote.lines.map((l) => ({
        variant_id: l.variantId,
        sku: l.sku,
        slug: l.slug,
        name_ar: l.nameAr,
        name_en: l.nameEn,
        roast: l.roast,
        blend: l.blend,
        size_label: l.size,
        quantity: l.quantity,
        unit_price_piastres: l.unitPricePiastres,
        unit_cost_piastres: l.unitCostPiastres,
        line_discount_piastres: l.lineDiscountPiastres,
        line_total_piastres: l.lineTotalPiastres,
      })),
      p_free_shipping: quote.freeShippingApplied,
    });
    if (error) {
      if (error.code === "P0001") {
        return res.status(409).json({ error: language === "en"
          ? "Order details changed. Review your cart and try again."
          : "تغيّرت بيانات الطلب. راجع السلة وحاول مرة أخرى." });
      }
      throw error;
    }
    return respond(data.order, data.duplicate);
  } catch (err) {
    console.error("create order error:", err);
    return res.status(500).json({ error: "تعذّر تسجيل الطلب حاليًا. حاول مرة أخرى." });
  }
}
