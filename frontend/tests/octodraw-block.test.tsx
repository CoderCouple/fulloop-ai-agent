import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@octonote/octodraw", () => ({
  lightTheme: {},
  renderSourceSvg: vi.fn(async (source: string) => ({ svg: `<svg xmlns="http://www.w3.org/2000/svg"><text>${source}</text></svg>`, width: 10, height: 10 })),
}));

import { MarkdownContent } from "@/components/app/markdown";
import { TooltipProvider } from "@/components/ui/tooltip";

describe("```octodraw blocks in the transcript", () => {
  it("render as a diagram with the source behind a toggle", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <MarkdownContent content={"Here's my design\n\n```octodraw\nweb > api > db\n```"} />
      </TooltipProvider>,
    );
    const img = await screen.findByRole("img", { name: "Shared diagram" });
    expect(img.getAttribute("src")).toMatch(/^data:image\/svg\+xml/);
    await user.click(screen.getByRole("button", { name: /show source/i }));
    expect(screen.getByText("web > api > db")).toBeInTheDocument();
  });
});
