"""Structured-output schemas for the specialist agents (internal; snake_case).

Kept flat and list-based (no free-form dicts) so every provider's schema-enforced output mode
accepts them.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Signal = Literal["positive", "negative", "neutral"]


# ---- Resume Analyst ----


class ParsedWork(BaseModel):
    company: str
    job_title: str
    dates: str
    responsibilities: list[str]


class ParsedResume(BaseModel):
    university: str
    highest_degree: str
    courses: list[str]
    years_of_work_experience: float
    years_of_relevant_work_experience: float
    work_experience: list[ParsedWork]
    top_skills: list[str]
    certifications: list[str]


class SectionScore(BaseModel):
    score: float = Field(description="0-10")
    summary: str = Field(description="one sentence")


class RelevanceSubscores(BaseModel):
    skills_match: float
    experience_match: float
    education_certifications_match: float
    major_area_match: float
    summary: str


class OverallResume(BaseModel):
    overall_score: float
    reason: str
    positives: list[str]
    negatives: list[str]


# ---- Metrics Designer ----


class CustomMetric(BaseModel):
    name: str = Field(description="short camelCase or one-word skill, e.g. kafka, ciCd")
    description: str


class CustomMetrics(BaseModel):
    metrics: list[CustomMetric] = Field(description="3 to 5 metrics")


# ---- Planner ----


class PlannedQuestion(BaseModel):
    id: str
    title: str
    prompt: str = Field(description="markdown shown to the candidate")
    difficulty: Literal["easy", "medium", "hard"]
    tags: list[str]
    significance_factor: float = Field(description="0.25 to 2; 1 is standard")
    rubric_focus: list[str]
    expected_answer: str = Field(description="notes for the interviewer/evaluator only")
    hint_ladder: list[str] = Field(description="exactly 3 hints, from gentle nudge to near-solution")
    follow_ups: list[str]


class InterviewPlan(BaseModel):
    opening: str
    questions: list[PlannedQuestion]


# ---- Evaluator ----


class DimensionSignal(BaseModel):
    dimension: str
    signal: Signal
    evidence: str


class StarCheck(BaseModel):
    situation: bool
    task: bool
    action: bool
    result: bool
    note: str = Field(description="one sentence on what's missing or strong")


class AnswerEvaluation(BaseModel):
    question_id: str
    partial_score: float = Field(description="0-10 for this question so far")
    dimension_signals: list[DimensionSignal]
    covered: list[str]
    gaps: list[str]
    suggested_follow_up: str
    authenticity_flags: list[str]
    coach_tip: str = Field(description="one actionable sentence for the candidate")
    star: StarCheck | None = Field(None, description="STAR coverage for resume/JD rounds; null otherwise")


# ---- Grader ----


class GradedDimension(BaseModel):
    name: str
    score: float
    feedback: str
    evidence: list[str]


class GradedFollowUp(BaseModel):
    question: str
    answer_summary: str
    assessment: str


class GradedQuestion(BaseModel):
    question_id: str
    score: float
    what_went_well: str
    what_to_improve: str
    model_answer_outline: str
    star: StarCheck | None = None  # resume/JD rounds only
    follow_ups: list[GradedFollowUp] = Field(default_factory=list)  # resume/JD rounds only


class GradedSolution(BaseModel):
    title: str
    approach: str
    language: str
    code: str
    time_complexity: str
    space_complexity: str
    pros: list[str]
    cons: list[str]


class GradedCoding(BaseModel):
    bugs_found: int
    code_quality: str
    your_solution: GradedSolution | None
    other_solutions: list[GradedSolution]


class StudyTopic(BaseModel):
    topic: str
    why: str


class GraderOutput(BaseModel):
    summary: str
    verdict: Literal["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"]
    dimensions: list[GradedDimension]
    custom_metrics: list[GradedDimension]
    questions: list[GradedQuestion]
    positives: list[str]
    negatives: list[str]
    study_plan: list[StudyTopic]
    coding: GradedCoding | None
