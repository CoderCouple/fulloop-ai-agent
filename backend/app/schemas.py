"""API contract between backend and frontend.

All JSON is camelCase on the wire (aliases); Python code uses snake_case.
The frontend's TypeScript types are generated from the OpenAPI schema built from these models.
"""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

InterviewType = Literal["coding", "system_design", "resume_jd"]
Mode = Literal["mock", "practice"]
Level = Literal["junior", "mid", "senior", "staff"]
SessionStatus = Literal["preparing", "in_progress", "wrapping_up", "grading", "completed", "failed"]
CodingPhase = Literal["questioning", "solving", "coding", "debugging", "evaluating", "solution"]
Language = Literal["python", "javascript", "typescript", "java", "cpp", "go"]
Verdict = Literal["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"]


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


# ---------- auth / config ----------


class MeResponse(ApiModel):
    auth_mode: Literal["supabase", "none"]
    user_id: str
    email: str | None = None
    is_admin: bool = False  # may open the admin cost dashboard


class ProviderInfo(ApiModel):
    name: str
    label: str
    configured: bool  # a usable key exists for this user (their own or the server's)
    default_model: str | None
    tool_calling: bool
    note: str | None = None
    source: Literal["user", "server", "local"] | None = None  # whose key sessions use; "local" needs none
    key_hint: str | None = None  # masked hint of the user's own key, e.g. "sk-ant-…a1b2"
    supports_user_keys: bool = False
    models: list[str] | None = None  # installed models, for local providers (Ollama)
    free_sessions_left: int | None = None  # with source "server": free interviews left (None = no limit)


class ProviderKey(ApiModel):
    """A user's stored provider key. The key itself is never returned."""

    provider: str
    label: str
    key_hint: str
    model: str | None
    created_at: datetime
    updated_at: datetime
    last_verified_at: datetime | None


class ProviderKeyIn(ApiModel):
    api_key: str = Field(min_length=10, max_length=400)
    model: str | None = Field(None, max_length=120)


class ProviderKeyTestResult(ApiModel):
    ok: bool
    message: str


class AppConfig(ApiModel):
    auth_mode: Literal["supabase", "none"]
    supabase_url: str | None
    supabase_anon_key: str | None
    sandbox_enabled: bool
    languages: list[Language]
    default_provider: str
    interview_types: list[InterviewType]
    max_upload_mb: int
    allow_user_keys: bool = True
    allow_server_keys: bool = True
    # "local" = Whisper + Kokoro on the server; "elevenlabs" = ElevenLabs, called from the server
    speech_mode: Literal["browser", "local", "elevenlabs"] = "browser"


class TranscribeResponse(ApiModel):
    text: str


class SynthesizeRequest(ApiModel):
    text: str = Field(..., min_length=1, max_length=4000)
    voice: str | None = Field(None, max_length=40, description="A Looper name (chip, cherry, olive, berry, poppy) or a voice id for the server's speech backend")
    speed: float = Field(1.0, ge=0.5, le=2.0)


class PublicStats(ApiModel):
    """Aggregate, anonymous usage counts for the marketing page."""

    interviews_completed: int
    interviews_started: int
    candidates: int
    questions_answered: int
    code_runs: int
    by_type: dict[str, int]


# ---------- ingest ----------


class IngestResponse(ApiModel):
    text: str
    chars: int
    truncated: bool


# ---------- saved résumés ----------


class SavedResumeSummary(ApiModel):
    """A saved résumé in the list. The text is only returned by GET /resumes/{id}."""

    id: str
    name: str
    chars: int
    created_at: datetime
    last_used_at: datetime | None


class SavedResume(SavedResumeSummary):
    text: str
    truncated: bool = False  # set on upload when the extracted text was cut to the limit


class SavedResumeRename(ApiModel):
    name: str = Field(min_length=1, max_length=200)


# ---------- questions (coding bank) ----------


class QuestionSummary(ApiModel):
    id: str
    title: str
    difficulty: Literal["easy", "medium", "hard"]
    topics: list[str]


class PublicQuestion(ApiModel):
    """What the candidate may see for the current question (never answers/tests/hints)."""

    id: str
    index: int  # 1-based position in the plan
    total: int
    title: str
    prompt_markdown: str
    difficulty: str | None = None
    starter_code: dict[str, str] = Field(default_factory=dict)  # language -> code


# ---------- sessions ----------


