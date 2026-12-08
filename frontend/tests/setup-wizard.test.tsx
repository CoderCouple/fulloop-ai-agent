import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import SetupPage from "@/features/setup/SetupPage";
import { API, server } from "./msw";
import { renderWithProviders } from "./utils";

describe("Setup wizard", () => {
  it("validates the details step before continuing", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=system_design" });

    expect(await screen.findByText(/Step 1 of 3/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/Step 2 of 3/)).toBeInTheDocument();

    const role = screen.getByLabelText("Target role");
    await user.clear(role);
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText("Enter the role you're preparing for")).toBeInTheDocument();
    expect(screen.getByText(/Step 2 of 3/)).toBeInTheDocument();

    await user.type(role, "Platform Engineer");
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/Step 3 of 3/)).toBeInTheDocument();
    expect(screen.getByText("Platform Engineer · Mid")).toBeInTheDocument();
  });

  it("requires a resume or JD for resume rounds", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=resume_jd&step=1" });
    await user.click(await screen.findByRole("button", { name: /continue/i }));
    expect(await screen.findByText("Add your resume, a job description, or both")).toBeInTheDocument();
  });

  it("creates the session and navigates to the interview", async () => {
    let body: Record<string, unknown> | null = null;
    server.use(
      http.post(`${API}/sessions`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "abc", status: "preparing" }, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, { path: "/app/new", route: "/app/new?type=system_design&step=2" });
    await waitFor(() => expect(screen.getByRole("combobox", { name: /ai provider/i })).toHaveTextContent("Anthropic Claude"));
    await user.click(screen.getByRole("button", { name: /start interview/i }));
    expect(await screen.findByText("other route")).toBeInTheDocument();
    expect(body).toMatchObject({ interviewType: "system_design", provider: "anthropic", mode: "mock" });
  });
});
