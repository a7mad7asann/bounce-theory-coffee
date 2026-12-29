import { applyCors, getBody, requireOwnerAuth, type ApiRequest, type ApiResponse } from "../../../_lib/supabase.js";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
]);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res, true)) return;
  if (req.method !== "PATCH" && req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = await requireOwnerAuth(req, res);
  if (!auth) return;
  const { supabase, userId } = auth;

  try {
    const orderId = String(req.query.id || "");
    const body = getBody(req);
    const toStatus = typeof body.toStatus === "string" ? body.toStatus : "";
    const note = typeof body.note === "string" ? body.note.slice(0, 400) : "";
    const restockReturned = Boolean(body.restockReturned);

    if (!orderId || !ALLOWED_STATUSES.has(toStatus)) {
      return res.status(400).json({ error: "حالة الطلب غير صالحة." });
    }

    const { data, error } = await supabase.rpc("transition_order_status", {
      p_order_id: orderId,
      p_to_status: toStatus,
      p_note: note,
      p_actor: userId,
      p_restock_returned: restockReturned,
    });
    if (error) {
      return res.status(409).json({ error: error.message });
    }
    return res.status(200).json(data);
  } catch (err) {
    console.error("order status transition error:", err);
    return res.status(500).json({ error: "تعذّر تحديث حالة الطلب." });
  }
}
