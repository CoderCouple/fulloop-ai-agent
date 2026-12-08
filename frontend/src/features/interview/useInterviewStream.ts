import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useReducer, useRef } from "react";
import { qk } from "@/api/queries";
import type { Attachment, CoachNote, Progress, PublicQuestion, SessionStatus, StreamEvent, TurnRequest } from "@/api/types";
import { ApiError } from "@/lib/api";
import { streamSSE } from "@/lib/sse";

export interface StreamState {
  status: "idle" | "streaming" | "error";
  kind: "turn" | "end" | null;
  /** Optimistic candidate message (or hint/skip marker) shown until the transcript refetches. */
  pendingUser: string | null;
  /** Interviewer text streamed so far in the current turn. */
  liveText: string;
  statusLine: string | null;
  activity: string[];
  progress: Progress | null;
  question: PublicQuestion | null;
  coach: CoachNote[];
  serverStatus: SessionStatus | null;
  error: { code: string; message: string } | null;
}

export type StreamAction =
  | { type: "begin"; kind: "turn" | "end"; pendingUser: string | null }
  | { type: "event"; ev: StreamEvent }
  | { type: "settled" }
  | { type: "fail"; code: string; message: string }
  | { type: "clearError" };

export const initialStreamState: StreamState = {
  status: "idle",
  kind: null,
  pendingUser: null,
  liveText: "",
  statusLine: null,
  activity: [],
  progress: null,
  question: null,
  coach: [],
  serverStatus: null,
  error: null,
};

export function streamReducer(state: StreamState, action: StreamAction): StreamState {
  switch (action.type) {
    case "begin":
      return { ...state, status: "streaming", kind: action.kind, pendingUser: action.pendingUser, liveText: "", statusLine: null, activity: [], error: null };
    case "event": {
      const { ev } = action;
      switch (ev.event) {
        case "status":
          return { ...state, statusLine: ev.data.message };
        case "delta":
          return { ...state, liveText: state.liveText + ev.data.text, statusLine: null };
        case "tool":
          return { ...state, activity: [...state.activity, ev.data.summary].slice(-5) };
        case "progress":
          return { ...state, progress: ev.data };
        case "question":
          return { ...state, question: ev.data };
        case "coach":
          return { ...state, coach: [...state.coach, ev.data] };
        case "done":
          return { ...state, serverStatus: ev.data.status };
        case "error":
          return { ...state, status: "error", error: ev.data };
        default:
          return state;
      }
    }
    case "settled":
      // Transcript has been refetched: drop optimistic/live content. Keep error state if one occurred.
      return { ...state, status: state.status === "error" ? "error" : "idle", kind: null, pendingUser: null, liveText: "", statusLine: null };
    case "fail":
      return { ...state, status: "error", error: { code: action.code, message: action.message } };
    case "clearError":
      return { ...state, status: state.status === "error" ? "idle" : state.status, error: null };
  }
}

export const HINT_MARKER = "[Candidate requests a hint]";
export const SKIP_MARKER = "[Candidate skips this question]";

export function useInterviewStream(sessionId: string) {
  const [state, dispatch] = useReducer(streamReducer, initialStreamState);
  const qc = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = useCallback(
    async (path: string, body: unknown, kind: "turn" | "end", pendingUser: string | null) => {
      if (busyRef.current) return;
      busyRef.current = true;
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      dispatch({ type: "begin", kind, pendingUser });
      try {
        await streamSSE(path, body, { signal: ctrl.signal, onEvent: (ev) => dispatch({ type: "event", ev }) });
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) {
          const err = e instanceof ApiError ? e : null;
          dispatch({ type: "fail", code: err?.code ?? "network", message: err?.message ?? "Connection lost. Your turn may still be saving — reload to check." });
        }
      } finally {
        abortRef.current = null;
        // The server finishes and saves the turn even if we aborted; refetch the transcript.
        await qc.invalidateQueries({ queryKey: qk.session(sessionId) });
        await qc.invalidateQueries({ queryKey: qk.sessions });
        dispatch({ type: "settled" });
        busyRef.current = false;
      }
    },
    [qc, sessionId],
  );

  const turn = useCallback(
    (req: TurnRequest) => {
      const pending = req.action === "hint" ? HINT_MARKER : req.action === "skip" ? SKIP_MARKER : (req.content ?? null);
      return run(`/sessions/${sessionId}/turn`, req, "turn", req.action === "start" ? null : pending);
    },
    [run, sessionId],
  );

  return {
    state,
    start: useCallback(() => turn({ action: "start" }), [turn]),
    send: useCallback(
      (content: string, attachments?: Attachment[]) => turn(attachments?.length ? { content, attachments } : { content }),
      [turn],
    ),
    hint: useCallback(() => turn({ action: "hint" }), [turn]),
    skip: useCallback(() => turn({ action: "skip" }), [turn]),
    end: useCallback(() => run(`/sessions/${sessionId}/end`, {}, "end", null), [run, sessionId]),
    stop: useCallback(() => abortRef.current?.abort(), []),
    clearError: useCallback(() => dispatch({ type: "clearError" }), []),
  };
}
