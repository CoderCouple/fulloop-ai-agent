import { toast } from "sonner";
import { ApiError } from "@/lib/api";

/** Where users add their own provider API keys. */
export const KEY_SETTINGS_PATH = "/app/settings#ai-providers";

export const isKeyRequired = (e: unknown): e is ApiError => e instanceof ApiError && e.code === "provider_key_required";

/** Error toast that offers a shortcut to Settings when the problem is a missing provider key. */
export function toastApiError(e: unknown, fallback: string, navigate: (to: string) => void): void {
  const message = e instanceof Error && e.message ? e.message : fallback;
  if (isKeyRequired(e)) {
    toast.error(message, { action: { label: "Add API key", onClick: () => navigate(KEY_SETTINGS_PATH) } });
    return;
  }
  toast.error(message);
}
