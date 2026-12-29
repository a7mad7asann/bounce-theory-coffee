import type { SupabaseClient } from "@supabase/supabase-js";
import { allocateDiscount } from "../../src/lib/allocateDiscount.js";
import { hashLoyaltyToken, isWithinUtcWindow } from "./supabase.js";

export interface QuoteItemInput {
  variantId: string;
  quantity: number;
}

export interface ComputedLine {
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
  lineTotalPiastres: number;
  lineDiscountPiastres: number;
  available: boolean;
  stockQty: number;
}

export interface AuthoritativeQuote {
  lines: ComputedLine[];
  subtotalPiastres: number;
  discountPiastres: number;
  loyaltyDiscountPiastres: number;
  shippingFeePiastres: number;
  actualShippingCostPiastres: number;
  totalPiastres: number;
  couponId: string | null;
  couponCode: string | null;
  couponValid: boolean;
  couponMessageAr: string | null;
  couponMessageEn: string | null;
  freeShippingApplied: boolean;
  zone: {
    code: string;
    nameAr: string;
    nameEn: string;
    enabled: boolean;
  } | null;
  loyaltyWalletId: string | null;
  loyaltyPointsRedeemed: number;
  pointsWillEarn: number;
  errors: string[];
}

export async function computeAuthoritativeQuote(
  supabase: SupabaseClient,
  input: {
    items: QuoteItemInput[];
    governorateCode?: string;
    couponCode?: string;
    loyaltyCardCode?: string;
    loyaltyPointsToRedeem?: number;
  }
): Promise<AuthoritativeQuote> {
  const errors: string[] = [];
  const merged = new Map<string, number>();
  for (const item of input.items) {
    if (!item.variantId || !Number.isInteger(item.quantity) || item.quantity <= 0) continue;
    merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + item.quantity);
  }
  const keys = Array.from(merged.keys());

  const { data: settingsRow } = await supabase.from("site_settings").select("settings").eq("id", 1).maybeSingle();
  const settings = (settingsRow?.settings ?? {}) as Record<string, unknown>;

  // Fetch by either id or slug so cart lines saved with slugs always match seamlessly
  const { data: variants, error: varErr } = await supabase
    .from("product_variants")
    .select("id, sku, slug, size_label, price_piastres, discount_price_piastres, cost_piastres, stock_qty, visible, archived, products(name_ar, name_en, roast, blend, visible, archived)")
    .or(`slug.in.(${keys.map((k) => `"${k.replace(/"/g, "")}"`).join(",")}),id.in.(${keys.filter((k) => /^[0-9a-f-]{36}$/i.test(k)).join(",") || "00000000-0000-0000-0000-000000000000"})`);

  if (varErr) throw varErr;

  const lines: ComputedLine[] = [];
  let subtotalPiastres = 0;

  for (const [key, qty] of merged.entries()) {
    const v = (variants ?? []).find((row: any) => row.slug === key || row.id === key) as any;
    if (!v || !v.visible || v.archived || !v.products?.visible || v.products?.archived) {
      errors.push(`الصنف غير متوفر: ${key}`);
      continue;
    }
    const effectivePrice = v.discount_price_piastres ?? v.price_piastres;
    if (effectivePrice === null || effectivePrice === undefined) {
      errors.push(`السعر غير محدد للصنف: ${v.sku}`);
      continue;
    }
    const available = v.stock_qty >= qty;
    if (!available) {
      errors.push(`الكمية المطلوبة غير متوفرة للصنف ${v.sku} (المتاح: ${v.stock_qty})`);
    }
    const lineTotal = effectivePrice * qty;
    subtotalPiastres += lineTotal;
    lines.push({
      variantId: v.id,
      sku: v.sku,
      slug: v.slug,
      nameAr: v.products.name_ar,
      nameEn: v.products.name_en,
      roast: v.products.roast,
      blend: v.products.blend,
      size: v.size_label,
      quantity: qty,
      unitPricePiastres: effectivePrice,
      unitCostPiastres: v.cost_piastres ?? 0,
      lineTotalPiastres: lineTotal,
      lineDiscountPiastres: 0,
      available,
      stockQty: v.stock_qty,
    });
  }

  // Shipping zone check
  let zone: AuthoritativeQuote["zone"] = null;
  let shippingFeePiastres = 0;
  let actualShippingCostPiastres = 0;
  let freeShippingApplied = false;

  if (input.governorateCode) {
    const { data: z } = await supabase
      .from("shipping_zones")
      .select("governorate_code, name_ar, name_en, enabled, fee_piastres, actual_cost_piastres, free_shipping_threshold_piastres")
      .eq("governorate_code", input.governorateCode.toUpperCase())
      .maybeSingle();

    if (!z || !z.enabled) {
      errors.push("التوصيل غير متاح حاليًا للمحافظة المختارة.");
    } else {
      zone = { code: z.governorate_code, nameAr: z.name_ar, nameEn: z.name_en, enabled: true };
      actualShippingCostPiastres = z.actual_cost_piastres ?? 0;
      if (z.free_shipping_threshold_piastres !== null && subtotalPiastres >= z.free_shipping_threshold_piastres) {
        shippingFeePiastres = 0;
        freeShippingApplied = true;
      } else {
        shippingFeePiastres = z.fee_piastres ?? 0;
      }
    }
  }

  // Coupon evaluation (server time!)
  let couponId: string | null = null;
  let couponCode: string | null = null;
  let couponValid = false;
  let couponMessageAr: string | null = null;
  let couponMessageEn: string | null = null;
  let discountPiastres = 0;
  let eligibleLines = lines;

  if (input.couponCode && input.couponCode.trim()) {
    const code = input.couponCode.trim().toUpperCase();
    const { data: c } = await supabase.from("coupons").select("*").eq("code", code).maybeSingle();
    if (!c || !c.active) {
      couponMessageAr = "كود الخصم غير صالح.";
      couponMessageEn = "Invalid coupon code.";
    } else if (!isWithinUtcWindow(c.starts_at, c.ends_at)) {
      couponMessageAr = "كود الخصم غير نشط حاليًا أو منتهي الصلاحية.";
      couponMessageEn = "This coupon is expired or not active yet.";
    } else if (c.usage_limit !== null && c.usage_count >= c.usage_limit) {
      couponMessageAr = "تم الوصول للحد الأقصى لاستخدام هذا الكوبون.";
      couponMessageEn = "This coupon has reached its usage limit.";
    } else if (subtotalPiastres < (c.min_order_piastres ?? 0)) {
      couponMessageAr = `الحد الأدنى للطلب لاستخدام الكوبون ${(c.min_order_piastres / 100).toFixed(0)} ج.م.`;
      couponMessageEn = `Minimum order for this coupon is ${(c.min_order_piastres / 100).toFixed(0)} EGP.`;
    } else {
      const applicable: string[] = Array.isArray(c.applicable_variant_ids) ? c.applicable_variant_ids : [];
      if (applicable.length) {
        eligibleLines = lines.filter(l => applicable.includes(l.variantId) || applicable.includes(l.slug));
      }
      const eligibleSubtotal = eligibleLines.reduce((sum, l) => sum + l.lineTotalPiastres, 0);

      if (applicable.length && eligibleSubtotal === 0) {
        couponMessageAr = "الكوبون لا ينطبق على المنتجات المختارة في السلة.";
        couponMessageEn = "This coupon does not apply to items in your cart.";
      } else {
        couponId = c.id;
        couponCode = c.code;
        couponValid = true;
        if (c.discount_type === "percentage") {
          discountPiastres = Math.round((eligibleSubtotal * c.discount_value) / 100);
          if (c.max_discount_piastres !== null) {
            discountPiastres = Math.min(discountPiastres, c.max_discount_piastres);
          }
          couponMessageAr = `تم تطبيق خصم ${c.discount_value}%`;
          couponMessageEn = `${c.discount_value}% discount applied`;
        } else if (c.discount_type === "fixed") {
          discountPiastres = Math.min(eligibleSubtotal, c.discount_value);
          couponMessageAr = `تم تطبيق خصم ${(discountPiastres / 100).toFixed(0)} ج.م`;
          couponMessageEn = `${(discountPiastres / 100).toFixed(0)} EGP discount applied`;
        } else if (c.discount_type === "free_shipping") {
          shippingFeePiastres = 0;
          freeShippingApplied = true;
          couponMessageAr = "تم تطبيق الشحن المجاني";
          couponMessageEn = "Free shipping applied";
        }
      }
    }
  }

  const eligibleAmounts = eligibleLines.map(l => l.lineTotalPiastres);
  discountPiastres = Math.max(0, Math.min(eligibleAmounts.reduce((a, b) => a + b, 0), discountPiastres));
  const couponShares = allocateDiscount(eligibleAmounts, discountPiastres);
  eligibleLines.forEach((line, i) => { line.lineDiscountPiastres = couponShares[i]; });

  // Optional anonymous loyalty card lookup & redemption
  let loyaltyWalletId: string | null = null;
  let loyaltyPointsRedeemed = 0;
  let loyaltyDiscountPiastres = 0;
  const loyaltyEnabled = Boolean(settings.loyaltyEnabled);
  const spendPerPt = Math.max(100, Number(settings.loyaltySpendPerPointPiastres || 1000));
  const ptValue = Math.max(0, Number(settings.loyaltyPointValuePiastres ?? 50));
  const minRedeem = Math.max(0, Number(settings.loyaltyMinRedeemPoints || 0));
  const maxRedeem = Math.max(0, Number(settings.loyaltyMaxRedeemPoints ?? 1000));

  if (loyaltyEnabled && input.loyaltyCardCode && input.loyaltyCardCode.trim()) {
    const tokenHash = hashLoyaltyToken(input.loyaltyCardCode);
    const { data: wallet } = await supabase
      .from("loyalty_wallets")
      .select("id, balance_points, active, expires_at")
      .eq("wallet_token_hash", tokenHash)
      .maybeSingle();

    if (wallet && wallet.active && (!wallet.expires_at || new Date(wallet.expires_at).getTime() > Date.now())) {
      loyaltyWalletId = wallet.id;
      const requested = Math.max(0, Math.floor(Number(input.loyaltyPointsToRedeem || 0)));
      if (requested > 0 && requested >= minRedeem && wallet.balance_points >= requested && ptValue > 0) {
        const capped = Math.min(requested, maxRedeem, wallet.balance_points);
        const afterCoupon = Math.max(0, subtotalPiastres - discountPiastres);
        const maxByTotal = Math.floor(afterCoupon / ptValue);
        loyaltyPointsRedeemed = Math.min(capped, maxByTotal);
        loyaltyDiscountPiastres = loyaltyPointsRedeemed * ptValue;
      }
    }
  }

  if (input.loyaltyCardCode?.trim() && !loyaltyWalletId) {
    errors.push("كارت الولاء غير صالح أو غير متاح حاليًا.");
  } else if (input.loyaltyPointsToRedeem && input.loyaltyPointsToRedeem !== loyaltyPointsRedeemed) {
    errors.push("راجع عدد النقاط المتاحة وحدود الاستبدال قبل تأكيد الطلب.");
  }

  const loyaltyShares = allocateDiscount(
    lines.map(l => l.lineTotalPiastres - l.lineDiscountPiastres), loyaltyDiscountPiastres
  );
  lines.forEach((line, i) => { line.lineDiscountPiastres += loyaltyShares[i]; });
  const netProductsPiastres = Math.max(0, subtotalPiastres - discountPiastres - loyaltyDiscountPiastres);
  const totalPiastres = Math.max(0, netProductsPiastres + shippingFeePiastres);
  const pointsWillEarn = loyaltyEnabled && loyaltyWalletId ? Math.floor(netProductsPiastres / spendPerPt) : 0;

  return {
    lines,
    subtotalPiastres,
    discountPiastres,
    loyaltyDiscountPiastres,
    shippingFeePiastres,
    actualShippingCostPiastres,
    totalPiastres,
    couponId,
    couponCode,
    couponValid,
    couponMessageAr,
    couponMessageEn,
    freeShippingApplied,
    zone,
    loyaltyWalletId,
    loyaltyPointsRedeemed,
    pointsWillEarn,
    errors,
  };
}

