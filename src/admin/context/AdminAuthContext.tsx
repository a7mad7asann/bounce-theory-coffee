import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "../../lib/supabase/client";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // Auto-lock after 15 minutes of inactivity

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  configured: boolean;
  isAuthorizedAdmin: boolean;
  idleLocked: boolean;
  recovering: boolean;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  accessToken: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  loading: false,
  configured: false,
  isAuthorizedAdmin: false,
  idleLocked: false,
  recovering: false,
  updatePassword: async () => ({ error: "Supabase not configured" }),
  accessToken: null,
  signIn: async () => ({ error: "Supabase not configured" }),
  signOut: async () => {},
  sendPasswordReset: async () => ({ error: "Supabase not configured" }),
});

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [verifiedUser, setVerifiedUser] = useState<string | null>(null);
  const isAuthorizedAdmin = !!session && session.user.id === verifiedUser;
  const [idleLocked, setIdleLocked] = useState(false);
  const [recovering, setRecovering] = useState(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"
  );
  const verification = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  const verifyOwner = useCallback(async (nextSession: Session | null) => {
    const attempt = ++verification.current;
    if (!nextSession) {
      setVerifiedUser(null);
      return;
    }
    const client = getSupabaseClient();
    if (!client) {
      setVerifiedUser(null);
      return;
    }
    const { data, error } = await client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", nextSession.user.id)
      .maybeSingle();
    if (attempt === verification.current) setVerifiedUser(!error && data ? nextSession.user.id : null);
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    setRecovering(false);
    setSession(null);
    setVerifiedUser(null);
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }
    client.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await verifyOwner(data.session);
      setLoading(false);
    });
    const { data: listener } = client.auth.onAuthStateChange((event, nextSession) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      if (event === "SIGNED_OUT") setRecovering(false);
      setSession(nextSession);
      void verifyOwner(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, [verifyOwner]);

  // Auto-lock the dashboard after IDLE_TIMEOUT_MS of no user activity
  useEffect(() => {
    if (!session || !isAuthorizedAdmin) {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    const resetIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        setIdleLocked(true);
        void signOut();
      }, IDLE_TIMEOUT_MS);
    };

    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [session, isAuthorizedAdmin, signOut]);

  const signIn = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: "لم يتم إعداد اتصال Supabase بعد. راجع ملف SUPABASE_SETUP.md." };
    setIdleLocked(false);
    setRecovering(false);
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };
    await verifyOwner(data.session);
    return { error: null };
  };

  const updatePassword = async (password: string) => {
    const client = getSupabaseClient();
    if (!client || !recovering || !session || !isAuthorizedAdmin) {
      return { error: "افتح رابط استعادة صالح لحساب المالك." };
    }
    const { error } = await client.auth.updateUser({ password });
    if (!error) setRecovering(false);
    return { error: error?.message ?? null };
  };

  const sendPasswordReset = async (email: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: "لم يتم إعداد اتصال Supabase بعد." };
    const redirectTo = `${window.location.origin}/admin/login`;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    return { error: error ? error.message : null };
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        configured: isSupabaseConfigured,
        isAuthorizedAdmin,
        idleLocked,
        recovering,
        updatePassword,
        accessToken: session?.access_token ?? null,
        signIn,
        signOut,
        sendPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AuthContext);
}
