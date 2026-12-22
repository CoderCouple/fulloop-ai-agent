import { act, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { StarCoverage } from "@/api/types";
import { StarChips } from "@/components/app/star-chips";
import { TooltipProvider } from "@/components/ui/tooltip";
import DrillsPage from "@/features/drills/DrillsPage";
import { AttachmentError, blobToBase64, buildTurnRequest, imageAttachment, MAX_ATTACHMENT_BYTES } from "@/features/interview/attachments";
import { StarBuilder } from "@/features/interview/StarBuilder";
import { composeStar, starCompleteness } from "@/features/interview/star";
import { speakableText, useVoice } from "@/features/interview/useVoice";
import { diagramSource, withDiagramSource } from "@/features/interview/whiteboard/summary";
import { FollowUpTimeline } from "@/features/report/FollowUpTimeline";
import { presetPrefill } from "@/features/setup/setup-schema";
import { computeDashboardStats } from "@/features/dashboard/stats";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { API, appConfig, presets, server } from "./msw";
import { renderWithProviders } from "./utils";

describe("presets", () => {
  it("prefill level, focus, length and time, and record the preset id", () => {
    expect(presetPrefill(presets[0], "coding")).toEqual({
      presetId: "faang-coding",
      level: "senior",
      focus: ["graphs", "dynamic programming"],
      numQuestions: 2,
      timeLimitMin: 60,
    });
  });
  it("fall back to the round's default question count and clear on Custom", () => {
    expect(presetPrefill(presets[1], "system_design")).toEqual({ presetId: "startup-generalist", numQuestions: 1, timeLimitMin: 45 });
    expect(presetPrefill(null, "coding")).toEqual({ presetId: null });
  });
});

describe("drills page", () => {
  it("lists weak topics and starts a practice drill", async () => {
    let body: Record<string, unknown> | null = null;
    server.use(
      http.post(`${API}/sessions`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "drill-1", status: "preparing" }, { status: 201 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<DrillsPage />, { path: "/app/drills", route: "/app/drills" });
    expect(await screen.findByText("Dynamic programming")).toBeInTheDocument();
    expect(screen.getByText("Capacity estimation")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /start drill/i }));
    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toMatchObject({ interviewType: "coding", mode: "practice", focus: "dynamic programming", numQuestions: 1, timeLimitMin: 20 });
    expect(await screen.findByText("other route")).toBeInTheDocument(); // navigated to the interview
  });

  it("shows an empty state with no data", async () => {
    server.use(http.get(`${API}/drills`, () => HttpResponse.json({ weakTopics: [], suggestions: [] })));
    renderWithProviders(<DrillsPage />, { path: "/app/drills", route: "/app/drills" });
    expect(await screen.findByText("No drills yet")).toBeInTheDocument();
  });
});

describe("attachments", () => {
  it("encodes images and builds the turn payload", async () => {
    const blob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" });
    expect(await blobToBase64(blob)).toBe("iVBORw==");
    const att = await imageAttachment(blob);
    expect(att).toEqual({ type: "image", mediaType: "image/png", dataBase64: "iVBORw==" });
    expect(buildTurnRequest("hi", [att])).toEqual({ content: "hi", attachments: [att] });
    expect(buildTurnRequest("hi")).toEqual({ content: "hi" });
  });
  it("rejects oversized images and more than two attachments", async () => {
    const big = new Blob([new Uint8Array(MAX_ATTACHMENT_BYTES + 1)], { type: "image/png" });
    await expect(imageAttachment(big)).rejects.toBeInstanceOf(AttachmentError);
    const a = { type: "image" as const, mediaType: "image/png" as const, dataBase64: "x" };
    expect(() => buildTurnRequest("hi", [a, a, a])).toThrow(AttachmentError);
  });
  it("appends the diagram source as an octodraw block", () => {
    const doc = {
      version: 1 as const,
      items: [
        { id: "a", type: "shape" as const, shape: "rectangle" as const, x: 0, y: 0, w: 10, h: 10, text: "API" },
        { id: "b", type: "shape" as const, shape: "rectangle" as const, x: 0, y: 0, w: 10, h: 10, text: "DB" },
        { id: "l", type: "line" as const, x: 0, y: 0, w: 0, h: 0, start: { x: 0, y: 0, item: "a" }, end: { x: 0, y: 0, item: "b" }, text: "reads" },
      ],
    };
    const src = diagramSource(doc as never);
    expect(JSON.parse(src)).toEqual({
      nodes: [
        { type: "shape", label: "API" },
        { type: "shape", label: "DB" },
      ],
      connections: [{ from: "API", to: "DB", label: "reads" }],
    });
    expect(withDiagramSource("See my design", "API > DB")).toBe("See my design\n\n```octodraw\nAPI > DB\n```");
    expect(diagramSource({ version: 1, items: [{ id: "f", type: "figure", source: "web > api", x: 0, y: 0, w: 1, h: 1 }] } as never)).toBe("web > api");
  });
});

function queryWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("voice", () => {
  const original = { sr: (window as { SpeechRecognition?: unknown }).SpeechRecognition, synth: window.speechSynthesis };
  afterEach(() => {
    (window as { SpeechRecognition?: unknown }).SpeechRecognition = original.sr;
    Object.defineProperty(window, "speechSynthesis", { value: original.synth, configurable: true });
  });

  it("strips markdown and code before speaking", () => {
    expect(speakableText("**Great.** Try `x`:\n```py\nprint(1)\n```\n- one [link](http://a)")).toBe("Great. Try : (code omitted) one link");
  });

  it("dictates with SpeechRecognition and reads replies aloud when enabled", () => {
    let instance: Record<string, unknown> & { onresult?: (e: unknown) => void; onend?: () => void } = {};
    class FakeRecognition {
      continuous = true;
      interimResults = false;
      lang = "";
      onresult = null;
      onend = null;
      onerror = null;
      start = vi.fn();
      stop = vi.fn(() => this.onend && (this.onend as () => void)());
      constructor() {
        instance = this as never;
      }
    }
    (window as { SpeechRecognition?: unknown }).SpeechRecognition = FakeRecognition;
    const speak = vi.fn();
    const cancel = vi.fn();
    Object.defineProperty(window, "speechSynthesis", { value: { speak, cancel }, configurable: true });
    (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = class {
      constructor(public text: string) {}
    };

    const transcripts: string[] = [];
    const { result } = renderHook(() => useVoice({ onTranscript: (t) => transcripts.push(t) }), { wrapper: queryWrapper() });
    expect(result.current.canListen).toBe(true);
    act(() => result.current.startListening("I would"));
    expect(result.current.listening).toBe(true);
    expect(instance.interimResults).toBe(true);
    act(() => instance.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "use a heap" } }] }));
    expect(transcripts.at(-1)).toBe("I would use a heap");
    act(() => result.current.stopListening());
    expect(result.current.listening).toBe(false);

    act(() => result.current.speak("Hello **there**"));
    expect(speak).not.toHaveBeenCalled(); // read-aloud off by default
    act(() => result.current.setReadAloud(true));
    act(() => result.current.speak("Hello **there**"));
    expect(speak).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem("voice-prefs") ?? "{}")).toEqual({ readAloud: true });
  });

  it("uses the server's local speech (Kokoro) in the Looper's voice when speechMode is local", async () => {
    server.use(http.get(`${API}/config`, () => HttpResponse.json({ ...appConfig, speechMode: "local" })));
    let body: { text: string; voice: string | null } | null = null;
    server.use(
      http.post(`${API}/speech/synthesize`, async ({ request }) => {
        body = (await request.json()) as typeof body;
        return new HttpResponse(new Uint8Array([82, 73, 70, 70]), { headers: { "Content-Type": "audio/wav" } });
      }),
    );
    const play = vi.fn().mockResolvedValue(undefined);
    const OrigAudio = globalThis.Audio;
    globalThis.Audio = class {
      onended: (() => void) | null = null;
      play = play;
      pause = vi.fn();
      constructor(public src: string) {}
    } as unknown as typeof Audio;
    const createUrl = vi.fn(() => "blob:x");
    Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: vi.fn() });
    localStorage.setItem("voice-prefs", JSON.stringify({ readAloud: true }));
    try {
      const { result } = renderHook(() => useVoice({ persona: "chip" }), { wrapper: queryWrapper() });
      await waitFor(() => expect(result.current.local).toBe(true));
      act(() => result.current.speak("What's the **time** complexity?"));
      await waitFor(() => expect(play).toHaveBeenCalled());
      expect(body).toEqual({ text: "What's the time complexity?", voice: "chip" });
      expect(createUrl).toHaveBeenCalled();
    } finally {
      globalThis.Audio = OrigAudio;
      vi.restoreAllMocks();
      localStorage.removeItem("voice-prefs");
    }
  });

  it("plays ElevenLabs audio and falls back to the browser voice once the daily allowance is used", async () => {
    server.use(http.get(`${API}/config`, () => HttpResponse.json({ ...appConfig, speechMode: "elevenlabs" })));
    let calls = 0;
    server.use(
      http.post(`${API}/speech/synthesize`, () => {
        calls += 1;
        if (calls === 1) return new HttpResponse(new Uint8Array([73, 68, 51]), { headers: { "Content-Type": "audio/mpeg" } });
        return HttpResponse.json(
          { error: { code: "speech_quota", message: "You've used today's voice allowance. Voice resets tomorrow (UTC); you can keep typing your answers." } },
          { status: 429 },
        );
      }),
    );
    const play = vi.fn().mockResolvedValue(undefined);
    const OrigAudio = globalThis.Audio;
    globalThis.Audio = class {
      onended: (() => void) | null = null;
      play = play;
      pause = vi.fn();
      constructor(public src: string) {}
    } as unknown as typeof Audio;
    const blobs: Blob[] = [];
    Object.assign(URL, { createObjectURL: vi.fn((b: Blob) => (blobs.push(b), "blob:x")), revokeObjectURL: vi.fn() });
    const speak = vi.fn();
    Object.defineProperty(window, "speechSynthesis", { value: { speak, cancel: vi.fn() }, configurable: true });
    (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = class {
      constructor(public text: string) {}
    };
    localStorage.setItem("voice-prefs", JSON.stringify({ readAloud: true }));
    try {
      const { result } = renderHook(() => useVoice({ persona: "olive" }), { wrapper: queryWrapper() });
      await waitFor(() => expect(result.current.elevenlabs).toBe(true));
      expect(result.current.serverSpeech).toBe(true);
      expect(result.current.local).toBe(false);
      act(() => result.current.speak("Tell me about a **launch**."));
      await waitFor(() => expect(play).toHaveBeenCalled());
      expect(blobs[0].type).toBe("audio/mpeg");

      act(() => result.current.speak("Next question."));
      await waitFor(() => expect(result.current.error).toMatch(/resets tomorrow/));
      expect(result.current.serverSpeech).toBe(false); // over the allowance: browser voice from here on
      act(() => result.current.speak("Next question."));
      expect(speak).toHaveBeenCalledTimes(1);
      expect(calls).toBe(2);
    } finally {
      globalThis.Audio = OrigAudio;
      vi.restoreAllMocks();
      localStorage.removeItem("voice-prefs");
    }
  });

  it("reports unsupported browsers", () => {
    (window as { SpeechRecognition?: unknown }).SpeechRecognition = undefined;
    const { result } = renderHook(() => useVoice(), { wrapper: queryWrapper() });
    expect(result.current.canListen).toBe(false);
    act(() => result.current.startListening());
    expect(result.current.error).toMatch(/isn't supported/);
  });
});

