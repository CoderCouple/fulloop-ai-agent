// Runtime configuration from /config.js (written at container start / deploy time).
// Nothing environment-specific is compiled into the bundle.
import type { AppConfig, AuthMode } from "@/api/types";

export interface RuntimeConfig {
  apiBaseUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  authMode: AuthMode;
  contactEmail: string;
}

function read(): RuntimeConfig {
  const raw: AppRuntimeConfig = (typeof window !== "undefined" && window.__APP_CONFIG__) || {};
  return {
    apiBaseUrl: (raw.apiBaseUrl ?? "").replace(/\/$/, ""),
    supabaseUrl: raw.supabaseUrl ?? "",
    supabaseAnonKey: raw.supabaseAnonKey ?? "",
    authMode: raw.authMode === "none" ? "none" : "supabase",
    contactEmail: raw.contactEmail ?? "",
  };
}

export const runtimeConfig: RuntimeConfig = read();

export const apiUrl = (path: string) => `${runtimeConfig.apiBaseUrl}/api/v1${path}`;

/**
 * Merge the backend's public GET /config (no auth needed). The backend is authoritative for
 * authMode; config.js values win for Supabase URL/key when set.
 */
export function mergeServerConfig(server: AppConfig): void {
  runtimeConfig.authMode = server.authMode;
  if (!runtimeConfig.supabaseUrl && server.supabaseUrl) runtimeConfig.supabaseUrl = server.supabaseUrl;
  if (!runtimeConfig.supabaseAnonKey && server.supabaseAnonKey) runtimeConfig.supabaseAnonKey = server.supabaseAnonKey;
}
