import { applyCors, getBody, requireOwnerAuth, type ApiRequest, type ApiResponse } from "../../../_lib/supabase.js";

const ALLOWED_REASONS = new Set([
  "manual_adjustment",
  "restock",
  "damage",
  "returned_inspection",
  "audit_correction",
]);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res, true)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = await requireOwnerAuth(req, res);
  if (!auth) return;
  const { supabase, userId } = auth;

  try {
    const body = getBody(req);
    const variantId = typeof body.variantId === "string" ? body.variantId : "";
    const delta = Number(body.delta);
    const reason = typeof body.reason === "string" ? body.reason : "manual_adjustment";
    const note = typeof body.note === "string" ? body.note.slice(0, 400) : "";

    if (!variantId || !Number.isInteger(delta) || delta === 0 || !ALLOWED_REASONS.has(reason)) {
      return res.status(400).json({ error: "بيانات تعديل المخزون غير صالحة." });
    }

    const { data, error } = await supabase.rpc("adjust_inventory_atomic", {
      p_variant_id: variantId,
      p_delta: delta,
      p_reason: reason,
      p_note: note,
      p_actor: userId,
    });
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    return res.status(200).json(data);
  } catch (err) {
    console.error("inventory adjust error:", err);
    return res.status(500).json({ error: "تعذّر تحديث المخزون." });
  }
}
