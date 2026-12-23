import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "../../lib/supabase/client";

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  configured: boolean;
  isAuthorizedAdmin: boolean;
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
  accessToken: null,
  signIn: async () => ({ error: "Supabase not configured" }),
  signOut: async () => {},
  sendPasswordReset: async () => ({ error: "Supabase not configured" }),
});

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  const verifyOwner = useCallback(async (nextSession: Session | null) => {
    if (!nextSession) {
      setIsAuthorizedAdmin(false);
      return;
    }
    const client = getSupabaseClient();
    if (!client) {
      setIsAuthorizedAdmin(false);
      return;
    }
    const { data, error } = await client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", nextSession.user.id)
      .maybeSingle();
    setIsAuthorizedAdmin(Boolean(!error && data));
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
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void verifyOwner(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, [verifyOwner]);

  const signIn = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: "لم يتم إعداد اتصال Supabase بعد. راجع ملف SUPABASE_SETUP.md." };
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };
    await verifyOwner(data.session);
    return { error: null };
  };

  const signOut = async () => {
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    setSession(null);
    setIsAuthorizedAdmin(false);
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
