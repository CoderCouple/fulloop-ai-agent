import { ENV_MODES } from "@src/Shared/const";

export const API_BASE_URL = "https://judge0-ce.p.rapidapi.com";
export const RAPIDAPI_KEY = import.meta.env.VITE_JUDGE0_KEY;
export const RAPIDAPI_HOST = "judge0-ce.p.rapidapi.com";
export const CONTENT_TYPE = "application/json";
const MODE = import.meta.env.VITE_MODE || "";
const isDevMode = MODE === ENV_MODES.DEV;
export const BACKEND_URL = isDevMode ? "https://api.fulloop.ai/v1" : "https://api.preptor.ai/v1";