export function buildOrderWhatsAppMessage(params: {
  orderNo: string;
  language: "ar" | "en";
  quote: AuthoritativeQuote;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  orderNotes?: string;
}): string {
  const { orderNo, language, quote, customerName, customerPhone, deliveryAddress, orderNotes } = params;
  const en = language === "en";
  const fmt = (p: number) =>
    new Intl.NumberFormat(en ? "en-EG" : "ar-EG", {
      style: "currency",
      currency: "EGP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(p / 100);

  const lines: string[] = [
    en ? `Hi Sokoon, order #${orderNo} ☕` : `أهلاً سُكون، طلب رقم #${orderNo} ☕`,
    ...quote.lines.map(
      (l) => `• ${en ? l.nameEn : l.nameAr} · ${l.size} × ${l.quantity} — ${fmt(l.lineTotalPiastres)}`
    ),
    `${en ? "Subtotal" : "إجمالي المنتجات"}: ${fmt(quote.subtotalPiastres)}`,
  ];

  if (quote.discountPiastres > 0) {
    lines.push(`${en ? "Discount" : "الخصم"}${quote.couponCode ? ` (${quote.couponCode})` : ""}: -${fmt(quote.discountPiastres)}`);
  }
  if (quote.loyaltyDiscountPiastres > 0) {
    lines.push(`${en ? "Loyalty discount" : "خصم نقاط الولاء"}: -${fmt(quote.loyaltyDiscountPiastres)}`);
  }
  if (quote.zone) {
    lines.push(
      `${en ? "Shipping" : "الشحن"} (${en ? quote.zone.nameEn : quote.zone.nameAr}): ${
        quote.shippingFeePiastres === 0 ? (en ? "Free" : "مجاني") : fmt(quote.shippingFeePiastres)
      }`
    );
  }
  lines.push(`${en ? "Total" : "الإجمالي النهائي"}: ${fmt(quote.totalPiastres)}`);

  if (customerName?.trim()) lines.push(`${en ? "Name" : "الاسم"}: ${customerName.trim()}`);
  if (customerPhone?.trim()) lines.push(`${en ? "Phone" : "الموبايل"}: ${customerPhone.trim()}`);
  if (deliveryAddress?.trim()) lines.push(`${en ? "Address" : "العنوان"}: ${deliveryAddress.trim()}`);
  if (orderNotes?.trim()) lines.push(`${en ? "Notes" : "ملاحظات"}: ${orderNotes.trim()}`);

  lines.push(en ? "Please confirm my order." : "ممكن تأكيد الطلب؟");
  return lines.join("\n");
}
