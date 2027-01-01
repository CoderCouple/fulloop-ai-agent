// API contract — mirrors backend/app/schemas.py (camelCase on the wire).
// Planned: generate from the backend's OpenAPI schema in CI (openapi-typescript).

export type InterviewType = "coding" | "system_design" | "resume_jd";
export type Mode = "mock" | "practice";
export type Level = "junior" | "mid" | "senior" | "staff";
export type SessionStatus = "preparing" | "in_progress" | "wrapping_up" | "grading" | "completed" | "failed";
export type CodingPhase = "questioning" | "solving" | "coding" | "debugging" | "evaluating" | "solution";
export type Language = "python" | "javascript" | "typescript" | "java" | "cpp" | "go";
export type Verdict = "strong_hire" | "hire" | "lean_hire" | "lean_no_hire" | "no_hire";
export type AuthMode = "supabase" | "none";

// ---------- auth / config ----------

export interface MeResponse {
  authMode: AuthMode;
  userId: string;
  email?: string | null;
  /** May open the admin cost dashboard (always true for the local user in AUTH_MODE=none). */
  isAdmin?: boolean;
}

export interface ProviderInfo {
  name: string;
  label: string;
  /** A usable key exists for this user (their own or the server's). */
  configured: boolean;
  defaultModel: string | null;
  toolCalling: boolean;
  note?: string | null;
  /** Whose key sessions use: the user's own, the server's, none, or "local" (Ollama, no key needed). */
  source?: "user" | "server" | "local" | null;
  /** Masked hint of the user's own key, e.g. "sk-ant-…a1b2". */
  keyHint?: string | null;
  supportsUserKeys?: boolean;
  /** Installed models, for local providers (Ollama). */
  models?: string[] | null;
  /** With source "server": free interviews this user has left on the server's key (null = no limit). */
  freeSessionsLeft?: number | null;
}

/** A user's stored provider API key. The key itself is never returned by the API. */
export interface ProviderKey {
  provider: string;
  label: string;
  keyHint: string;
  model: string | null;
  createdAt: string;
  updatedAt: string;
  lastVerifiedAt: string | null;
}

export interface ProviderKeyIn {
  apiKey: string;
  model?: string | null;
}

export interface ProviderKeyTestResult {
  ok: boolean;
  message: string;
}

export interface AppConfig {
  authMode: AuthMode;
  supabaseUrl: string | null;
  supabaseAnonKey: string | null;
  sandboxEnabled: boolean;
  languages: Language[];
  defaultProvider: string;
  interviewTypes: InterviewType[];
  maxUploadMb: number;
  allowUserKeys?: boolean;
  allowServerKeys?: boolean;
  /** "local" = Whisper + Kokoro on the server; "elevenlabs" = ElevenLabs via the server; "browser" = the browser's own speech APIs. */
  speechMode?: "browser" | "local" | "elevenlabs";
}

// ---------- ingest ----------

export interface IngestResponse {
  text: string;
  chars: number;
  truncated: boolean;
}

// ---------- saved résumés ----------

/** A saved résumé in the list (the text is only returned by GET /resumes/{id}). */
export interface SavedResumeSummary {
  id: string;
  name: string;
  chars: number;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface SavedResume extends SavedResumeSummary {
  text: string;
  /** Set on upload when the extracted text was cut to the limit. */
  truncated?: boolean;
}

// ---------- questions ----------

export interface QuestionSummary {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topics: string[];
}

export interface PublicQuestion {
  id: string;
  index: number;
  total: number;
  title: string;
  promptMarkdown: string;
  difficulty?: string | null;
  starterCode: Partial<Record<Language, string>>;
}

// ---------- sessions ----------

export interface SessionCreate {
  interviewType: InterviewType;
  mode?: Mode;
  role?: string;
  level?: Level;
  focus?: string | null;
  numQuestions?: number | null;
  timeLimitMin?: number;
  language?: Language | null;
  questionId?: string | null;
  resumeText?: string | null;
  jdText?: string | null;
  provider?: string | null;
  model?: string | null;
  presetId?: string | null;
  companyId?: string | null;
}

export interface SessionCreated {
  id: string;
  status: SessionStatus;
}

export interface Progress {
  current: number;
  total: number;
  phase?: CodingPhase | null;
  hintsUsed: number;
  elapsedS: number;
  timeLimitS: number;
  /** Resume & JD rounds: follow-ups asked on the current question. */
  followUps?: number;
  followUpsRequired?: number | null;
}

/** STAR coverage of a behavioural / resume answer. */
export interface StarCoverage {
  situation: boolean;
  task: boolean;
  action: boolean;
  result: boolean;
  note: string;
}

export interface FollowUp {
  question: string;
  answerSummary: string;
  assessment: string;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  hasAttachment?: boolean;
}

export interface CoachNote {
  questionId: string;
  score: number;
  covered: string[];
  gaps: string[];
  tip: string;
  star?: StarCoverage | null;
}

export interface RunRequest {
  language: Language;
  code: string;
  stdin?: string;
}

export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timeMs: number;
  timedOut: boolean;
  compileError?: string | null;
}

export interface CodeState {
  language: Language;
  code: string;
}

export interface SessionSummary {
  id: string;
  createdAt: string;
  interviewType: InterviewType;
  mode: Mode;
  role: string;
  level: Level;
  status: SessionStatus;
  provider: string;
  model: string;
  overallScore?: number | null;
  verdict?: Verdict | null;
  costUsd?: number | null;
  presetId?: string | null;
  companyId?: string | null;
}

export interface SessionDetail extends SessionSummary {
  focus: string | null;
  language: Language | null;
  timeLimitMin: number;
  startedAt: string | null;
  endedAt: string | null;
  error?: string | null;
  progress: Progress;
  messages: ChatMessage[];
  currentQuestion: PublicQuestion | null;
  code: CodeState | null;
  lastRun: RunResult | null;
  coachNotes: CoachNote[];
  resumeAnalysis: ResumeAnalysis | null;
  report: Report | null;
}

