import { applyCors, getBody, requireOwnerAuth, type ApiRequest, type ApiResponse } from "../../_lib/supabase.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res, true)) return;
  const auth = await requireOwnerAuth(req, res);
  if (!auth) return;
  const { supabase, userId } = auth;

  try {
    if (req.method === "GET") {
      const { data: versions, error } = await supabase
        .from("site_versions")
        .select("id, version_number, revision, status, label, document, scheduled_publish_at, published_at, updated_at, created_at")
        .order("version_number", { ascending: false })
        .limit(30);
      if (error) throw error;

      const draft = (versions ?? []).find((v: any) => v.status === "draft") ?? null;
      const published = (versions ?? []).find((v: any) => v.status === "published") ?? null;
      return res.status(200).json({ draft, published, versions: versions ?? [] });
    }

    if (req.method === "PUT") {
      const body = getBody(req);
      const document = body.document as Record<string, unknown> | undefined;
      const expectedRevision = typeof body.expectedRevision === "number" ? body.expectedRevision : null;
      const label = typeof body.label === "string" ? body.label.slice(0, 120) : "مسودة";
      const scheduledPublishAt = typeof body.scheduledPublishAt === "string" && body.scheduledPublishAt ? body.scheduledPublishAt : null;

      if (!document || typeof document !== "object") {
        return res.status(400).json({ error: "Missing document payload" });
      }

      const { data: existingDraft } = await supabase
        .from("site_versions")
        .select("id, version_number, revision")
        .eq("status", "draft")
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingDraft) {
        if (expectedRevision !== null && existingDraft.revision !== expectedRevision) {
          return res.status(409).json({
            error: "توجد نسخة مسودة أحدث تم حفظها مسبقًا. أعد تحميل الصفحة قبل الحفظ.",
            currentRevision: existingDraft.revision,
          });
        }
        const nextRevision = (existingDraft.revision ?? 0) + 1;
        const { data: updated, error } = await supabase
          .from("site_versions")
          .update({
            document: { ...document, revision: nextRevision, status: "draft" },
            revision: nextRevision,
            label,
            scheduled_publish_at: scheduledPublishAt,
          })
          .eq("id", existingDraft.id)
          .select("id, version_number, revision, status, label, scheduled_publish_at, updated_at")
          .single();
        if (error) throw error;
        return res.status(200).json({ draft: updated });
      }

      const { data: latest } = await supabase
        .from("site_versions")
        .select("version_number")
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();
      const nextVersion = ((latest?.version_number as number) ?? 0) + 1;

      const { data: inserted, error } = await supabase
        .from("site_versions")
        .insert({
          version_number: nextVersion,
          revision: 1,
          status: "draft",
          label,
          document: { ...document, version: nextVersion, revision: 1, status: "draft" },
          scheduled_publish_at: scheduledPublishAt,
          created_by: userId,
        })
        .select("id, version_number, revision, status, label, scheduled_publish_at, updated_at")
        .single();
      if (error) throw error;
      return res.status(201).json({ draft: inserted });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("admin content API error:", err);
    return res.status(500).json({ error: "Failed to process content request" });
  }
}
