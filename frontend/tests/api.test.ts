import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { api, ApiError, configureAuth } from "@/lib/api";
import { API, server } from "./msw";

describe("api()", () => {
  it("returns JSON and sends the bearer token", async () => {
    configureAuth(async () => "tok123", () => {});
    let auth: string | null = null;
    server.use(
      http.get(`${API}/auth/me`, ({ request }) => {
        auth = request.headers.get("authorization");
        return HttpResponse.json({ authMode: "supabase", userId: "u1", email: "a@b.c" });
      }),
    );
    await expect(api("/auth/me")).resolves.toMatchObject({ userId: "u1" });
    expect(auth).toBe("Bearer tok123");
    configureAuth(async () => null, () => {});
  });

  it("maps the backend error shape", async () => {
    server.use(http.get(`${API}/sessions/x`, () => HttpResponse.json({ error: { code: "not_found", message: "Session not found" } }, { status: 404 })));
    const err = await api("/sessions/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 404, code: "not_found", message: "Session not found" });
  });

  it("maps FastAPI 422 validation details", async () => {
    server.use(
      http.post(`${API}/sessions`, () =>
        HttpResponse.json({ detail: [{ loc: ["body", "timeLimitMin"], msg: "Input should be less than or equal to 180" }] }, { status: 422 }),
      ),
    );
    const err = await api("/sessions", { method: "POST", json: {} }).catch((e) => e);
    expect(err).toMatchObject({ status: 422, code: "validation_error", message: "timeLimitMin: Input should be less than or equal to 180" });
  });

  it("falls back to a friendly message for non-JSON errors", async () => {
    server.use(http.get(`${API}/providers`, () => new HttpResponse("<html>bad gateway</html>", { status: 503 })));
    const err = await api("/providers").catch((e) => e);
    expect(err).toMatchObject({ status: 503, message: "The service is temporarily unavailable." });
  });

  it("calls the unauthorized handler on 401", async () => {
    const onUnauthorized = vi.fn();
    configureAuth(async () => "expired", onUnauthorized);
    server.use(http.get(`${API}/sessions`, () => HttpResponse.json({ error: { code: "unauthorized", message: "Token expired" } }, { status: 401 })));
    await expect(api("/sessions")).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
    configureAuth(async () => null, () => {});
  });

  it("returns undefined for 204", async () => {
    server.use(http.put(`${API}/sessions/s1/code`, () => new HttpResponse(null, { status: 204 })));
    await expect(api("/sessions/s1/code", { method: "PUT", json: { language: "python", code: "" } })).resolves.toBeUndefined();
  });
});
