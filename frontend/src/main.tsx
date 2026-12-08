import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/globals.css";
import type { AppConfig } from "@/api/types";
import { App } from "@/app/App";
import { api } from "@/lib/api";
import { mergeServerConfig } from "@/lib/config";

async function bootstrap() {
  // Merge the backend's public config (authMode, Supabase URL/anon key) before first render.
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    mergeServerConfig(await api<AppConfig>("/config", { signal: ctrl.signal }));
    clearTimeout(t);
  } catch {
    /* backend unreachable: fall back to config.js; pages surface API errors themselves */
  }
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
