import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { StreamEvent } from "@/api/types";
import { ApiError } from "@/lib/api";
import { SSEParser, streamSSE } from "@/lib/sse";
import { API, server } from "./msw";

describe("SSEParser", () => {
  it("parses complete events", () => {
    const p = new SSEParser();
    expect(p.push('event: delta\ndata: {"text":"hi"}\n\n')).toEqual([{ event: "delta", data: '{"text":"hi"}' }]);
  });

  it("buffers events split across chunks, including mid-line", () => {
    const p = new SSEParser();
    expect(p.push("event: del")).toEqual([]);
    expect(p.push('ta\ndata: {"te')).toEqual([]);
    expect(p.push('xt":"a"}\n')).toEqual([]);
    expect(p.push("\nevent: done\ndata: {}\n\n")).toEqual([
      { event: "delta", data: '{"text":"a"}' },
      { event: "done", data: "{}" },
    ]);
  });

  it("handles CRLF line endings, including a CRLF split across chunks", () => {
    const p = new SSEParser();
    expect(p.push("event: x\r\ndata: 1\r")).toEqual([]);
    expect(p.push("\n\r\n")).toEqual([{ event: "x", data: "1" }]);
  });

  it("joins multi-line data with newlines", () => {
    const p = new SSEParser();
    expect(p.push("event: delta\ndata: line1\ndata: line2\n\n")).toEqual([{ event: "delta", data: "line1\nline2" }]);
  });

  it("ignores comment heartbeats and data-less blocks", () => {
    const p = new SSEParser();
    expect(p.push(": ping\n\n: ping\n\nevent: done\ndata: {}\n\n")).toEqual([{ event: "done", data: "{}" }]);
  });

  it("defaults the event name to message and strips one leading space only", () => {
    const p = new SSEParser();
    expect(p.push("data:  two spaces\n\n")).toEqual([{ event: "message", data: " two spaces" }]);
  });

  it("flushes an unterminated trailing event on end()", () => {
    const p = new SSEParser();
    p.push("event: done\ndata: {}");
    expect(p.end()).toEqual([{ event: "done", data: "{}" }]);
  });
});

function streamResponse(chunks: Uint8Array[]): Response {
  const body = new ReadableStream<Uint8Array>({
    start(ctrl) {
      chunks.forEach((c) => ctrl.enqueue(c));
      ctrl.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/event-stream" } });
}

describe("streamSSE", () => {
  it("dispatches typed events and survives multi-byte UTF-8 split across chunks", async () => {
    const bytes = new TextEncoder().encode('event: delta\ndata: {"text":"héllo → ✓"}\n\nevent: done\ndata: {"messageId":1,"status":"in_progress"}\n\n');
    // Split inside the multi-byte "→" sequence.
    const cut = bytes.indexOf(0xe2) + 1;
    server.use(http.post(`${API}/sessions/s1/turn`, () => streamResponse([bytes.slice(0, cut), bytes.slice(cut)])));
    const events: StreamEvent[] = [];
    await streamSSE("/sessions/s1/turn", { content: "x" }, { onEvent: (e) => events.push(e) });
    expect(events).toEqual([
      { event: "delta", data: { text: "héllo → ✓" } },
      { event: "done", data: { messageId: 1, status: "in_progress" } },
    ]);
  });

  it("throws ApiError with the backend error body on non-2xx", async () => {
    server.use(
      http.post(`${API}/sessions/s1/turn`, () =>
        HttpResponse.json({ error: { code: "turn_in_progress", message: "A turn is already running" } }, { status: 409 }),
      ),
    );
    await expect(streamSSE("/sessions/s1/turn", {}, { onEvent: () => {} })).rejects.toMatchObject({
      status: 409,
      code: "turn_in_progress",
      message: "A turn is already running",
    });
  });

  it("skips malformed event payloads without failing the stream", async () => {
    server.use(http.post(`${API}/x`, () => streamResponse([new TextEncoder().encode("event: delta\ndata: {bad json\n\nevent: done\ndata: {}\n\n")])));
    const onEvent = vi.fn();
    await streamSSE("/x", {}, { onEvent });
    expect(onEvent).toHaveBeenCalledTimes(1);
    expect(onEvent.mock.calls[0][0].event).toBe("done");
  });

  it("rejects with AbortError when aborted", async () => {
    server.use(http.post(`${API}/x`, () => new Promise<Response>(() => {})));
    const ctrl = new AbortController();
    const p = streamSSE("/x", {}, { signal: ctrl.signal, onEvent: () => {} });
    ctrl.abort();
    await expect(p).rejects.toMatchObject({ name: "AbortError" });
    expect(ApiError).toBeDefined();
  });
});
