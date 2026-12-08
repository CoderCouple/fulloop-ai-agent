import type { SupabaseClient } from "@supabase/supabase-js";
import { runtimeConfig } from "./config";

let clientPromise: Promise<SupabaseClient | null> | null = null;

/** Whether Supabase auth is enabled and configured (sync, no import). */
export function supabaseConfigured(): boolean {
  return runtimeConfig.authMode === "supabase" && !!runtimeConfig.supabaseUrl && !!runtimeConfig.supabaseAnonKey;
}

/**
 * Lazily imported (keeps supabase-js out of the initial bundle) and created once runtime config is final.
 * Resolves to null when auth is disabled (authMode "none") or not configured.
 */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured()) return Promise.resolve(null);
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(runtimeConfig.supabaseUrl, runtimeConfig.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
    }),
  );
  return clientPromise;
}