describe("STAR", () => {
  it("composes filled parts into Markdown", () => {
    const f = { situation: "Payments outage", task: "", action: "I rolled back and added canaries", result: "Errors -90%" };
    expect(composeStar(f)).toBe("**Situation:** Payments outage\n\n**Action:** I rolled back and added canaries\n\n**Result:** Errors -90%");
    expect(starCompleteness(f)).toEqual({ situation: true, task: false, action: true, result: true });
  });

  it("builder composes into the chat and clears on reset", async () => {
    const user = userEvent.setup();
    const onCompose = vi.fn();
    const { rerender } = render(
      <TooltipProvider>
        <StarBuilder sessionId="s1" onCompose={onCompose} resetSignal={0} />
      </TooltipProvider>,
    );
    await user.type(screen.getByLabelText(/Situation/), "Launch slipped");
    await user.type(screen.getByLabelText(/Result/), "Shipped 2 weeks early");
    expect(screen.getByText("2/4 parts filled")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /compose answer/i }));
    expect(onCompose).toHaveBeenCalledWith("**Situation:** Launch slipped\n\n**Result:** Shipped 2 weeks early");
    expect(JSON.parse(localStorage.getItem("star-draft:s1") ?? "{}").situation).toBe("Launch slipped");
    rerender(
      <TooltipProvider>
        <StarBuilder sessionId="s1" onCompose={onCompose} resetSignal={1} />
      </TooltipProvider>,
    );
    expect(screen.getByLabelText(/Situation/)).toHaveValue("");
  });

  it("chips show covered and missing parts with the note", () => {
    const star: StarCoverage = { situation: true, task: true, action: false, result: false, note: "Add a measurable result." };
    render(
      <TooltipProvider>
        <StarChips star={star} />
      </TooltipProvider>,
    );
    expect(screen.getByLabelText("Situation: covered")).toBeInTheDocument();
    expect(screen.getByLabelText("Result: missing")).toBeInTheDocument();
    expect(screen.getByText("Add a measurable result.")).toBeInTheDocument();
  });
});

