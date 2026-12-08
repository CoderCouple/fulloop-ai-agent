/// <reference types="vite/client" />

interface AppRuntimeConfig {
  apiBaseUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  authMode?: "supabase" | "none";
  contactEmail?: string;
}

interface Window {
  __APP_CONFIG__?: AppRuntimeConfig;
}
