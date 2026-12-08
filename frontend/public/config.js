// Runtime configuration. Overwritten at container start / deploy time (see docker-entrypoint.sh).
// apiBaseUrl: "" = same origin (/api reverse proxy). authMode: "supabase" (default) | "none" (dev/test only).
// Empty supabaseUrl/supabaseAnonKey are filled from the backend's GET /api/v1/config.
// The Supabase anon key is a public client key by design.
window.__APP_CONFIG__ = {
  apiBaseUrl: "",
  supabaseUrl: "",
  supabaseAnonKey: "",
  authMode: "supabase",
  contactEmail: "",
};
