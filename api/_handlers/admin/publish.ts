import { applyCors, getBody, requireOwnerAuth, type ApiRequest, type ApiResponse } from "../../_lib/supabase.js";
import { validateDocumentBeforePublish } from "../../_lib/publishValidation.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res, true)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = await requireOwnerAuth(req, res);
  if (!auth) return;
  const { supabase, userId } = auth;

  try {
    const body = getBody(req);
    const versionId = typeof body.versionId === "string" ? body.versionId : null;
    const action = body.action === "restore" ? "restore" : "publish";

    let targetId = versionId;
    let doc: any = null;

    if (targetId) {
      const { data: row } = await supabase
        .from("site_versions")
        .select("id, document")
        .eq("id", targetId)
        .maybeSingle();
      if (!row) return res.status(404).json({ error: "Version not found" });
      doc = row.document;
    } else {
      const { data: draft } = await supabase
        .from("site_versions")
        .select("id, document")
        .eq("status", "draft")
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!draft) return res.status(404).json({ error: "لا توجد مسودة حالية للنشر." });
      targetId = draft.id;
      doc = draft.document;
    }

    if (action === "publish") {
      const validationErrors = validateDocumentBeforePublish(doc);
      if (validationErrors.length) {
        return res.status(400).json({ error: validationErrors[0], errors: validationErrors });
      }
    }

    const { data, error } = await supabase.rpc("publish_site_version", {
      p_version_id: targetId,
      p_actor: userId,
    });
    if (error) throw error;

    return res.status(200).json({ ...(data as Record<string, unknown>), action });
  } catch (err) {
    console.error("admin publish API error:", err);
    return res.status(500).json({ error: "فشل نشر النسخة. تظل النسخة الحالية على الموقع دون تغيير." });
  }
}
