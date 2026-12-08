import type { StreamEvent } from "@/api/types";
import { authHeaders, toApiError } from "./api";
import { apiUrl } from "./config";

export interface RawSSEEvent {
  event: string;
  data: string;
}

/**
 * Incremental SSE parser. Feed decoded text chunks; complete events are returned.
 * Handles \n and \r\n, multi-line `data:`, `:` comments (heartbeats) and events split across chunks.
 */
export class SSEParser {
  private buffer = "";

  push(chunk: string): RawSSEEvent[] {
    this.buffer += chunk.replace(/\r\n?/g, "\n");
    const out: RawSSEEvent[] = [];
    let idx: number;
    while ((idx = this.buffer.indexOf("\n\n")) !== -1) {
      const block = this.buffer.slice(0, idx);
      this.buffer = this.buffer.slice(idx + 2);
      const ev = parseBlock(block);
      if (ev) out.push(ev);
    }
    return out;
  }

  /** Flush a trailing event that wasn't terminated by a blank line. */
  end(): RawSSEEvent[] {
    const rest = this.buffer.trim() ? parseBlock(this.buffer) : null;
    this.buffer = "";
    return rest ? [rest] : [];
  }
}

function parseBlock(block: string): RawSSEEvent | null {
  let event = "message";
  const data: string[] = [];
  for (const line of block.split("\n")) {
    if (!line || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value;
    else if (field === "data") data.push(value);
  }
  if (!data.length) return null;
  return { event, data: data.join("\n") };
}

export interface StreamOptions {
  signal?: AbortSignal;
  onEvent: (ev: StreamEvent) => void;
}

/** POST to an SSE endpoint (EventSource can't send a body or auth header). Resolves when the stream ends. */
export async function streamSSE(path: string, body: unknown, { signal, onEvent }: StreamOptions): Promise<void> {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream", ...(await authHeaders()) },
    body: JSON.stringify(body ?? {}),
    signal,
  });
  if (!res.ok) throw await toApiError(res);
  if (!res.body) return;

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const parser = new SSEParser();
  const dispatch = (raw: RawSSEEvent) => {
    try {
      onEvent({ event: raw.event, data: JSON.parse(raw.data) } as StreamEvent);
    } catch {
      /* ignore malformed event payloads */
    }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    parser.push(decoder.decode(value, { stream: true })).forEach(dispatch);
  }
  parser.push(decoder.decode()).forEach(dispatch);
  parser.end().forEach(dispatch);
}