describe("follow-ups", () => {
  it("renders the follow-up timeline", () => {
    render(<FollowUpTimeline items={[{ question: "Why Kafka?", answerSummary: "Ordering per key.", assessment: "Solid, missed back-pressure." }]} />);
    expect(screen.getByText("Why Kafka?")).toBeInTheDocument();
    expect(screen.getByText("Ordering per key.")).toBeInTheDocument();
    expect(screen.getByText("Solid, missed back-pressure.")).toBeInTheDocument();
  });
});

describe("dashboard stats", () => {
  it("computes completed, average, trend and best round", () => {
    const now = Date.parse("2026-12-08T12:00:00Z");
    const mk = (i: number, type: "coding" | "system_design", score: number, daysAgo: number) => ({
      id: String(i),
      createdAt: new Date(now - daysAgo * 86_400_000).toISOString(),
      interviewType: type,
      mode: "mock" as const,
      role: "SWE",
      level: "mid" as const,
      status: "completed" as const,
      provider: "fake",
      model: "fake-1",
      overallScore: score,
    });
    const sessions = [mk(1, "coding", 8, 1), mk(2, "coding", 8, 2), mk(3, "system_design", 8, 3), mk(4, "coding", 5, 9), mk(5, "coding", 5, 10), mk(6, "coding", 5, 11)];
    const st = computeDashboardStats(sessions, now);
    expect(st.completed).toBe(6);
    expect(st.averageScore).toBeCloseTo(6.5);
    expect(st.scoreTrend).toBeCloseTo(3);
    expect(st.bestRound).toEqual({ type: "system_design", average: 8 });
    expect(st.thisWeek).toBe(3);
    expect(st.lastWeek).toBe(3);
  });
});
