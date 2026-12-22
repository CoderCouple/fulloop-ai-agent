import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { AppConfig, DrillsResponse, Preset, ProviderInfo, QuestionSummary } from "@/api/types";

export const API = "http://localhost:3000/api/v1";

export const appConfig: AppConfig = {
  authMode: "none",
  supabaseUrl: null,
  supabaseAnonKey: null,
  sandboxEnabled: true,
  languages: ["python", "javascript", "java"],
  defaultProvider: "anthropic",
  interviewTypes: ["coding", "system_design", "resume_jd"],
  maxUploadMb: 5,
  allowUserKeys: true,
  allowServerKeys: true,
};

export const providers: ProviderInfo[] = [
  { name: "anthropic", label: "Anthropic Claude", configured: true, defaultModel: "claude-opus-5-5", toolCalling: true, source: "server", keyHint: null, supportsUserKeys: true },
  { name: "openai", label: "OpenAI", configured: false, defaultModel: null, toolCalling: true, source: null, keyHint: null, supportsUserKeys: true },
];

export const questions: QuestionSummary[] = [
  { id: "two-sum", title: "Two Sum", difficulty: "easy", topics: ["arrays", "hashing"] },
  { id: "lru-cache", title: "LRU Cache", difficulty: "medium", topics: ["design"] },
];

export const presets: Preset[] = [
  {
    id: "faang-coding",
    label: "FAANG-style coding",
    description: "Two medium problems, strict on complexity.",
    interviewTypes: ["coding"],
    level: "senior",
    focus: "graphs, dynamic programming",
    numQuestions: 2,
    timeLimitMin: 60,
    style: "Fast-paced, probes complexity.",
  },
  {
    id: "startup-generalist",
    label: "Startup generalist",
    description: "Pragmatic, product-minded questions.",
    interviewTypes: ["coding", "system_design"],
    level: null,
    focus: null,
    numQuestions: null,
    timeLimitMin: 45,
    style: "Practical trade-offs.",
  },
];

export const drills: DrillsResponse = {
  weakTopics: [
    { topic: "Dynamic programming", dimension: "optimization", interviewType: "coding", avgScore: 4.5, occurrences: 3, lastSeen: "2026-12-01T10:00:00Z" },
    { topic: "Capacity estimation", dimension: "estimation", interviewType: "system_design", avgScore: 5.2, occurrences: 2, lastSeen: "2026-11-28T10:00:00Z" },
  ],
  suggestions: [
    {
      title: "DP warm-up",
      reason: "Your optimization scores on DP questions average 4.5.",
      interviewType: "coding",
      focus: "dynamic programming",
      level: "mid",
      questionId: null,
      numQuestions: 1,
      timeLimitMin: 20,
    },
  ],
};

export const handlers = [
  http.get(`${API}/presets`, () => HttpResponse.json(presets)),
  http.get(`${API}/drills`, () => HttpResponse.json(drills)),
  http.get(`${API}/config`, () => HttpResponse.json(appConfig)),
  http.get(`${API}/providers`, () => HttpResponse.json(providers)),
  http.get(`${API}/provider-keys`, () => HttpResponse.json([])),
  http.get(`${API}/resumes`, () => HttpResponse.json([])),
  http.get(`${API}/questions`, () => HttpResponse.json(questions)),
  http.get(`${API}/sessions`, () => HttpResponse.json([])),
];

export const server = setupServer(...handlers);

/** Build an SSE response body from (event, data) pairs, split into the given chunks. */
export function sseBody(events: [string, unknown][]): string {
  return events.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join("");
}
