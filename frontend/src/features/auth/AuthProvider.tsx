import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { configureAuth } from "@/lib/api";
import { runtimeConfig } from "@/lib/config";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export interface AuthUser {
  id: string;
  email: string | null;
}

interface AuthState {
  mode: "supabase" | "none";
  loading: boolean;
  user: AuthUser | null;
  session: Session | null;
  /** True when Supabase auth is required but not configured (missing URL/anon key). */
  misconfigured: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const LOCAL_USER: AuthUser = { id: "local-dev", email: null };

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode = runtimeConfig.authMode;
  const configured = supabaseConfigured();
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(mode === "supabase" && configured);

  useEffect(() => {
    if (!configured) {
      configureAuth(async () => null, () => {});
      return;
    }
    let unsub: (() => void) | undefined;
    let cancelled = false;
    // Until the client loads, API calls wait for it so they carry the token.
    configureAuth(
      async () => {
        const sb = await getSupabase();
        return (await sb?.auth.getSession())?.data.session?.access_token ?? null;
      },
      () => {
        void getSupabase().then(async (sb) => {
          await sb?.auth.signOut();
          if (!window.location.pathname.startsWith("/login")) {
            const next = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.assign(`/login?next=${next}`);
          }
        });
      },
    );
    void getSupabase().then(async (sb) => {
      if (!sb || cancelled) return;
      setClient(sb);
      const { data } = await sb.auth.getSession();
      if (cancelled) return;
      setSession(data.session);
      setLoading(false);
      const sub = sb.auth.onAuthStateChange((_event, s) => setSession(s));
      unsub = () => sub.data.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [configured]);

  const value = useMemo<AuthState>(
    () => ({
      mode,
      loading,
      session,
      misconfigured: mode === "supabase" && !configured,
      user: mode === "none" ? LOCAL_USER : session ? { id: session.user.id, email: session.user.email ?? null } : null,
      signOut: async () => {
        await client?.auth.signOut();
      },
    }),
    [mode, loading, session, configured, client],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
