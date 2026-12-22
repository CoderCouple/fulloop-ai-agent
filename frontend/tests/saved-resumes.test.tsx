import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { SavedResume, SavedResumeSummary } from "@/api/types";
import { SavedResumesCard } from "@/features/settings/SavedResumesCard";
import SetupPage from "@/features/setup/SetupPage";
import { API, server } from "./msw";
import { renderWithProviders } from "./utils";

const now = new Date().toISOString();
const saved: SavedResumeSummary[] = [
  { id: "r1", name: "Backend CV", chars: 1234, createdAt: now, lastUsedAt: now },
  { id: "r2", name: "Frontend CV", chars: 980, createdAt: "2026-11-01T10:00:00Z", lastUsedAt: null },
];
const SETUP = { path: "/app/new", route: "/app/new?type=resume_jd&step=1" };

describe("Saved résumés on the setup page", () => {
  it("fills the resume field from a saved résumé", async () => {
    server.use(
      http.get(`${API}/resumes`, () => HttpResponse.json(saved)),
      http.get(`${API}/resumes/r2`, () => HttpResponse.json({ ...saved[1], text: "Jane Doe — React, TypeScript" } satisfies SavedResume)),
    );
    const user = userEvent.setup();
    renderWithProviders(<SetupPage />, SETUP);

    const group = await screen.findByRole("group", { name: "Saved résumés" });
    expect(within(group).getByText("Backend CV")).toBeInTheDocument();
    await user.click(within(group).getByRole("button", { name: /Frontend CV/ }));

    expect(await screen.findByLabelText("Extracted resume text (editable)")).toHaveValue("Jane Doe — React, TypeScript");
    expect(within(group).getByRole("button", { name: /Frontend CV/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("saves uploads by default, and only extracts when saving is off", async () => {
    const hits: string[] = [];
    server.use(
      http.post(`${API}/resumes`, () => {
        hits.push("save");
        return HttpResponse.json({ id: "r9", name: "cv", chars: 8, createdAt: now, lastUsedAt: now, text: "Saved CV", truncated: false });
      }),
      http.post(`${API}/ingest/resume`, () => {
        hits.push("ingest");
        return HttpResponse.json({ text: "One-off CV", chars: 10, truncated: false });
      }),
    );
    const user = userEvent.setup();
    const { container } = renderWithProviders(<SetupPage />, SETUP);
    const input = await waitFor(() => container.querySelector<HTMLInputElement>('input[type="file"]')!);

    expect(screen.getByRole("checkbox", { name: "Save to my résumés" })).toBeChecked();
    await user.upload(input, new File(["Saved CV"], "cv.txt", { type: "text/plain" }));
    expect(await screen.findByLabelText("Extracted resume text (editable)")).toHaveValue("Saved CV");

    await user.click(screen.getByRole("checkbox", { name: "Save to my résumés" }));
    expect(localStorage.getItem("saveResume")).toBe("0");
    await user.upload(input, new File(["One-off CV"], "cv2.txt", { type: "text/plain" }));
    await waitFor(() => expect(screen.getByLabelText("Extracted resume text (editable)")).toHaveValue("One-off CV"));
    expect(hits).toEqual(["save", "ingest"]);
  });

  it("explains the limit with a link to Settings", async () => {
    server.use(
      http.post(`${API}/resumes`, () =>
        HttpResponse.json(
          { error: { code: "resume_limit", message: "You can save up to 5 résumés. Delete one in Settings first." } },
          { status: 409 },
        ),
      ),
    );
    const user = userEvent.setup();
    const { container } = renderWithProviders(<SetupPage />, SETUP);
    const input = await waitFor(() => container.querySelector<HTMLInputElement>('input[type="file"]')!);
    await user.upload(input, new File(["CV"], "cv.txt", { type: "text/plain" }));

    expect(await screen.findByText(/You can save up to 5 résumés/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Manage saved résumés" })).toHaveAttribute("href", "/app/settings#saved-resumes");
  });
});

describe("Saved résumés in Settings", () => {
  it("lists, renames and deletes saved résumés", async () => {
    let list = [...saved];
    let renamed: unknown = null;
    server.use(
      http.get(`${API}/resumes`, () => HttpResponse.json(list)),
      http.patch(`${API}/resumes/r1`, async ({ request }) => {
        renamed = await request.json();
        list = list.map((r) => (r.id === "r1" ? { ...r, name: "Platform CV" } : r));
        return HttpResponse.json(list[0]);
      }),
      http.delete(`${API}/resumes/:id`, ({ params }) => {
        list = list.filter((r) => r.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<SavedResumesCard />);

    const row = await screen.findByTestId("resume-row-r1");
    expect(within(row).getByText(/1,234 characters/)).toBeInTheDocument();
    expect(screen.getByText("Frontend CV")).toBeInTheDocument();

    await user.click(within(row).getByRole("button", { name: "Rename Backend CV" }));
    const name = within(row).getByLabelText("Résumé name");
    await user.clear(name);
    await user.type(name, "Platform CV{Enter}");
    expect(await within(screen.getByTestId("resume-row-r1")).findByText("Platform CV")).toBeInTheDocument();
    expect(renamed).toEqual({ name: "Platform CV" });

    await user.click(screen.getByRole("button", { name: "Delete Frontend CV" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByText("Frontend CV")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Delete Platform CV" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(await screen.findByText(/No saved résumés yet/)).toBeInTheDocument();
  });
});
