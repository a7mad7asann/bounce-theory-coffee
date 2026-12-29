import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface ApiRequest {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(data: unknown): void;
  end(data?: string): void;
}

let cachedAdmin: SupabaseClient | null = null;

export function getServiceSupabase(): SupabaseClient | null {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) return null;
  if (!cachedAdmin) {
    cachedAdmin = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedAdmin;
}

export function applyCors(req: ApiRequest, res: ApiResponse, isAdmin = false): boolean {
  const origin = String(req.headers.origin || "");
  const allowedRaw = process.env.ALLOWED_ORIGINS || process.env.VITE_SITE_URL || "";
  const allowed = allowedRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (origin && allowed.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (isAdmin) {
    res.setHeader("Cache-Control", "no-store, max-age=0");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export function getBody(req: ApiRequest): Record<string, unknown> {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return req.body as Record<string, unknown>;
}

export function hashLoyaltyToken(rawCode: string): string {
  const pepper = process.env.LOYALTY_TOKEN_PEPPER || "sokoon-loyalty-default-pepper-change-in-prod";
  return crypto.createHmac("sha256", pepper).update(rawCode.trim().toUpperCase()).digest("hex");
}

export function getClientIp(req: ApiRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) return fwd.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

export async function checkOrderRateLimit(supabase: SupabaseClient, ip: string): Promise<boolean> {
  const maxHits = Number(process.env.ORDER_RATE_LIMIT_MAX || 10);
  const windowSec = Number(process.env.ORDER_RATE_LIMIT_WINDOW_SECONDS || 600);
  const bucketKey = `order:${crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
  const now = new Date();
  const windowCutoff = new Date(now.getTime() - windowSec * 1000).toISOString();

  const { data } = await supabase
    .from("order_rate_limits")
    .select("hit_count, window_started_at")
    .eq("bucket_key", bucketKey)
    .maybeSingle();

  if (!data || data.window_started_at < windowCutoff) {
    await supabase.from("order_rate_limits").upsert({
      bucket_key: bucketKey,
      hit_count: 1,
      window_started_at: now.toISOString(),
    });
    return true;
  }

  if (data.hit_count >= maxHits) return false;

  await supabase
    .from("order_rate_limits")
    .update({ hit_count: data.hit_count + 1 })
    .eq("bucket_key", bucketKey);
  return true;
}

export async function requireOwnerAuth(
  req: ApiRequest,
  res: ApiResponse
): Promise<{ supabase: SupabaseClient; userId: string; email: string } | null> {
  const supabase = getServiceSupabase();
  if (!supabase) {
    res.status(503).json({ error: "Supabase service credentials are not configured on the server." });
    return null;
  }

  const authHeader = String(req.headers.authorization || "");
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    res.status(401).json({ error: "Unauthorized: missing access token" });
    return null;
  }

  // Explicit narrow type so Vercel's @vercel/node TypeScript compiler resolves getUser cleanly across supabase-js versions
  const authApi = supabase.auth as unknown as {
    getUser: (jwt?: string) => Promise<{
      data: { user: { id: string; email?: string | null } | null };
      error: unknown;
    }>;
  };
  const { data: userData, error: userErr } = await authApi.getUser(token);
  if (userErr || !userData?.user) {
    res.status(401).json({ error: "Unauthorized: invalid or expired session" });
    return null;
  }

  const email = (userData.user.email || "").toLowerCase();
  const ownerEmailEnv = (process.env.ADMIN_OWNER_EMAIL || "").trim().toLowerCase();
  if (ownerEmailEnv && email !== ownerEmailEnv) {
    res.status(403).json({ error: "Forbidden: not the configured store owner" });
    return null;
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (!adminRow) {
    res.status(403).json({ error: "Forbidden: account is not authorized in admin_users" });
    return null;
  }

  return { supabase, userId: userData.user.id, email };
}

export function isWithinUtcWindow(startsAt?: string | null, endsAt?: string | null, nowMs = Date.now()): boolean {
  if (startsAt) {
    const s = new Date(startsAt).getTime();
    if (Number.isFinite(s) && nowMs < s) return false;
  }
  if (endsAt) {
    const e = new Date(endsAt).getTime();
    if (Number.isFinite(e) && nowMs > e) return false;
  }
  return true;
}
