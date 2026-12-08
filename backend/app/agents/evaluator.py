"""Evaluator: scores each substantive answer as the interview runs (from fulloop-python's
per-question pre-screen scoring). Feeds the Interviewer (get_evaluator_notes), the practice-mode
coach panel, and the Grader."""

from __future__ import annotations

import json

from ..llm.base import LLMProvider, Usage
from ..rubrics import rubric_text
from .common import UNTRUSTED_NOTE, structured, tagged
from .models import AnswerEvaluation

SYSTEM = "You are an expert interview evaluator. Judge only what the candidate actually said or wrote. " + UNTRUSTED_NOTE

PROMPT = """Assess the candidate's latest answer to the current interview question, in the context of the conversation on this question so far.

Question {qid}: {title}
{prompt}

What a strong answer includes (hidden notes): {expected}

Rubric:
{rubric}

Conversation on this question (most recent last):
{exchange}

{code}

Return:
- partial_score: 0-10 for this question so far, calibrated to the level.
- dimension_signals: specific evidence per rubric dimension you saw (only where there is evidence).
- covered / gaps: what the answer covered and what's still missing versus a strong answer.
- suggested_follow_up: one probing question the interviewer could ask next.
- authenticity_flags: signs the answer doesn't match claimed experience (empty if none).
- coach_tip: one actionable sentence addressed to the candidate.
- star: {star_instruction}"""


async def assess(
    provider: LLMProvider,
    *,
    session,
    question: dict,
    exchange: list[tuple[str, str]],
    custom_metrics: list[dict] | None,
    code: str | None,
) -> tuple[AnswerEvaluation, Usage]:
    convo = "\n".join(
        f"{'Interviewer' if role == 'assistant' else 'Candidate'}: " + (text if role == "assistant" else tagged("candidate_answer", text))
        for role, text in exchange[-12:]
    )
    prompt = PROMPT.format(
        qid=question["id"],
        title=question.get("title", ""),
        prompt=question.get("prompt", ""),
        expected=question.get("expected_answer", ""),
        rubric=rubric_text(session.interview_type, session.level, custom_metrics),
        exchange=convo,
        star_instruction=(
            "for this resume/JD round, mark which STAR parts the answer covers (situation, task, action with the "
            "candidate's OWN actions, result with a measurable outcome) and add a one-sentence note on what's missing or strong."
            if session.interview_type == "resume_jd"
            else "null (not a resume/JD round)."
        ),
        code=f"Candidate's current code ({session.code_language}):\n```\n{code[:8000]}\n```" if code else "",
    )
    out, usage = await structured(provider, SYSTEM, prompt, AnswerEvaluation, "fast")
    out.question_id = question["id"]
    out.partial_score = max(0.0, min(10.0, out.partial_score))
    if session.interview_type != "resume_jd":
        out.star = None
    return out, usage


def to_coach_note(ev: dict) -> dict:
    return {
        "question_id": ev["question_id"],
        "score": ev["partial_score"],
        "covered": ev.get("covered", []),
        "gaps": ev.get("gaps", []),
        "tip": ev.get("coach_tip", ""),
        "star": ev.get("star"),
    }


def notes_for_interviewer(ev: dict | None) -> str:
    if not ev:
        return json.dumps({"note": "No evaluation yet for this question."})
    return json.dumps({k: ev.get(k) for k in ("partial_score", "covered", "gaps", "suggested_follow_up", "authenticity_flags")})
