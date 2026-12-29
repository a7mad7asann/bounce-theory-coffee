import { applyCors, getServiceSupabase, type ApiRequest, type ApiResponse } from "../_lib/supabase";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(200).json({ source: "default", products: [] });
  }

  try {
    const { data, error } = await supabase.from("public_catalog_view").select("*");
    if (error) throw error;

    const products = (data ?? []).map((row: any) => ({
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

    res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");
    return res.status(200).json({ source: "database", products });
  } catch (err) {
    console.error("products API error:", err);
    return res.status(500).json({ error: "Failed to load product catalog" });
  }
}
