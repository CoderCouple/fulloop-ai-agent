// Per-browser conveniences only (never required for correctness).
export interface Prefs {
  provider: string | null;
  model: string | null;
}

const KEY = "prefs";

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { provider: null, model: null, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return { provider: null, model: null };
}

export function savePrefs(p: Prefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}
