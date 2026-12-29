import { getSupabaseClient } from "../../lib/supabase/client";
import { createDefaultProducts, createDefaultSiteDocument } from "../../lib/defaultStorefront";
import { createDefaultShippingZones } from "../../lib/egyptGovernorates";
import type {
  AdminProductVariant,
  CouponRecord,
  OrderRecord,
  OrderStatus,
  PromotionalBannerRecord,
  ShippingZone,
  SiteDocument,
} from "../../types/storefront";
import type {
  CampaignRecord,
  InventoryMovementRecord,
  LoyaltyTransactionRecord,
  MediaAssetRecord,
  SiteVersionSummary,
} from "../types";

async function adminApiFetch<T>(url: string, token: string | null, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body?.error === "string" ? body.error : `HTTP ${res.status}`);
  return body as T;
}

export const adminService = {
  // === Content Draft / Publish / Versions ===
  async getSiteVersions(token: string | null): Promise<{
    draft: SiteVersionSummary | null;
    published: SiteVersionSummary | null;
    versions: SiteVersionSummary[];
  }> {
    const client = getSupabaseClient();
    if (!client) {
      const def = createDefaultSiteDocument();
      return {
        draft: null,
        published: {
          id: "default-v1",
          version_number: 1,
          revision: 1,
          status: "published",
          label: def.label,
          scheduled_publish_at: null,
          published_at: def.publishedAt,
          updated_at: def.updatedAt,
          created_at: def.updatedAt,
          document: def,
        },
        versions: [],
      };
    }
    return adminApiFetch("/api/admin/content", token);
  },

  async saveDraft(
    token: string | null,
    document: SiteDocument,
    expectedRevision: number | null,
    label: string,
    scheduledPublishAt: string | null
  ) {
    return adminApiFetch<{ draft: SiteVersionSummary }>("/api/admin/content", token, {
      method: "PUT",
      body: JSON.stringify({ document, expectedRevision, label, scheduledPublishAt }),
    });
  },

  async publishVersion(token: string | null, versionId?: string, action: "publish" | "restore" = "publish") {
    return adminApiFetch<{ ok: boolean; version_number: number; published_at: string }>("/api/admin/publish", token, {
      method: "POST",
      body: JSON.stringify({ versionId, action }),
    });
  },

  // === Products & Variants ===
  async listVariants(): Promise<AdminProductVariant[]> {
    const client = getSupabaseClient();
    if (!client) {
      return createDefaultProducts().map((p) => ({
        ...p,
        costPiastres: 0,
        archived: false,
        updatedAt: new Date().toISOString(),
      }));
    }
    const { data, error } = await client
      .from("product_variants")
      .select("*, products(name_ar, name_en, description_ar, description_en, roast, blend, visible, archived)")
      .order("display_order", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row: any) => {
      const visible = Boolean(row.visible && row.products?.visible && !row.archived && !row.products?.archived);
      const status = !visible
        ? "hidden"
        : row.stock_qty <= 0
          ? "out_of_stock"
          : row.stock_qty <= row.low_stock_threshold
            ? "low_stock"
            : "available";
      return {
        id: row.id,
        productId: row.product_id,
        sku: row.sku,
        slug: row.slug,
        nameAr: row.products?.name_ar ?? "",
        nameEn: row.products?.name_en ?? "",
        descriptionAr: row.products?.description_ar ?? "",
        descriptionEn: row.products?.description_en ?? "",
        roast: row.products?.roast,
        blend: row.products?.blend,
        size: row.size_label,
        weightGrams: row.weight_grams,
        servings: row.servings_label,
        packagingType: row.packaging_type,
        pricePiastres: row.price_piastres,
        compareAtPricePiastres: row.compare_at_price_piastres,
        discountPricePiastres: row.discount_price_piastres,
        effectivePricePiastres: row.discount_price_piastres ?? row.price_piastres,
        costPiastres: row.cost_piastres ?? 0,
        stockQty: row.stock_qty,
        lowStockThreshold: row.low_stock_threshold,
        inventoryStatus: status,
        available: visible && row.stock_qty > 0,
        featured: row.featured,
        visible: row.visible,
        archived: row.archived,
        displayOrder: row.display_order,
        image: row.image_url,
        hasPrintedPack: row.has_printed_pack,
        updatedAt: row.updated_at,
      };
    });
  },

  async updateVariant(id: string, patch: Partial<{
    sku: string;
    price_piastres: number | null;
    discount_price_piastres: number | null;
    cost_piastres: number;
    low_stock_threshold: number;
    packaging_type: string;
    featured: boolean;
    visible: boolean;
    archived: boolean;
    display_order: number;
    image_url: string;
  }>) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client.from("product_variants").update(patch).eq("id", id);
    if (error) throw error;
  },

  async adjustInventory(
    token: string | null,
    payload: { variantId: string; delta: number; reason: string; note: string }
  ) {
    return adminApiFetch<{ ok: boolean; stock_qty: number }>("/api/admin/inventory/adjust", token, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listInventoryMovements(): Promise<InventoryMovementRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client
      .from("inventory_movements")
      .select("*, product_variants(sku)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      id: r.id,
      variantId: r.variant_id,
      sku: r.product_variants?.sku,
      orderId: r.order_id,
      delta: r.delta,
      balanceAfter: r.balance_after,
      reason: r.reason,
      note: r.note,
      createdAt: r.created_at,
    }));
  },

  // === Orders ===
  async listOrders(): Promise<OrderRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []).map((o: any) => ({
      id: o.id,
      orderNo: o.order_no,
      requestKey: o.request_key,
      status: o.status,
      governorateCode: o.governorate_code,
      governorateNameAr: o.governorate_name_ar,
      governorateNameEn: o.governorate_name_en,
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      deliveryAddress: o.delivery_address,
      orderNotes: o.order_notes,
      internalNotes: o.internal_notes,
      subtotalPiastres: o.subtotal_piastres,
      discountPiastres: o.discount_piastres,
      loyaltyDiscountPiastres: o.loyalty_discount_piastres,
      shippingFeePiastres: o.shipping_fee_piastres,
      actualShippingCostPiastres: o.actual_shipping_cost_piastres,
      totalPiastres: o.total_piastres,
      couponCode: o.coupon_code,
      utmSource: o.utm_source,
      utmMedium: o.utm_medium,
      utmCampaign: o.utm_campaign,
      utmContent: o.utm_content,
      campaignId: o.campaign_id,
      loyaltyWalletId: o.loyalty_wallet_id,
      loyaltyPointsEarned: o.loyalty_points_earned,
      loyaltyPointsRedeemed: o.loyalty_points_redeemed,
      stockDeducted: o.stock_deducted,
      stockRestored: o.stock_restored,
      whatsappMessage: o.whatsapp_message,
      whatsappOpenedAt: o.whatsapp_opened_at,
      createdAt: o.created_at,
      updatedAt: o.updated_at,
      items: (o.order_items ?? []).map((i: any) => ({
        id: i.id,
        variantId: i.variant_id,
        sku: i.sku,
        slug: i.slug,
        nameAr: i.name_ar,
        nameEn: i.name_en,
        roast: i.roast,
        blend: i.blend,
        size: i.size_label,
        quantity: i.quantity,
        unitPricePiastres: i.unit_price_piastres,
        unitCostPiastres: i.unit_cost_piastres,
        lineDiscountPiastres: i.line_discount_piastres,
        lineTotalPiastres: i.line_total_piastres,
      })),
    }));
  },

  async transitionOrderStatus(
    token: string | null,
    orderId: string,
    toStatus: OrderStatus,
    note: string,
    restockReturned = false
  ) {
    return adminApiFetch<{ ok: boolean }>(`/api/admin/orders/${orderId}/status`, token, {
      method: "PATCH",
      body: JSON.stringify({ toStatus, note, restockReturned }),
    });
  },

  async updateOrderInternalNotes(orderId: string, internalNotes: string) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client.from("orders").update({ internal_notes: internalNotes }).eq("id", orderId);
    if (error) throw error;
  },

  // === Shipping Zones ===
  async listShippingZones(): Promise<ShippingZone[]> {
    const client = getSupabaseClient();
    if (!client) return createDefaultShippingZones();
    const { data, error } = await client
      .from("shipping_zones")
      .select("*")
      .order("governorate_code", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((z: any) => ({
      id: z.id,
      governorateCode: z.governorate_code,
      nameAr: z.name_ar,
      nameEn: z.name_en,
      enabled: z.enabled,
      feePiastres: z.fee_piastres,
      actualCostPiastres: z.actual_cost_piastres,
      estimatedDeliveryAr: z.estimated_delivery_ar,
      estimatedDeliveryEn: z.estimated_delivery_en,
      freeShippingThresholdPiastres: z.free_shipping_threshold_piastres,
      notes: z.notes,
    }));
  },

  async updateShippingZone(id: string, zone: Partial<ShippingZone>) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client
      .from("shipping_zones")
      .update({
        enabled: zone.enabled,
        fee_piastres: zone.feePiastres,
        actual_cost_piastres: zone.actualCostPiastres,
        estimated_delivery_ar: zone.estimatedDeliveryAr,
        estimated_delivery_en: zone.estimatedDeliveryEn,
        free_shipping_threshold_piastres: zone.freeShippingThresholdPiastres,
        notes: zone.notes,
      })
      .eq("id", id);
    if (error) throw error;
  },

  // === Coupons ===
  async listCoupons(): Promise<CouponRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client.from("coupons").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((c: any) => ({
      id: c.id,
      code: c.code,
      titleAr: c.title_ar,
      titleEn: c.title_en,
      discountType: c.discount_type,
      discountValue: c.discount_value,
      minOrderPiastres: c.min_order_piastres,
      maxDiscountPiastres: c.max_discount_piastres,
      usageLimit: c.usage_limit,
      usageCount: c.usage_count,
      startsAt: c.starts_at,
      endsAt: c.ends_at,
      active: c.active,
      stackable: c.stackable,
      applicableVariantIds: Array.isArray(c.applicable_variant_ids) ? c.applicable_variant_ids : [],
      notes: c.notes,
      createdAt: c.created_at,
    }));
  },

  async upsertCoupon(coupon: Omit<CouponRecord, "id" | "usageCount" | "createdAt"> & { id?: string }) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const row = {
      code: coupon.code.trim().toUpperCase(),
      title_ar: coupon.titleAr,
      title_en: coupon.titleEn,
      discount_type: coupon.discountType,
      discount_value: coupon.discountValue,
      min_order_piastres: coupon.minOrderPiastres,
      max_discount_piastres: coupon.maxDiscountPiastres,
      usage_limit: coupon.usageLimit,
      starts_at: coupon.startsAt,
      ends_at: coupon.endsAt,
      active: coupon.active,
      stackable: coupon.stackable,
      applicable_variant_ids: coupon.applicableVariantIds,
      notes: coupon.notes,
    };
    if (coupon.id) {
      const { error } = await client.from("coupons").update(row).eq("id", coupon.id);
      if (error) throw error;
    } else {
      const { error } = await client.from("coupons").insert(row);
      if (error) throw error;
    }
  },

  async deleteCoupon(id: string) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client.from("coupons").delete().eq("id", id);
    if (error) throw error;
  },

  // === Promotional Banners ===
  async listBanners(): Promise<PromotionalBannerRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client
      .from("promotional_banners")
      .select("*")
      .order("priority", { ascending: false })
      .order("position", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((b: any) => ({
      id: b.id,
      titleAr: b.title_ar,
      titleEn: b.title_en,
      descriptionAr: b.description_ar,
      descriptionEn: b.description_en,
      bannerKind: b.banner_kind,
      placement: b.placement,
      position: b.position,
      priority: b.priority,
      desktopImage: b.desktop_image,
      mobileImage: b.mobile_image,
      imageAltAr: b.image_alt_ar,
      imageAltEn: b.image_alt_en,
      ctaLabelAr: b.cta_label_ar,
      ctaLabelEn: b.cta_label_en,
      ctaActionType: b.cta_action_type,
      ctaTarget: b.cta_target,
      linkedCouponCode: b.linked_coupon_code,
      startsAt: b.starts_at,
      endsAt: b.ends_at,
      visible: b.visible,
      createdAt: b.created_at,
    }));
  },

  async upsertBanner(b: Omit<PromotionalBannerRecord, "id" | "createdAt"> & { id?: string }) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const row = {
      title_ar: b.titleAr,
      title_en: b.titleEn,
      description_ar: b.descriptionAr,
      description_en: b.descriptionEn,
      banner_kind: b.bannerKind,
      placement: b.placement,
      position: b.position,
      priority: b.priority,
      desktop_image: b.desktopImage,
      mobile_image: b.mobileImage,
      image_alt_ar: b.imageAltAr,
      image_alt_en: b.imageAltEn,
      cta_label_ar: b.ctaLabelAr,
      cta_label_en: b.ctaLabelEn,
      cta_action_type: b.ctaActionType,
      cta_target: b.ctaTarget,
      linked_coupon_code: b.linkedCouponCode,
      starts_at: b.startsAt,
      ends_at: b.endsAt,
      visible: b.visible,
    };
    if (b.id) {
      const { error } = await client.from("promotional_banners").update(row).eq("id", b.id);
      if (error) throw error;
    } else {
      const { error } = await client.from("promotional_banners").insert(row);
      if (error) throw error;
    }
  },

  async deleteBanner(id: string) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client.from("promotional_banners").delete().eq("id", id);
    if (error) throw error;
  },

  // === Campaigns ===
  async listCampaigns(): Promise<CampaignRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client.from("marketing_campaigns").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((c: any) => ({
      id: c.id,
      name: c.name,
      platform: c.platform,
      objective: c.objective,
      budgetPiastres: c.budget_piastres,
      actualSpendPiastres: c.actual_spend_piastres,
      utmSource: c.utm_source,
      utmMedium: c.utm_medium,
      utmCampaign: c.utm_campaign,
      utmContent: c.utm_content,
      destinationPath: c.destination_path,
      associatedCouponCode: c.associated_coupon_code,
      status: c.status,
      startsAt: c.starts_at,
      endsAt: c.ends_at,
      notes: c.notes,
      createdAt: c.created_at,
    }));
  },

  async upsertCampaign(c: Omit<CampaignRecord, "id" | "createdAt"> & { id?: string }) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const row = {
      name: c.name,
      platform: c.platform,
      objective: c.objective,
      budget_piastres: c.budgetPiastres,
      actual_spend_piastres: c.actualSpendPiastres,
      utm_source: c.utmSource,
      utm_medium: c.utmMedium,
      utm_campaign: c.utmCampaign,
      utm_content: c.utmContent,
      destination_path: c.destinationPath || "/",
      associated_coupon_code: c.associatedCouponCode || null,
      status: c.status,
      starts_at: c.startsAt,
      ends_at: c.endsAt,
      notes: c.notes,
    };
    if (c.id) {
      const { error } = await client.from("marketing_campaigns").update(row).eq("id", c.id);
      if (error) throw error;
    } else {
      const { error } = await client.from("marketing_campaigns").insert(row);
      if (error) throw error;
    }
  },

  // === Media Library ===
  async listMedia(): Promise<MediaAssetRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client.from("media_assets").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((m: any) => ({
      id: m.id,
      bucket: m.bucket,
      storagePath: m.storage_path,
      publicUrl: m.public_url,
      folder: m.folder,
      fileName: m.file_name,
      mimeType: m.mime_type,
      sizeBytes: m.size_bytes,
      altAr: m.alt_ar,
      altEn: m.alt_en,
      isRepoAsset: m.is_repo_asset,
      createdAt: m.created_at,
    }));
  },

  async uploadMedia(file: File, folder: string, altAr: string, altEn: string): Promise<MediaAssetRecord> {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "video/mp4", "video/webm"];
    if (!allowed.includes(file.type)) throw new Error("نوع الملف غير مدعوم.");
    if (file.size > 20 * 1024 * 1024) throw new Error("الحد الأقصى لحجم الملف 20 ميجابايت.");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const storagePath = `${folder}/${Date.now()}-${safeName}`;
    const { error: uploadErr } = await client.storage.from("sokoon-media").upload(storagePath, file, {
      cacheControl: "31536000",
      upsert: false,
    });
    if (uploadErr) throw uploadErr;
    const { data: pub } = client.storage.from("sokoon-media").getPublicUrl(storagePath);
    const { data: row, error: dbErr } = await client
      .from("media_assets")
      .insert({
        bucket: "sokoon-media",
        storage_path: storagePath,
        public_url: pub.publicUrl,
        folder,
        file_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        alt_ar: altAr,
        alt_en: altEn,
        is_repo_asset: false,
      })
      .select("*")
      .single();
    if (dbErr) throw dbErr;
    return {
      id: row.id,
      bucket: row.bucket,
      storagePath: row.storage_path,
      publicUrl: row.public_url,
      folder: row.folder,
      fileName: row.file_name,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      altAr: row.alt_ar,
      altEn: row.alt_en,
      isRepoAsset: row.is_repo_asset,
      createdAt: row.created_at,
    };
  },

  async deleteMedia(asset: MediaAssetRecord) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    if (asset.isRepoAsset) throw new Error("لا يمكن حذف ملفات الأصول الأصلية داخل المستودع من هنا.");
    await client.storage.from(asset.bucket).remove([asset.storagePath]);
    const { error } = await client.from("media_assets").delete().eq("id", asset.id);
    if (error) throw error;
  },

  // === Loyalty ===
  async issueLoyaltyCard(
    token: string | null,
    payload: { initialPoints?: number; note?: string } = {}
  ): Promise<{
    ok: boolean;
    walletId: string;
    cardCode: string;
    cardHint: string;
    balancePoints: number;
    expiresAt: string | null;
  }> {
    return adminApiFetch("/api/admin/loyalty/issue", token, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listLoyaltyTransactions(): Promise<LoyaltyTransactionRecord[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client
      .from("loyalty_transactions")
      .select("*, loyalty_wallets(card_hint)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data ?? []).map((t: any) => ({
      id: t.id,
      walletId: t.wallet_id,
      cardHint: t.loyalty_wallets?.card_hint,
      orderId: t.order_id,
      deltaPoints: t.delta_points,
      balanceAfter: t.balance_after,
      reason: t.reason,
      note: t.note,
      createdAt: t.created_at,
    }));
  },

  // === Operating Expenses (for accurate Net Profit reporting) ===
  async listOperatingExpenses(): Promise<{ id: string; expenseDate: string; category: string; amountPiastres: number; note: string }[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client.from("operating_expenses").select("*").order("expense_date", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((e: any) => ({
      id: e.id,
      expenseDate: e.expense_date,
      category: e.category,
      amountPiastres: e.amount_piastres,
      note: e.note,
    }));
  },

  async addOperatingExpense(expenseDate: string, category: string, amountPiastres: number, note: string) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase غير متصل");
    const { error } = await client.from("operating_expenses").insert({
      expense_date: expenseDate,
      category,
      amount_piastres: amountPiastres,
      note,
    });
    if (error) throw error;
  },

  // === Analytics Events (real counts only) ===
  async listAnalyticsEventCounts(): Promise<{ eventName: string; count: number }[]> {
    const client = getSupabaseClient();
    if (!client) return [];
    const { data, error } = await client.from("analytics_events").select("event_name").limit(5000);
    if (error) throw error;
    const map = new Map<string, number>();
    for (const r of data ?? []) {
      map.set(r.event_name, (map.get(r.event_name) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([eventName, count]) => ({ eventName, count }));
  },
};
