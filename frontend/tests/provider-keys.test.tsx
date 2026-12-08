import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { ProviderInfo, ProviderKey } from "@/api/types";
import { ApiError } from "@/lib/api";
import { isKeyRequired, toastApiError } from "@/lib/provider-errors";
import { ProviderKeysCard } from "@/features/settings/ProviderKeysCard";
import { ConnectProviderNudge } from "@/features/settings/ConnectProviderNudge";
import SetupPage from "@/features/setup/SetupPage";
import { API, server } from "./msw";
import { renderWithProviders } from "./utils";

const SECRET = "sk-ant-api03-TOPSECRETVALUE-abcdWXYZ";

const none: ProviderInfo[] = [
  { name: "anthropic", label: "Anthropic Claude", configured: false, defaultModel: "claude-opus-5-5", toolCalling: true, source: null, keyHint: null, supportsUserKeys: true },
  { name: "openai", label: "OpenAI", configured: false, defaultModel: null, toolCalling: true, source: null, keyHint: null, supportsUserKeys: true },
];

describe("AI providers settings", () => {
  it("adds a key: sends it once, then only shows the masked hint", async () => {
    let providers = none;
    let keys: ProviderKey[] = [];
    let sent: Record<string, unknown> | null = null;
    server.use(
      http.get(`${API}/providers`, () => HttpResponse.json(providers)),
      http.get(`${API}/provider-keys`, () => HttpResponse.json(keys)),
      http.put(`${API}/provider-keys/anthropic`, async ({ request }) => {
        sent = (await request.json()) as Record<string, unknown>;
        const k: ProviderKey = { provider: "anthropic", label: "Anthropic Claude", keyHint: "sk-ant-…WXYZ", model: "claude-opus-5-5", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), lastVerifiedAt: new Date().toISOString() };
        keys = [k];
        providers = [{ ...none[0], configured: true, source: "user", keyHint: k.keyHint }, none[1]];
        return HttpResponse.json(k);
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<ProviderKeysCard />);

    const row = await screen.findByTestId("provider-row-anthropic");
    expect(within(row).getByText("Not set")).toBeInTheDocument();
    await user.click(within(row).getByRole("button", { name: /add key/i }));

    const input = await screen.findByLabelText("API key");
    expect(input).toHaveAttribute("type", "password");
    await user.type(input, SECRET);
    await user.click(screen.getByRole("button", { name: /verify & save/i }));

    await waitFor(() => expect(within(screen.getByTestId("provider-row-anthropic")).getByText("Your key")).toBeInTheDocument());
    expect(sent).toEqual({ apiKey: SECRET, model: "claude-opus-5-5" });
    expect(screen.getByText("sk-ant-…WXYZ")).toBeInTheDocument();
    expect(document.body.innerHTML).not.toContain(SECRET);
  });

  it("shows the server's validation error inline", async () => {
    server.use(
      http.get(`${API}/providers`, () => HttpResponse.json(none)),
      http.put(`${API}/provider-keys/anthropic`, () =>
        HttpResponse.json({ error: { code: "invalid_key", message: "Anthropic rejected this key. Check it and try again." } }, { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<ProviderKeysCard />);
    await user.click(within(await screen.findByTestId("provider-row-anthropic")).getByRole("button", { name: /add key/i }));
    await user.type(await screen.findByLabelText("API key"), "sk-ant-bogus-key-123456");
    await user.click(screen.getByRole("button", { name: /verify & save/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Anthropic rejected this key");
  });

  it("requires a model for OpenAI", async () => {
    server.use(http.get(`${API}/providers`, () => HttpResponse.json(none)));
    const user = userEvent.setup();
    renderWithProviders(<ProviderKeysCard />);
    await user.click(within(await screen.findByTestId("provider-row-openai")).getByRole("button", { name: /add key/i }));
    await user.type(await screen.findByLabelText("API key"), "sk-proj-somekey-1234567");
    expect(screen.getByRole("button", { name: /verify & save/i })).toBeDisabled();
    await user.type(screen.getByLabelText("Model"), "my-model");
    expect(screen.getByRole("button", { name: /verify & save/i })).toBeEnabled();
  });
});

describe("provider gating", () => {
  it("setup review step asks for a key when no provider is usable", async () => {
    server.use(http.get(`${API}/providers`, () => HttpResponse.json(none)));
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=coding&step=2" });
    expect(await screen.findByText(/connect an ai provider to start/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /add api key/i })[0]).toHaveAttribute("href", "/app/settings#ai-providers");
  });

  it("home nudge appears only when nothing is usable", async () => {
    server.use(http.get(`${API}/providers`, () => HttpResponse.json(none)));
    renderWithProviders(<ConnectProviderNudge />);
    expect(await screen.findByText(/connect an ai provider to start interviewing/i)).toBeInTheDocument();
  });

  it("toastApiError offers a shortcut to settings for provider_key_required", () => {
    const err = new ApiError(400, "provider_key_required", "Add your Anthropic Claude API key in Settings → AI providers.");
    expect(isKeyRequired(err)).toBe(true);
    expect(isKeyRequired(new ApiError(400, "other", "x"))).toBe(false);
    const navigate = vi.fn();
    toastApiError(err, "fallback", navigate); // must not throw
    toastApiError(new Error("boom"), "fallback", navigate);
    expect(navigate).not.toHaveBeenCalled();
  });
});
