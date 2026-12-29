import crypto from "node:crypto";
import { getServiceSupabase, type ApiRequest, type ApiResponse } from "../_lib/supabase.js";
import { validateDocumentBeforePublish } from "../_lib/publishValidation.js";

function verifyCronSecret(authHeader: string, expectedSecret: string): boolean {
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !expectedSecret) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const cronSecret = (process.env.CRON_SECRET || "").trim();
  if (!cronSecret) {
    return res.status(503).json({ error: "CRON_SECRET is not configured on the server." });
  }

  if (!verifyCronSecret(String(req.headers.authorization || ""), cronSecret)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(503).json({ error: "Supabase service credentials are not configured." });
  }

  try {
    const nowIso = new Date().toISOString();
    const { data: dueDraft, error: queryErr } = await supabase
      .from("site_versions")
      .select("id, version_number, document, scheduled_publish_at")
      .eq("status", "draft")
      .not("scheduled_publish_at", "is", null)
      .lte("scheduled_publish_at", nowIso)
      .order("scheduled_publish_at", { ascending: true })
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (queryErr) throw queryErr;
    if (!dueDraft) {
      return res.status(200).json({ ok: true, published: false, reason: "no_scheduled_draft_due" });
    }

    const validationErrors = validateDocumentBeforePublish(dueDraft.document);
    if (validationErrors.length > 0) {
      await supabase.from("admin_audit_logs").insert({
        actor_id: null,
        action: "scheduled_publish_blocked",
        entity_type: "site_versions",
        entity_id: dueDraft.id,
        details: { version_number: dueDraft.version_number, errors: validationErrors },
      });
      return res.status(400).json({
        ok: false,
        published: false,
        versionId: dueDraft.id,
        error: validationErrors[0],
        errors: validationErrors,
      });
    }

    const { data: pubResult, error: pubErr } = await supabase.rpc("publish_site_version", {
      p_version_id: dueDraft.id,
      p_actor: null,
    });
    if (pubErr) throw pubErr;

    await supabase.from("admin_audit_logs").insert({
      actor_id: null,
      action: "scheduled_publish_executed",
      entity_type: "site_versions",
      entity_id: dueDraft.id,
      details: { version_number: dueDraft.version_number, scheduled_publish_at: dueDraft.scheduled_publish_at },
    });

    return res.status(200).json({
      ok: true,
      published: true,
      ...(pubResult as Record<string, unknown>),
    });
  } catch (err) {
    console.error("cron publish-scheduled error:", err);
    return res.status(500).json({ error: "Failed to run scheduled publish job." });
  }
}
