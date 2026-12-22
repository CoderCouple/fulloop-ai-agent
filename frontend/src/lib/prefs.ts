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

const SAVE_RESUME_KEY = "saveResume";

/** Whether résumé uploads on the setup page also save it to the user's list (default on). */
export function loadSaveResume(): boolean {
  try {
    return localStorage.getItem(SAVE_RESUME_KEY) !== "0";
  } catch {
    return true;
  }
}

export function storeSaveResume(on: boolean): void {
  try {
    localStorage.setItem(SAVE_RESUME_KEY, on ? "1" : "0");
  } catch {
    /* storage unavailable */
  }
}