class SessionCreate(ApiModel):
    interview_type: InterviewType
    mode: Mode = "mock"
    role: str = Field("Software Engineer", max_length=200)
    level: Level = "mid"
    focus: str | None = Field(None, max_length=1000)
    num_questions: int | None = Field(None, ge=1, le=8)
    time_limit_min: int = Field(45, ge=5, le=180)
    language: Language | None = None  # coding rounds
    question_id: str | None = None  # coding: pick a specific bank question
    resume_text: str | None = None
    jd_text: str | None = None
    provider: str | None = None
    model: str | None = None
    preset_id: str | None = None  # unset fields take the preset's defaults
    company_id: str | None = None  # target company set; fills fields still unset after the preset


class SessionCreated(ApiModel):
    id: str
    status: SessionStatus


class Progress(ApiModel):
    current: int  # 1-based, 0 before the first question
    total: int
    phase: CodingPhase | None = None
    hints_used: int = 0
    elapsed_s: int = 0
    time_limit_s: int
    follow_ups: int = 0  # follow-ups answered on the current question (resume_jd)
    follow_ups_required: int | None = None  # minimum before moving on (resume_jd only)


class ChatMessage(ApiModel):
    id: int
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime
    has_attachment: bool = False


class StarCoverage(ApiModel):
    """Which STAR parts (Situation, Task, Action, Result) an answer covered."""

    situation: bool
    task: bool
    action: bool
    result: bool
    note: str


class CoachNote(ApiModel):
    question_id: str
    score: float
    covered: list[str]
    gaps: list[str]
    tip: str
    star: StarCoverage | None = None  # resume_jd rounds only


class RunRequest(ApiModel):
    language: Language
    code: str = Field(max_length=100_000)
    stdin: str = Field("", max_length=20_000)


class RunResult(ApiModel):
    stdout: str
    stderr: str
    exit_code: int | None
    time_ms: int
    timed_out: bool
    compile_error: str | None = None


class CodeState(ApiModel):
    language: Language
    code: str = Field(max_length=100_000)


class SessionSummary(ApiModel):
    id: str
    created_at: datetime
    interview_type: InterviewType
    mode: Mode
    role: str
    level: Level
    status: SessionStatus
    provider: str
    model: str
    overall_score: float | None = None
    verdict: Verdict | None = None
    cost_usd: float | None = None
    preset_id: str | None = None
    company_id: str | None = None


class SessionDetail(SessionSummary):
    focus: str | None
    language: Language | None
    time_limit_min: int
    started_at: datetime | None
    ended_at: datetime | None
    error: str | None = None
    progress: Progress
    messages: list[ChatMessage]
    current_question: PublicQuestion | None
    code: CodeState | None
    last_run: RunResult | None
    coach_notes: list[CoachNote]
    resume_analysis: ResumeAnalysis | None
    report: Report | None


class Attachment(ApiModel):
    """A diagram/whiteboard image sent with a turn (≤ 2.5 MB decoded)."""

    type: Literal["image"] = "image"
    media_type: Literal["image/png", "image/jpeg", "image/webp"]
    data_base64: str = Field(max_length=3_500_000)


class TurnRequest(ApiModel):
    content: str | None = Field(None, max_length=50_000)
    action: Literal["start", "hint", "skip"] | None = None
    attachments: list[Attachment] | None = Field(None, max_length=2)


# ---------- presets / drills ----------


class Preset(ApiModel):
    id: str
    label: str
    description: str
    interview_types: list[InterviewType]
    level: Level | None = None
    focus: str | None = None
    num_questions: int | None = None
    time_limit_min: int | None = None
    style: str


class CompanyRound(ApiModel):
    """How a company set runs one interview type."""

    interview_type: InterviewType
    style: str  # interviewer guidance: format, pacing, what is probed
    focus: str | None = None  # default focus topics (comma-separated)
    num_questions: int | None = None
    time_limit_min: int | None = None
    preferred_question_ids: list[str] = Field(default_factory=list)  # coding: bank ids to favour


class Company(ApiModel):
    """A company-specific interview set, modelled on publicly described interview formats."""

    id: str
    name: str
    description: str
    interview_types: list[InterviewType]
    level: Level | None = None  # suggested level, if the company typically hires at one
    values: list[str] = Field(default_factory=list)  # publicly stated values/principles the rounds probe
    rounds: list[CompanyRound]
    disclaimer: str


class WeakTopic(ApiModel):
    topic: str
    dimension: str | None = None
    interview_type: InterviewType
    avg_score: float
    occurrences: int
    last_seen: datetime


class DrillSuggestion(ApiModel):
    title: str
    reason: str
    interview_type: InterviewType
    focus: str
    level: Level
    question_id: str | None = None
    num_questions: int
    time_limit_min: int