export interface Attachment {
  type: "image";
  mediaType: "image/png" | "image/jpeg";
  dataBase64: string;
}

export interface TurnRequest {
  content?: string | null;
  action?: "start" | "hint" | "skip" | null;
  attachments?: Attachment[];
}

// ---------- presets ----------

export interface Preset {
  id: string;
  label: string;
  description: string;
  interviewTypes: InterviewType[];
  level: Level | null;
  focus: string | null;
  numQuestions: number | null;
  timeLimitMin: number | null;
  style: string;
}

// ---------- company interview sets ----------

/** How a company set runs one interview type. */
export interface CompanyRound {
  interviewType: InterviewType;
  style: string;
  focus: string | null;
  numQuestions: number | null;
  timeLimitMin: number | null;
  preferredQuestionIds: string[];
}

/** Modelled on publicly described interview formats; not affiliated with the company. */
export interface Company {
  id: string;
  name: string;
  description: string;
  interviewTypes: InterviewType[];
  level: Level | null;
  values: string[];
  rounds: CompanyRound[];
  disclaimer: string;
}

// ---------- drills ----------

export interface WeakTopic {
  topic: string;
  dimension: string | null;
  interviewType: InterviewType;
  avgScore: number;
  occurrences: number;
  lastSeen: string;
}

export interface DrillSuggestion {
  title: string;
  reason: string;
  interviewType: InterviewType;
  focus: string;
  level: Level;
  questionId: string | null;
  numQuestions: number;
  timeLimitMin: number;
}

export interface DrillsResponse {
  weakTopics: WeakTopic[];
  suggestions: DrillSuggestion[];
}

// ---------- resume analysis ----------

export interface WorkExperience {
  company: string;
  jobTitle: string;
  dates: string;
  responsibilities: string[];
}

export interface ResumeDetails {
  university: string;
  highestDegree: string;
  courses: string[];
  yearsOfWorkExperience: number;
  yearsOfRelevantWorkExperience: number;
  workExperience: WorkExperience[];
  topSkills: string[];
  certifications: string[];
}

export interface ScoredSection {
  score: number;
  summary: string;
}

export interface ResumeAnalysis {
  details: ResumeDetails;
  relevanceToJd?: ScoredSection | null;
  workExperience: ScoredSection;
  education: ScoredSection;
  certifications: ScoredSection;
  overall: ScoredSection;
  positives: string[];
  negatives: string[];
}

// ---------- report ----------

export interface DimensionScore {
  name: string;
  score: number;
  feedback: string;
  evidence: string[];
}

export interface QuestionScore {
  questionId: string;
  title: string;
  significanceFactor: number;
  score: number;
  hintsUsed: number;
  whatWentWell: string;
  whatToImprove: string;
  modelAnswerOutline: string;
  star?: StarCoverage | null;
  followUps?: FollowUp[];
}

export interface SolutionInfo {
  title: string;
  approach: string;
  language: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros: string[];
  cons: string[];
}

export interface CodingDetails {
  hintsNeeded: number;
  bugsFound: number;
  codeQuality: string;
  yourSolution?: SolutionInfo | null;
  otherSolutions: SolutionInfo[];
}

export interface StudyItem {
  topic: string;
  why: string;
}

export interface Report {
  overallScore: number;
  verdict: Verdict;
  summary: string;
  dimensions: DimensionScore[];
  customMetrics: DimensionScore[];
  questionWiseScores: QuestionScore[];
  positives: string[];
  negatives: string[];
  studyPlan: StudyItem[];
  coding?: CodingDetails | null;
}

// ---------- SSE events (BACKEND_DESIGN §7.1) ----------

export interface SSEStatus {
  phase: string;
  message: string;
}
export interface SSEDelta {
  text: string;
}
export interface SSETool {
  name: string;
  summary: string;
}
export interface SSEDone {
  messageId: number | null;
  status: SessionStatus;
}
export interface SSEErrorPayload {
  code: string;
  message: string;
}

export type StreamEvent =
  | { event: "status"; data: SSEStatus }
  | { event: "delta"; data: SSEDelta }
  | { event: "tool"; data: SSETool }
  | { event: "progress"; data: Progress }
  | { event: "question"; data: PublicQuestion }
  | { event: "coach"; data: CoachNote }
  | { event: "done"; data: SSEDone }
  | { event: "error"; data: SSEErrorPayload };

export interface ApiErrorBody {
  error: { code: string; message: string };
}

// ---------- admin: cost dashboard ----------

export interface AdminCostTotals {
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  sessions: number;
  activeUsers: number;
}

export interface AdminDailyCost {
  /** UTC day, YYYY-MM-DD. */
  date: string;
  costUsd: number;
  sessions: number;
}

export interface AdminModelCost {
  provider: string;
  model: string;
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  sessions: number;
  /** Model calls (tool calls excluded). */
  calls: number;
}

/** Per agent. Cost is estimated from tokens at the session model's price. */
export interface AdminAgentCost {
  agent: string;
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  calls: number;
  errors: number;
}

export interface AdminUserCost {
  userId: string;
  /** Only known for the signed-in admin (emails aren't stored). */
  email?: string | null;
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  sessions: number;
  lastActiveAt: string;
}

/** Spend across all users for sessions created in the last `days` UTC days (today included). */
export interface AdminCosts {
  days: number;
  since: string;
  totals: AdminCostTotals;
  daily: AdminDailyCost[];
  byModel: AdminModelCost[];
  byAgent: AdminAgentCost[];
  topUsers: AdminUserCost[];
}
