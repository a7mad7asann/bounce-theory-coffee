import { applyCors, getBody, getServiceSupabase, hashLoyaltyToken, type ApiRequest, type ApiResponse } from "../../_lib/supabase.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(503).json({ error: "Database not configured" });

  try {
    const body = getBody(req);
    const cardCode = typeof body.cardCode === "string" ? body.cardCode.trim() : "";
    if (cardCode.length < 6 || cardCode.length > 80) {
      return res.status(400).json({ valid: false, error: "كود الكارت غير صحيح." });
    }

    const hash = hashLoyaltyToken(cardCode);
    const { data: wallet } = await supabase
      .from("loyalty_wallets")
      .select("balance_points, lifetime_earned_points, active, expires_at")
      .eq("wallet_token_hash", hash)
      .maybeSingle();

    if (!wallet || !wallet.active || (wallet.expires_at && new Date(wallet.expires_at).getTime() <= Date.now())) {
      return res.status(200).json({ valid: false, balancePoints: 0, lifetimeEarned: 0, valuePiastres: 0 });
    }

    const { data: settingsRow } = await supabase.from("site_settings").select("settings").eq("id", 1).maybeSingle();
    const pointValue = Number((settingsRow?.settings as any)?.loyaltyPointValuePiastres ?? 50);

    return res.status(200).json({
      valid: true,
      balancePoints: wallet.balance_points,
      lifetimeEarned: wallet.lifetime_earned_points,
      valuePiastres: wallet.balance_points * pointValue,
    });
  } catch (err) {
    console.error("loyalty lookup error:", err);
    return res.status(500).json({ error: "Failed to lookup loyalty card" });
  }
}
