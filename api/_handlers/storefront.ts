import { applyCors, getServiceSupabase, isWithinUtcWindow, type ApiRequest, type ApiResponse } from "../_lib/supabase.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(200).json({ source: "default", configured: false, serverTime: new Date().toISOString() });
  }

  try {
    const bannersOnly = req.query.banners_only === "1";
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();

    const { data: bannersRaw, error: bannerError } = await supabase
      .from("promotional_banners")
      .select("*")
      .eq("visible", true)
      .order("priority", { ascending: false })
      .order("position", { ascending: true });

    if (bannerError) throw bannerError;
    const activeBanners = (bannersRaw ?? [])
      .filter((b: any) => isWithinUtcWindow(b.starts_at, b.ends_at, nowMs))
      .map((b: any) => ({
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
        visible: true,
        createdAt: b.created_at,
      }));

    if (bannersOnly) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ banners: activeBanners, serverTime: nowIso });
    }

    // Fetch latest published site version
    const { data: versionRow, error: versionError } = await supabase
      .from("site_versions")
      .select("version_number, published_at, document")
      .eq("status", "published")
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (versionError) throw versionError;

    // Public-safe catalog view (NO cost_piastres)
    const { data: catalogRows, error: catErr } = await supabase
      .from("public_catalog_view")
      .select("*");
    if (catErr) throw catErr;

    const products = (catalogRows ?? []).map((row: any) => ({
      id: row.id,
      productId: row.product_id,
      sku: row.sku,
      slug: row.slug,
      nameAr: row.name_ar,
      nameEn: row.name_en,
      descriptionAr: row.description_ar,
      descriptionEn: row.description_en,
      roast: row.roast,
      blend: row.blend,
      size: row.size_label,
      weightGrams: row.weight_grams,
      servings: row.servings_label,
      packagingType: row.packaging_type,
      pricePiastres: row.price_piastres,
      compareAtPricePiastres: row.compare_at_price_piastres,
      discountPricePiastres: row.discount_price_piastres,
      effectivePricePiastres: row.effective_price_piastres,
      stockQty: row.stock_qty,
      lowStockThreshold: row.low_stock_threshold,
      inventoryStatus: row.inventory_status,
      available: row.available,
      featured: row.featured,
      visible: row.visible,
      displayOrder: row.display_order,
      image: row.image_url,
      hasPrintedPack: row.has_printed_pack,
    }));

    // Enabled shipping zones WITHOUT actual_cost_piastres
    const { data: zonesRaw, error: zoneError } = await supabase
      .from("shipping_zones")
      .select("id, governorate_code, name_ar, name_en, enabled, fee_piastres, estimated_delivery_ar, estimated_delivery_en, free_shipping_threshold_piastres, notes")
      .eq("enabled", true)
      .order("governorate_code", { ascending: true });

    if (zoneError) throw zoneError;
    const shippingZones = (zonesRaw ?? []).map((z: any) => ({
      id: z.id,
      governorateCode: z.governorate_code,
      nameAr: z.name_ar,
      nameEn: z.name_en,
      enabled: z.enabled,
      feePiastres: z.fee_piastres,
      estimatedDeliveryAr: z.estimated_delivery_ar,
      estimatedDeliveryEn: z.estimated_delivery_en,
      freeShippingThresholdPiastres: z.free_shipping_threshold_piastres,
      notes: z.notes,
    }));

    const doc = versionRow?.document as any;
    const sections = Array.isArray(doc?.sections)
      ? doc.sections
          .filter((s: any) => s.enabled !== false && isWithinUtcWindow(s.startsAt, s.endsAt, nowMs))
          .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
      : null;

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      source: "database",
      version: versionRow?.version_number ?? 1,
      publishedAt: versionRow?.published_at ?? null,
      serverTime: nowIso,
      settings: doc?.settings ?? null,
      navbar: doc?.navbar ?? null,
      footer: doc?.footer ?? null,
      systemMessages: doc?.systemMessages ?? null,
      quiz: doc?.quiz ?? null,
      sections,
      activeBanners,
      products,
      shippingZones,
    });
  } catch (err) {
    console.error("storefront API error:", err);
    return res.status(500).json({ error: "Failed to load storefront data" });
  }
}
