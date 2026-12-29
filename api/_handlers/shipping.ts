import { applyCors, getServiceSupabase, type ApiRequest, type ApiResponse } from "../_lib/supabase";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(200).json({ zones: [] });

  try {
    const { data, error } = await supabase
      .from("shipping_zones")
      .select("id, governorate_code, name_ar, name_en, enabled, fee_piastres, estimated_delivery_ar, estimated_delivery_en, free_shipping_threshold_piastres, notes")
      .eq("enabled", true)
      .order("governorate_code", { ascending: true });
    if (error) throw error;

    const zones = (data ?? []).map((z: any) => ({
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

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json({ zones });
  } catch (err) {
    console.error("shipping API error:", err);
    return res.status(500).json({ error: "Failed to load shipping zones" });
  }
}
