import { fireEvent, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { MarketingLayout } from "@/app/MarketingLayout";
import { links } from "@/features/marketing/content";
import { LOOPER_ORDER, LooperCarousel } from "@/features/marketing/sections/LooperCarousel";
import { TICKER_ITEMS, Ticker } from "@/features/marketing/sections/Ticker";
import { renderWithProviders } from "./utils";

beforeAll(() => {
  // Embla (shadcn Carousel) observes slides; jsdom has no IntersectionObserver.
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver ??= IO as unknown as typeof IntersectionObserver;
});

describe("LooperCarousel", () => {
  it("renders every interview type with prev/next controls and one dot each", async () => {
    renderWithProviders(<LooperCarousel autoplayMs={60_000} />);
    for (const name of ["Coding interviewer", "System design interviewer", "Tech screen interviewer", "Resume reviewer", "Practice coach"]) {
      expect(await screen.findByRole("heading", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: /previous slide/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next slide/i })).toBeInTheDocument();
    const dots = within(screen.getByRole("tablist", { name: /choose an interview type/i })).getAllByRole("tab");
    expect(dots).toHaveLength(LOOPER_ORDER.length);
    // The first interview type starts selected and its blurb is announced.
    expect(dots[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Runs a real coding round/)).toBeInTheDocument();
  });
});

describe("Ticker", () => {
  it("lists every item in the band", () => {
    renderWithProviders(<Ticker />);
    const band = screen.getByRole("marquee");
    for (const t of TICKER_ITEMS) expect(within(band).getAllByText(t).length).toBeGreaterThan(0);
  });
});

describe("Marketing footer", () => {
  it("links to GitHub and opens a mailto for 'Get Looped in'", async () => {
    renderWithProviders(<MarketingLayout />);
    expect((await screen.findAllByRole("link", { name: /github/i })).some((a) => a.getAttribute("href") === links.github)).toBe(true);
    expect(screen.getByRole("link", { name: "Contributing" })).toHaveAttribute("href", links.contributing);

    const original = window.location;
    let assigned = "";
    Object.defineProperty(window, "location", { configurable: true, value: { ...original, set href(v: string) { assigned = v; }, get href() { return assigned; } } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "me@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /join/i }));
    expect(assigned).toContain(`mailto:${links.email}?subject=Keep%20me%20Looped%20in`);
    expect(decodeURIComponent(assigned)).toContain("me@example.com");
    Object.defineProperty(window, "location", { configurable: true, value: original });
  });
});
