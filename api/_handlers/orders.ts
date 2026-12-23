import crypto from "node:crypto";
import {
  applyCors,
  checkOrderRateLimit,
  getBody,
  getClientIp,
  getServiceSupabase,
  type ApiRequest,
  type ApiResponse,
} from "../_lib/supabase";
import { buildOrderWhatsAppMessage, computeAuthoritativeQuote } from "../_lib/pricing";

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
    const { data: existing } = await supabase
      .from("orders")
      .select("id, order_no, status, total_piastres, subtotal_piastres, discount_piastres, loyalty_discount_piastres, shipping_fee_piastres, whatsapp_message")
      .eq("request_key", requestKey)
      .maybeSingle();

    const { data: settingsRow } = await supabase.from("site_settings").select("settings").eq("id", 1).maybeSingle();
    const waNumber = normalizeWaNumber(
      String((settingsRow?.settings as any)?.whatsappNumber || process.env.VITE_WHATSAPP_NUMBER || "")
    );

    if (existing) {
      return res.status(200).json({
        orderId: existing.id,
        orderNo: existing.order_no,
        status: existing.status,
        totalPiastres: existing.total_piastres,
        subtotalPiastres: existing.subtotal_piastres,
        discountPiastres: existing.discount_piastres,
        loyaltyDiscountPiastres: existing.loyalty_discount_piastres,
        shippingFeePiastres: existing.shipping_fee_piastres,
        whatsappMessage: existing.whatsapp_message,
        whatsappUrl: `https://wa.me/${waNumber}?text=${encodeURIComponent(existing.whatsapp_message)}`,
        duplicate: true,
      });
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

    // 5. Save PENDING order (does NOT deduct inventory until owner confirms!)
    const { data: created, error: insertErr } = await supabase
      .from("orders")
      .insert({
        order_no: orderNo,
        request_key: requestKey,
        status: "pending",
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
        stock_deducted: false,
        stock_restored: false,
        whatsapp_message: whatsappMessage,
        whatsapp_opened_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (insertErr) throw insertErr;

    // 6. Save immutable item snapshots (including unit_cost_piastres at order time)
    const { error: itemsErr } = await supabase.from("order_items").insert(
      quote.lines.map((l) => ({
        order_id: created.id,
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
        line_discount_piastres: 0,
        line_total_piastres: l.lineTotalPiastres,
      }))
    );
    if (itemsErr) throw itemsErr;

    await supabase.from("order_status_history").insert({
      order_id: created.id,
      from_status: null,
      to_status: "pending",
      note: "تم إنشاء الطلب من الموقع قبل فتح واتساب",
    });

    // 7. Record coupon redemption (prevents double redemption)
    if (quote.couponId) {
      await supabase.from("coupon_redemptions").insert({
        coupon_id: quote.couponId,
        order_id: created.id,
        discount_applied_piastres: quote.discountPiastres,
        free_shipping_applied: quote.freeShippingApplied,
      });
      const { data: cRow } = await supabase
        .from("coupons")
        .select("usage_count")
        .eq("id", quote.couponId)
        .maybeSingle();
      if (cRow) {
        await supabase
          .from("coupons")
          .update({ usage_count: (cRow.usage_count ?? 0) + 1 })
          .eq("id", quote.couponId);
      }
    }

    // 8. Reserve redeemed loyalty points atomically if requested
    if (quote.loyaltyWalletId && quote.loyaltyPointsRedeemed > 0) {
      const { data: wallet } = await supabase
        .from("loyalty_wallets")
        .select("balance_points, lifetime_redeemed_points")
        .eq("id", quote.loyaltyWalletId)
        .single();
      if (wallet && wallet.balance_points >= quote.loyaltyPointsRedeemed) {
        const nextBal = wallet.balance_points - quote.loyaltyPointsRedeemed;
        await supabase
          .from("loyalty_wallets")
          .update({
            balance_points: nextBal,
            lifetime_redeemed_points: (wallet.lifetime_redeemed_points ?? 0) + quote.loyaltyPointsRedeemed,
          })
          .eq("id", quote.loyaltyWalletId);
        await supabase.from("loyalty_transactions").insert({
          wallet_id: quote.loyaltyWalletId,
          order_id: created.id,
          delta_points: -quote.loyaltyPointsRedeemed,
          balance_after: nextBal,
          reason: "order_redeem",
          event_key: `loyalty_redeem:${created.id}`,
          note: `استبدال نقاط في الطلب ${orderNo}`,
        });
      }
    }

    // Record analytics event (distinct from confirmed/delivered orders!)
    await supabase.from("analytics_events").insert({
      event_name: "whatsapp_order_created",
      utm_source: utm.utm_source || null,
      utm_medium: utm.utm_medium || null,
      utm_campaign: utm.utm_campaign || null,
      utm_content: utm.utm_content || null,
      payload: { order_no: orderNo, total_piastres: quote.totalPiastres },
    });

    return res.status(201).json({
      orderId: created.id,
      orderNo,
      status: "pending",
      totalPiastres: quote.totalPiastres,
      subtotalPiastres: quote.subtotalPiastres,
      discountPiastres: quote.discountPiastres,
      loyaltyDiscountPiastres: quote.loyaltyDiscountPiastres,
      shippingFeePiastres: quote.shippingFeePiastres,
      whatsappMessage,
      whatsappUrl: `https://wa.me/${waNumber}?text=${encodeURIComponent(whatsappMessage)}`,
      duplicate: false,
    });
  } catch (err) {
    console.error("create order error:", err);
    return res.status(500).json({ error: "تعذّر تسجيل الطلب حاليًا. حاول مرة أخرى." });
  }
}
