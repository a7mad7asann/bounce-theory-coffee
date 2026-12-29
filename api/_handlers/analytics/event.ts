import { applyCors, getBody, getServiceSupabase, type ApiRequest, type ApiResponse } from "../../_lib/supabase.js";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "campaign_click",
  "add_to_cart",
  "quiz_complete",
  "whatsapp_click",
  "banner_click",
]);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(202).json({ ok: true, skipped: true });

  try {
    const body = getBody(req);
    const eventName = typeof body.eventName === "string" ? body.eventName : "";
    if (!ALLOWED_EVENTS.has(eventName)) return res.status(400).json({ error: "Invalid event" });

    const utm = (body.utm ?? {}) as Record<string, string | null | undefined>;
    const payload = typeof body.payload === "object" && body.payload !== null ? body.payload : {};

    // Never store loyalty tokens or personal details in analytics
    const safePayload = { ...(payload as Record<string, unknown>) };
    delete safePayload.loyaltyCardCode;
    delete safePayload.cardCode;
    delete safePayload.phone;
    delete safePayload.email;

    await supabase.from("analytics_events").insert({
      event_name: eventName,
      utm_source: utm.utm_source ? String(utm.utm_source).slice(0, 120) : null,
      utm_medium: utm.utm_medium ? String(utm.utm_medium).slice(0, 120) : null,
      utm_campaign: utm.utm_campaign ? String(utm.utm_campaign).slice(0, 160) : null,
      utm_content: utm.utm_content ? String(utm.utm_content).slice(0, 160) : null,
      payload: safePayload,
    });

    return res.status(202).json({ ok: true });
  } catch (err) {
    console.error("analytics event error:", err);
    return res.status(202).json({ ok: false });
  }
}
