import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatBubble, systemChipFor } from "@/components/app/chat-bubble";
import { DimensionBar, humanize } from "@/components/app/dimension-bar";
import { FileDrop } from "@/components/app/file-drop";
import { PhaseStepper } from "@/components/app/phase-stepper";
import { ScorePill } from "@/components/app/score-pill";
import { ScoreRing } from "@/components/app/score-ring";
import { TooltipProvider } from "@/components/ui/tooltip";
import { scoreBucket } from "@/lib/format";

describe("ScorePill / ScoreRing", () => {
  it("shows the number and an accessible label, colored by bucket", () => {
    render(<ScorePill score={7.25} />);
    const pill = screen.getByLabelText("Score 7.3 out of 10");
    expect(pill).toHaveTextContent("7.3");
    expect(pill.className).toContain("bg-score-4");
  });

  it("maps scores to the five ramp buckets", () => {
    expect([1, 4, 5.5, 7, 8.5].map(scoreBucket)).toEqual([1, 2, 3, 4, 5]);
  });

  it("ScoreRing exposes an img role with the score", () => {
    render(<ScoreRing score={8.4} label="Overall" />);
    expect(screen.getByRole("img", { name: "Overall: 8.4 out of 10" })).toBeInTheDocument();
  });
});

describe("DimensionBar", () => {
  it("humanizes camelCase names and expands evidence on demand", async () => {
    render(<DimensionBar name="problemSolving" score={6} feedback="Good decomposition" evidence={["Used two pointers"]} />);
    expect(screen.getByText("Problem solving")).toBeInTheDocument();
    expect(screen.queryByText("Used two pointers")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show details for Problem solving" }));
    expect(screen.getByText("Used two pointers")).toBeInTheDocument();
    expect(humanize("resume_jd")).toBe("Resume jd");
  });
});

describe("ChatBubble", () => {
  it("renders hint/skip markers as chips", () => {
    expect(systemChipFor("[Candidate requests a hint]")).toEqual({ icon: "hint", label: "Requested a hint" });
    render(<ChatBubble role="candidate" content="[Candidate skips this question]" />);
    expect(screen.getByText("Skipped this question")).toBeInTheDocument();
  });

  it("renders markdown and code blocks, but not raw HTML", () => {
    render(
      <TooltipProvider>
        <ChatBubble role="interviewer" content={"**Bold** text\n\n```python\nprint(1)\n```\n\n<script>alert(1)</script>"} />
      </TooltipProvider>,
    );
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(screen.getByRole("button", { name: "Copy code" })).toBeInTheDocument();
    expect(document.querySelector("script")).toBeNull();
  });

  it("shows a typing indicator while streaming with no text yet", () => {
    render(<ChatBubble role="interviewer" content="" streaming />);
    expect(screen.getByRole("status", { name: "Interviewer is thinking" })).toBeInTheDocument();
  });
});

describe("PhaseStepper", () => {
  it("marks the current phase with aria-current", () => {
    render(<PhaseStepper phase="debugging" />);
    expect(screen.getByText("Debug").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Code").closest("li")).not.toHaveAttribute("aria-current");
  });
});

describe("FileDrop", () => {
  it("rejects files over the size limit and accepts valid ones", async () => {
    const onFile = vi.fn();
    render(<FileDrop onFile={onFile} maxMb={1} />);
    const input = screen.getByLabelText("Resume file");
    const big = new File([new Uint8Array(2 * 1024 * 1024)], "big.pdf", { type: "application/pdf" });
    await userEvent.upload(input, big);
    expect(screen.getByRole("alert")).toHaveTextContent("larger than 1 MB");
    expect(onFile).not.toHaveBeenCalled();
    const ok = new File(["hello"], "cv.txt", { type: "text/plain" });
    await userEvent.upload(input, ok);
    expect(onFile).toHaveBeenCalledWith(ok);
  });
});
