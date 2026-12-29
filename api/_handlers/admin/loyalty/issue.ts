import crypto from "node:crypto";
import { applyCors, getBody, hashLoyaltyToken, requireOwnerAuth, type ApiRequest, type ApiResponse } from "../../../_lib/supabase.js";

// Unambiguous uppercase alphanumeric alphabet (excludes 0/O/1/I)
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateLoyaltyCardCode(): string {
  const bytes = crypto.randomBytes(12);
  let raw = "";
  for (let i = 0; i < 12; i++) {
    raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `SKN-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res, true)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = await requireOwnerAuth(req, res);
  if (!auth) return;
  const { supabase, userId } = auth;

  try {
    const body = getBody(req);
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 240) : "";
    const rawInitial = Number(body.initialPoints ?? 0);
    if (!Number.isInteger(rawInitial) || rawInitial < 0 || rawInitial > 10000) {
      return res.status(400).json({ error: "الرصيد الافتتاحي يجب أن يكون رقمًا صحيحًا بين 0 و 10000 نقطة." });
    }

    const { data: settingsRow } = await supabase.from("site_settings").select("settings").eq("id", 1).maybeSingle();
    const expiryDaysRaw = Number((settingsRow?.settings as Record<string, unknown> | undefined)?.loyaltyExpiryDays ?? 0);
    const expiresAt =
      Number.isFinite(expiryDaysRaw) && expiryDaysRaw > 0
        ? new Date(Date.now() + expiryDaysRaw * 24 * 60 * 60 * 1000).toISOString()
        : null;

    let cardCode = "";
    let walletHash = "";
    let cardHint = "";
    let createdWallet: { id: string; balance_points: number; expires_at: string | null } | null = null;

    // Retry up to 3 times on the astronomically unlikely hash collision
    for (let attempt = 0; attempt < 3; attempt++) {
      cardCode = generateLoyaltyCardCode();
      walletHash = hashLoyaltyToken(cardCode);
      cardHint = cardCode.slice(-4);

      const { data, error } = await supabase
        .from("loyalty_wallets")
        .insert({
          wallet_token_hash: walletHash,
          card_hint: cardHint,
          balance_points: rawInitial,
          lifetime_earned_points: rawInitial,
          lifetime_redeemed_points: 0,
          expires_at: expiresAt,
          active: true,
        })
        .select("id, balance_points, expires_at")
        .single();

      if (!error && data) {
        createdWallet = data;
        break;
      }
      if (error && (error as { code?: string }).code !== "23505") {
        throw error;
      }
    }

    if (!createdWallet) {
      return res.status(500).json({ error: "تعذّر توليد كود كارت فريد. حاول مرة أخرى." });
    }

    if (rawInitial > 0) {
      const eventKey = `issue:${createdWallet.id}`;
      const { error: txErr } = await supabase.from("loyalty_transactions").insert({
        wallet_id: createdWallet.id,
        order_id: null,
        delta_points: rawInitial,
        balance_after: rawInitial,
        reason: "manual_adjustment",
        event_key: eventKey,
        note: note || "رصيد افتتاحي عند إصدار الكارت",
      });
      if (txErr) throw txErr;
    }

    await supabase.from("admin_audit_logs").insert({
      actor_id: userId,
      action: "issue_loyalty_card",
      entity_type: "loyalty_wallets",
      entity_id: createdWallet.id,
      details: { card_hint: cardHint, initial_points: rawInitial, note },
    });

    // Return plaintext code ONCE — database stores ONLY HMAC hash + last 4 chars
    return res.status(201).json({
      ok: true,
      walletId: createdWallet.id,
      cardCode,
      cardHint,
      balancePoints: createdWallet.balance_points,
      expiresAt: createdWallet.expires_at,
    });
  } catch (err) {
    console.error("admin loyalty issue API error:", err);
    return res.status(500).json({ error: "فشل إصدار كارت الولاء الجديد." });
  }
}