class Drills(ApiModel):
    weak_topics: list[WeakTopic]
    suggestions: list[DrillSuggestion]


# ---------- resume analysis (ported from fulloop-python resumeReview) ----------


class WorkExperience(ApiModel):
    company: str
    job_title: str
    dates: str
    responsibilities: list[str]


class ResumeDetails(ApiModel):
    university: str = ""
    highest_degree: str = ""
    courses: list[str] = Field(default_factory=list)
    years_of_work_experience: float = 0
    years_of_relevant_work_experience: float = 0
    work_experience: list[WorkExperience] = Field(default_factory=list)
    top_skills: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)


class ScoredSection(ApiModel):
    score: float = Field(ge=0, le=10)
    summary: str


class ResumeAnalysis(ApiModel):
    details: ResumeDetails
    relevance_to_jd: ScoredSection | None = None
    work_experience: ScoredSection
    education: ScoredSection
    certifications: ScoredSection
    overall: ScoredSection
    positives: list[str]
    negatives: list[str]


# ---------- report (Grader output; fulloop-python + preptor feedback schemas) ----------


class DimensionScore(ApiModel):
    name: str
    score: float = Field(ge=0, le=10)
    feedback: str
    evidence: list[str] = Field(default_factory=list)


class FollowUpReview(ApiModel):
    question: str
    answer_summary: str
    assessment: str


class QuestionScore(ApiModel):
    question_id: str
    title: str
    significance_factor: float
    score: float = Field(ge=0, le=10)
    hints_used: int = 0
    what_went_well: str
    what_to_improve: str
    model_answer_outline: str
    star: StarCoverage | None = None  # resume_jd rounds only
    follow_ups: list[FollowUpReview] = Field(default_factory=list)  # resume_jd rounds only


class SolutionInfo(ApiModel):
    title: str
    approach: str
    language: str
    code: str
    time_complexity: str
    space_complexity: str
    pros: list[str]
    cons: list[str]


class CodingDetails(ApiModel):
    hints_needed: int
    bugs_found: int
    code_quality: str
    your_solution: SolutionInfo | None = None
    other_solutions: list[SolutionInfo] = Field(default_factory=list)


class StudyItem(ApiModel):
    topic: str
    why: str


class Report(ApiModel):
    overall_score: float
    verdict: Verdict
    summary: str
    dimensions: list[DimensionScore]
    custom_metrics: list[DimensionScore] = Field(default_factory=list)
    question_wise_scores: list[QuestionScore]
    positives: list[str]
    negatives: list[str]
    study_plan: list[StudyItem]
    coding: CodingDetails | None = None


SessionDetail.model_rebuild()


# ---------- SSE event payloads (documented for the frontend; sent as JSON in `data:`) ----------


class SSEStatus(ApiModel):
    phase: str  # analyzing_resume | designing_metrics | planning | interviewing | grading
    message: str


class SSEDelta(ApiModel):
    text: str


class SSETool(ApiModel):
    name: str
    summary: str


class SSEDone(ApiModel):
    message_id: int | None
    status: SessionStatus


class SSEError(ApiModel):
    code: str
    message: str


# ---------- admin: cost dashboard ----------


class AdminCostTotals(ApiModel):
    cost_usd: float
    input_tokens: int
    output_tokens: int
    sessions: int
    active_users: int


class AdminDailyCost(ApiModel):
    date: date  # UTC day the sessions were created
    cost_usd: float
    sessions: int


class AdminModelCost(ApiModel):
    provider: str
    model: str
    cost_usd: float
    input_tokens: int
    output_tokens: int
    sessions: int
    calls: int  # model calls (tool calls excluded)


class AdminAgentCost(ApiModel):
    """Per agent. Cost is estimated from tokens at the session model's price (steps don't store cost)."""

    agent: str
    cost_usd: float
    input_tokens: int
    output_tokens: int
    calls: int
    errors: int


class AdminUserCost(ApiModel):
    user_id: str
    email: str | None = None  # only known for the signed-in admin (emails aren't stored)
    cost_usd: float
    input_tokens: int
    output_tokens: int
    sessions: int
    last_active_at: datetime


class AdminCosts(ApiModel):
    """Spend across all users for sessions created in the last `days` days."""

    days: int
    since: datetime
    totals: AdminCostTotals
    daily: list[AdminDailyCost]
    by_model: list[AdminModelCost]
    by_agent: list[AdminAgentCost]
    top_users: list[AdminUserCost]
