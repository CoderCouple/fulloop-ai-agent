import { describe, expect, it } from "vitest";
import { initialStreamState, streamReducer, type StreamState } from "@/features/interview/useInterviewStream";

const run = (actions: Parameters<typeof streamReducer>[1][], from: StreamState = initialStreamState) =>
  actions.reduce(streamReducer, from);

describe("streamReducer", () => {
  it("accumulates deltas and clears the status line once text arrives", () => {
    const s = run([
      { type: "begin", kind: "turn", pendingUser: "my answer" },
      { type: "event", ev: { event: "status", data: { phase: "planning", message: "Designing questions…" } } },
      { type: "event", ev: { event: "delta", data: { text: "Hello " } } },
      { type: "event", ev: { event: "delta", data: { text: "there" } } },
    ]);
    expect(s).toMatchObject({ status: "streaming", pendingUser: "my answer", liveText: "Hello there", statusLine: null });
  });

  it("tracks progress, question, coach notes and tool activity (last 5)", () => {
    const tools = Array.from({ length: 7 }, (_, i) => ({ type: "event" as const, ev: { event: "tool" as const, data: { name: "t", summary: `s${i}` } } }));
    const s = run([
      { type: "begin", kind: "turn", pendingUser: null },
      { type: "event", ev: { event: "progress", data: { current: 2, total: 3, phase: "coding", hintsUsed: 1, elapsedS: 60, timeLimitS: 2700 } } },
      { type: "event", ev: { event: "question", data: { id: "q2", index: 2, total: 3, title: "T", promptMarkdown: "p", starterCode: {} } } },
      { type: "event", ev: { event: "coach", data: { questionId: "q1", score: 6, covered: [], gaps: ["x"], tip: "t" } } },
      ...tools,
    ]);
    expect(s.progress?.current).toBe(2);
    expect(s.question?.id).toBe("q2");
    expect(s.coach).toHaveLength(1);
    expect(s.activity).toEqual(["s2", "s3", "s4", "s5", "s6"]);
  });

  it("records the server status from done, then settles to idle and drops optimistic content", () => {
    const s = run([
      { type: "begin", kind: "turn", pendingUser: "a" },
      { type: "event", ev: { event: "delta", data: { text: "x" } } },
      { type: "event", ev: { event: "done", data: { messageId: 5, status: "wrapping_up" } } },
      { type: "settled" },
    ]);
    expect(s).toMatchObject({ status: "idle", kind: null, pendingUser: null, liveText: "", serverStatus: "wrapping_up" });
  });

  it("keeps the error after settling, and clearError resets it", () => {
    let s = run([
      { type: "begin", kind: "turn", pendingUser: null },
      { type: "event", ev: { event: "error", data: { code: "step_limit", message: "Too many steps" } } },
      { type: "settled" },
    ]);
    expect(s).toMatchObject({ status: "error", error: { code: "step_limit" } });
    s = streamReducer(s, { type: "clearError" });
    expect(s).toMatchObject({ status: "idle", error: null });
  });

  it("begin resets per-turn fields but keeps progress and coach notes", () => {
    const s = run([
      { type: "begin", kind: "turn", pendingUser: "a" },
      { type: "event", ev: { event: "coach", data: { questionId: "q1", score: 5, covered: [], gaps: [], tip: "" } } },
      { type: "event", ev: { event: "delta", data: { text: "old" } } },
      { type: "settled" },
      { type: "begin", kind: "end", pendingUser: null },
    ]);
    expect(s).toMatchObject({ kind: "end", liveText: "", activity: [] });
    expect(s.coach).toHaveLength(1);
  });
});
