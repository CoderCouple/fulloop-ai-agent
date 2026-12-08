"""Rubric dimensions, level anchors and the scoring math done in code (never by the model)."""

from __future__ import annotations

from dataclasses import dataclass

DIMENSIONS: dict[str, list[tuple[str, str]]] = {
    # name, what it measures (names kept from fulloop-python / preptor where they existed)
    "coding": [
        ("problemUnderstanding", "Clarifies requirements, constraints and edge cases before solving."),
        ("problemSolving", "Finds a correct approach, reasons about alternatives, responds well to hints."),
        ("coding", "Writes correct, idiomatic, readable code."),
        ("debugging", "Tests the code, finds and fixes bugs methodically."),
        ("optimization", "Analyzes time/space complexity and improves a suboptimal solution."),
        ("timeManagement", "Moves through the phases at a reasonable pace."),
        ("communication", "Explains thinking clearly while working."),
    ],
    "system_design": [
        ("requirementsGathering", "Clarifies functional and non-functional requirements and scope."),
        ("estimation", "Makes reasonable capacity, traffic and storage estimates."),
        ("highLevelDesign", "Proposes a coherent architecture with clear components and data flow."),
        ("dataModeling", "Chooses suitable storage, schemas, partitioning and access patterns."),
        ("scalabilityReliability", "Addresses bottlenecks, failure modes, consistency and caching."),
        ("tradeOffReasoning", "Justifies choices and compares alternatives explicitly."),
        ("communication", "Drives the discussion in a structured, clear way."),
    ],
    "resume_jd": [
        ("subjectMatterExpertise", "Depth of knowledge in the technologies and domains claimed."),
        ("primarySkillLevel", "Proficiency in the main skill the role needs."),
        ("resumeAuthenticity", "Answers are specific and consistent with the claimed experience."),
        ("conceptClarity", "Explains underlying concepts accurately, not just buzzwords."),
        ("communication", "Structured answers (situation, actions, results), clear ownership."),
        ("starStructure", "Answers follow Situation, Task, Action, Result, with the candidate's own actions and a measurable result."),
    ],
}

LEVEL_ANCHORS = {
    "junior": "Junior (0-2 yrs): a 7 means solid fundamentals with some guidance; don't expect deep system trade-offs.",
    "mid": "Mid (2-5 yrs): a 7 means independent, correct work with good reasoning and little guidance.",
    "senior": "Senior (5-10 yrs): a 7 means strong, efficient solutions, proactive edge cases and clear trade-offs; heavy hinting caps scores at 5.",
    "staff": "Staff (10+ yrs): a 7 means drives ambiguity, anticipates scale and org concerns, and teaches while explaining; average answers score 5 or below.",
}

DEFAULT_QUESTION_COUNT = {"coding": 2, "system_design": 1, "resume_jd": 6}

CODING_PHASES = ["questioning", "solving", "coding", "debugging", "evaluating", "solution"]

HINT_PENALTY = {"mock": 0.5, "practice": 0.25}
MAX_HINTS = {"mock": 2, "practice": 3}


def dimension_names(interview_type: str) -> list[str]:
    return [d for d, _ in DIMENSIONS[interview_type]]


def rubric_text(interview_type: str, level: str, custom_metrics: list[dict] | None = None) -> str:
    lines = [f"- {name}: {desc}" for name, desc in DIMENSIONS[interview_type]]
    for m in custom_metrics or []:
        lines.append(f"- {m['name']} (custom, from the job description): {m.get('description', '')}")
    return "\n".join(lines) + f"\n\nCalibration: {LEVEL_ANCHORS[level]}"


@dataclass
class QuestionOutcome:
    question_id: str
    significance: float
    score: float  # model's 0-10 score before penalties
    hints: int
    skipped: bool


def adjusted_score(q: QuestionOutcome, mode: str) -> float:
    if q.skipped:
        return 0.0
    return max(0.0, min(10.0, q.score - HINT_PENALTY[mode] * q.hints))


def overall_score(questions: list[QuestionOutcome], mode: str) -> float:
    """Significance-weighted average (fulloop-python's significanceFactor), rounded to 0.1."""
    total_w = sum(q.significance for q in questions)
    if total_w <= 0:
        return 0.0
    return round(sum(adjusted_score(q, mode) * q.significance for q in questions) / total_w, 1)


_BANDS = [(8.5, "strong_hire"), (7.0, "hire"), (5.5, "lean_hire"), (4.0, "lean_no_hire")]
_ORDER = ["no_hire", "lean_no_hire", "lean_hire", "hire", "strong_hire"]


def verdict_for(score: float, model_verdict: str | None = None) -> str:
    """Verdict from score bands; the model may lower it (never raise it)."""
    band = next((v for threshold, v in _BANDS if score >= threshold), "no_hire")
    if model_verdict in _ORDER and _ORDER.index(model_verdict) < _ORDER.index(band):
        return model_verdict
    return band


def resume_relevance(years_experience: float, skills: float, experience: float, education_certs: float, major_area: float) -> float:
    """Relevance-to-JD rating with fulloop-python's weights per experience band (0-10, 2 decimals)."""
    if years_experience <= 0:
        w = (1.0, 0.75, 1.0, 1.25)  # fresh
    elif years_experience <= 3:
        w = (0.75, 1.25, 0.75, 1.25)  # junior
    else:
        w = (1.25, 1.25, 0.25, 1.25)  # senior
    raw = (w[0] * skills + w[1] * experience + w[2] * education_certs + w[3] * major_area) / 4
    return round(max(0.0, min(10.0, raw)), 2)
