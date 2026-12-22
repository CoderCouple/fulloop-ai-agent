import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import SetupPage from "@/features/setup/SetupPage";
import { companyPrefill } from "@/features/setup/setup-schema";
import { API, companies, server } from "./msw";
import { renderWithProviders } from "./utils";

describe("companyPrefill", () => {
  it("fills the round's suggestions and records the company id", () => {
    expect(companyPrefill(companies[1], "system_design")).toEqual({
      companyId: "stripe",
      level: "senior",
      focus: ["idempotency", "webhooks"],
      numQuestions: 1,
      timeLimitMin: 60,
    });
  });
  it("keeps fields the user set and clears for unsupported rounds", () => {
    expect(companyPrefill(companies[0], "coding", (k) => k === "timeLimitMin")).toEqual({
      companyId: "amazon",
      focus: ["hash maps", "heaps"],
      numQuestions: 2,
    });
    expect(companyPrefill(companies[1], "coding")).toEqual({ companyId: null });
    expect(companyPrefill(null, "coding")).toEqual({ companyId: null });
  });
});

describe("Setup wizard: target company", () => {
  it("filters by round, applies defaults, shows the disclaimer and sends companyId", async () => {
    let body: Record<string, unknown> | null = null;
    server.use(
      http.post(`${API}/sessions`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "abc", status: "preparing" }, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=system_design" });

    await user.click(await screen.findByRole("combobox", { name: "Target company" }));
    expect(await screen.findByText("Stripe")).toBeInTheDocument();
    expect(screen.queryByText("Amazon")).not.toBeInTheDocument(); // no system design round
    await user.click(screen.getByText("Stripe"));

    expect(screen.getByRole("combobox", { name: "Target company" })).toHaveTextContent("Stripe");
    expect(screen.getByText("API design and rigour.")).toBeInTheDocument();
    expect(screen.getByText(/Not affiliated with or endorsed by Stripe\./)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/Step 2 of 3/)).toBeInTheDocument();
    expect(screen.getByText("60 min")).toBeInTheDocument();
    expect(screen.getByText("idempotency")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/Step 3 of 3/)).toBeInTheDocument();
    expect(screen.getByText("Software Engineer · Senior")).toBeInTheDocument();
    expect(screen.getByText("Target company").nextSibling).toHaveTextContent("Stripe");
    await waitFor(() => expect(screen.getByRole("combobox", { name: /ai provider/i })).toHaveTextContent("Anthropic Claude"));
    await user.click(screen.getByRole("button", { name: /start interview/i }));
    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toMatchObject({ interviewType: "system_design", companyId: "stripe", level: "senior", timeLimitMin: 60, focus: "idempotency, webhooks" });
  });

  it("does not clobber a value the user already changed", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=coding&step=1" });
    const slider = (await screen.findAllByRole("slider")).at(-1)!; // time limit
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(await screen.findByText("50 min")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    await user.click(await screen.findByRole("combobox", { name: "Target company" }));
    await user.click(await screen.findByText("Amazon"));
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/Step 2 of 3/)).toBeInTheDocument();
    expect(screen.getByText("50 min")).toBeInTheDocument(); // kept, not the company's 60
    expect(screen.getByText("hash maps")).toBeInTheDocument(); // focus was unset, so it's filled
  });
});
