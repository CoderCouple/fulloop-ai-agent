import { act, renderHook, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { customerCompanies } from "@/features/marketing/content";
import { CustomerStrip, SocialProof } from "@/features/marketing/sections/SocialProof";
import { formatCount, useCountUp } from "@/features/marketing/useStats";
import { server } from "./msw";
import { renderWithProviders } from "./utils";

describe("formatCount", () => {
  it("formats small numbers with separators and abbreviates large ones", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(999)).toBe("999");
    expect(formatCount(2000)).toBe("2,000");
    expect(formatCount(12_500)).toBe("12.5k");
    expect(formatCount(1_250_000)).toBe("1.3M");
    expect(formatCount(-5)).toBe("0");
    expect(formatCount(Number.NaN)).toBe("0");
  });
});

describe("useCountUp", () => {
  it("stays at 0 until started, then reaches the target", async () => {
    const { result, rerender } = renderHook(({ start }) => useCountUp(42, start, 0), { initialProps: { start: false } });
    expect(result.current).toBe(0);
    await act(async () => rerender({ start: true }));
    await waitFor(() => expect(result.current).toBe(42));
  });
});

describe("CustomerStrip", () => {
  it("renders nothing while the customer list is empty (the default)", () => {
    expect(customerCompanies).toEqual([]);
    const { container } = renderWithProviders(<CustomerStrip />);
    expect(container.textContent).not.toContain("Used by teams at");
  });

  it("renders the strip when companies are listed", async () => {
    renderWithProviders(<CustomerStrip companies={["Acme"]} />);
    expect(await screen.findByText("Used by teams at")).toBeInTheDocument();
    expect(screen.getAllByText("Acme").length).toBeGreaterThan(0);
  });
});

describe("SocialProof", () => {
  it("shows historical figures and a live counter from /stats", async () => {
    server.use(
      http.get("*/api/v1/stats", () =>
        HttpResponse.json({ interviewsCompleted: 12, interviewsStarted: 20, candidates: 5, questionsAnswered: 80, codeRuns: 9, byType: { coding: 10 } }),
      ),
    );
    renderWithProviders(<SocialProof />);
    expect(await screen.findByText("interviews conducted")).toBeInTheDocument();
    expect(await screen.findByText("interviews completed here")).toBeInTheDocument();
    expect(screen.getByText("live")).toBeInTheDocument();
  });

  it("falls back gracefully when /stats fails", async () => {
    server.use(http.get("*/api/v1/stats", () => HttpResponse.json({ error: { code: "x", message: "down" } }, { status: 503 })));
    renderWithProviders(<SocialProof />);
    expect(await screen.findByText("in one practice loop")).toBeInTheDocument();
    expect(screen.queryByText("live")).not.toBeInTheDocument();
  });
});
