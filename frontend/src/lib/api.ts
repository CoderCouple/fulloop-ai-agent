import type { ApiErrorBody } from "@/api/types";
import { apiUrl } from "./config";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type TokenGetter = () => Promise<string | null>;
type UnauthorizedHandler = () => void;

let getToken: TokenGetter = async () => null;
let onUnauthorized: UnauthorizedHandler = () => {};

/** Wired by AuthProvider. */
export function configureAuth(tokenGetter: TokenGetter, unauthorized: UnauthorizedHandler): void {
  getToken = tokenGetter;
  onUnauthorized = unauthorized;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const FALLBACK: Record<number, string> = {
  400: "The request was invalid.",
  401: "Your session has expired. Please sign in again.",
  404: "Not found.",
  409: "Another action is already in progress for this interview.",
  413: "The file is too large.",
  422: "Some fields are invalid.",
  429: "Too many requests. Please wait a moment.",
  503: "The service is temporarily unavailable.",
};

/** Turn a non-2xx response into an ApiError (handles the backend error shape and FastAPI's 422). */
export async function toApiError(res: Response): Promise<ApiError> {
  let code = `http_${res.status}`;
  let message = FALLBACK[res.status] ?? `Request failed (${res.status}).`;
  try {
    const body = (await res.json()) as Partial<ApiErrorBody> & { detail?: unknown };
    if (body?.error?.message) {
      code = body.error.code ?? code;
      message = body.error.message;
    } else if (typeof body?.detail === "string") {
      message = body.detail;
    } else if (Array.isArray(body?.detail) && body.detail.length) {
      const first = body.detail[0] as { msg?: string; loc?: unknown[] };
      message = first.msg ? `${(first.loc ?? []).slice(1).join(".")}: ${first.msg}` : message;
      code = "validation_error";
    }
  } catch {
    /* non-JSON body: keep fallback */
  }
  if (res.status === 401) onUnauthorized();
  return new ApiError(res.status, code, message);
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(apiUrl(path), {
    ...rest,
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...(await authHeaders()),
      ...(headers as Record<string, string> | undefined),
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("content-type") ?? "";
  return (type.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}
