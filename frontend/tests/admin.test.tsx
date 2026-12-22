import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { AdminCosts, MeResponse } from "@/api/types";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminPage from "@/features/admin/AdminPage";
import { API, server } from "./msw";
import { renderWithProviders } from "./utils";

const me = (isAdmin: boolean): MeResponse => ({ authMode: "none", userId: "local-dev", email: null, isAdmin });

function costs(days: number, sessions = 4): AdminCosts {
  const daily = Array.from({ length: days }, (_, i) => ({
    date: new Date(Date.UTC(2026, 11, 22 - days + 1 + i)).toISOString().slice(0, 10),
    costUsd: i === days - 1 ? 1.5 : 0,
    sessions: i === days - 1 ? sessions : 0,
  }));
  return {
    days,
    since: `${daily[0].date}T00:00:00Z`,
    totals: { costUsd: 1.5, inputTokens: 120_000, outputTokens: 30_000, sessions, activeUsers: 2 },
    daily,
    byModel: [{ provider: "anthropic", model: "claude-opus-5-5", costUsd: 1.5, inputTokens: 120_000, outputTokens: 30_000, sessions, calls: 22 }],
    byAgent: [
      { agent: "interviewer", costUsd: 1.1, inputTokens: 100_000, outputTokens: 20_000, calls: 18, errors: 1 },
      { agent: "resume_analyst", costUsd: 0.4, inputTokens: 20_000, outputTokens: 10_000, calls: 4, errors: 0 },
    ],
    topUsers: [
      { userId: "user-aaa", email: null, costUsd: 1.2, inputTokens: 90_000, outputTokens: 20_000, sessions: 3, lastActiveAt: new Date().toISOString() },
      { userId: "local-dev", email: "boss@example.com", costUsd: 0.3, inputTokens: 30_000, outputTokens: 10_000, sessions: 1, lastActiveAt: new Date().toISOString() },
    ],
  };
}

describe("admin cost dashboard", () => {
  it("renders KPIs, breakdowns and top users, and refetches for another range", async () => {
    const asked: string[] = [];
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json(me(true))),
      http.get(`${API}/admin/costs`, ({ request }) => {
        const days = new URL(request.url).searchParams.get("days") ?? "";
        asked.push(days);
        return HttpResponse.json(costs(Number(days), days === "7" ? 2 : 4));
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<AdminPage />);

    expect(await screen.findByText("Total spend")).toBeInTheDocument();
    expect(screen.getByText("$1.50", { selector: "[data-slot=card-title]" })).toBeInTheDocument();
    expect(screen.getByText("$0.38")).toBeInTheDocument(); // avg per session: 1.5 / 4
    expect(screen.getByText("claude-opus-5-5")).toBeInTheDocument();
    expect(screen.getByText("Resume analyst")).toBeInTheDocument();
    expect(screen.getByText("1 error")).toBeInTheDocument();
    expect(screen.getByText("user-aaa")).toBeInTheDocument();
    expect(screen.getByText("boss@example.com")).toBeInTheDocument();
    expect(asked).toEqual(["30"]);

    await user.click(screen.getByRole("radio", { name: "Last 7 days" }));
    await waitFor(() => expect(asked).toEqual(["30", "7"]));
    expect(await screen.findByText("$0.75")).toBeInTheDocument(); // 1.5 / 2 sessions
  });

  it("shows an empty state when nothing was spent", async () => {
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json(me(true))),
      http.get(`${API}/admin/costs`, () => HttpResponse.json({ ...costs(30, 0), byModel: [], byAgent: [], topUsers: [] })),
    );
    renderWithProviders(<AdminPage />);
    expect(await screen.findByText("No usage yet")).toBeInTheDocument();
  });

  it("shows the server error", async () => {
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json(me(true))),
      http.get(`${API}/admin/costs`, () => HttpResponse.json({ error: { code: "error", message: "Database is down." } }, { status: 503 })),
    );
    renderWithProviders(<AdminPage />);
    expect(await screen.findByText("Database is down.")).toBeInTheDocument();
  });

  it("tells non-admins it isn't available, without asking for the data", async () => {
    let fetched = false;
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json(me(false))),
      http.get(`${API}/admin/costs`, () => {
        fetched = true;
        return HttpResponse.json({ error: { code: "forbidden", message: "Only admins can see this." } }, { status: 403 });
      }),
    );
    renderWithProviders(<AdminPage />);
    expect(await screen.findByText("Not available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/app");
    expect(fetched).toBe(false);
  });

  it.each([
    [true, true],
    [false, false],
  ])("sidebar shows the Admin link only to admins (isAdmin=%s)", async (isAdmin, shown) => {
    let served = false;
    server.use(
      http.get(`${API}/auth/me`, () => {
        served = true;
        return HttpResponse.json(me(isAdmin));
      }),
    );
    renderWithProviders(
      <SidebarProvider>
        <AppSidebar />
      </SidebarProvider>,
    );
    const sidebar = (await screen.findByRole("link", { name: "Settings" })).closest("[data-sidebar=content]") as HTMLElement;
    await waitFor(() => expect(served).toBe(true));
    // Let the response render so a missing link isn't just "not loaded yet".
    await new Promise((r) => setTimeout(r, 50));
    expect(within(sidebar).queryByRole("link", { name: "Admin" }) !== null).toBe(shown);
  });
});
