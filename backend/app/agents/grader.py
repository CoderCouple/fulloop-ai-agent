"""Grader: final report. The model judges; arithmetic (weighted overall, hint penalties, verdict
bands) is done in code. Combines fulloop-python's pre-screen/coding evaluation dimensions with
preptor's coding feedback (hints, bugs, code quality, your solution vs ideal solutions)."""

from __future__ import annotations

import json

from ..llm.base import LLMProvider, Usage
from ..rubrics import QuestionOutcome, dimension_names, overall_score, rubric_text, verdict_for
from ..schemas import CodingDetails, DimensionScore, FollowUpReview, QuestionScore, Report, SolutionInfo, StarCoverage, StudyItem
from .common import UNTRUSTED_NOTE, structured
from .models import GraderOutput

SYSTEM = (
    "You are a fair, rigorous interview grader writing feedback for a candidate who is practicing. "
    "Base every judgment on evidence from the transcript, observations, evaluations and code. "
    "Be specific and actionable; quote or paraphrase evidence. " + UNTRUSTED_NOTE
)

PROMPT = """Grade this {type_label} interview for a {level} {role} ({mode} mode).

Rubric:
{rubric}

Dimensions to score (use exactly these names): {dims}
Custom metrics to score (use exactly these names, or return an empty list): {custom}

Plan (questions, expected answers, significance):
{plan}

Per-answer evaluations made during the interview:
{evaluations}

Interviewer observations:
{observations}

Hints used per question: {hints}
Questions skipped: {skipped}
{coding_context}

Transcript (timestamps in UTC):
{transcript}

Instructions:
- Score each dimension and custom metric 0-10 with feedback and 1-3 evidence items.
- Score every planned question 0-10 by question_id (before any hint penalty; skipped or never-reached questions score 0) with what went well, what to improve and a model answer outline.
- positives / negatives: 3-6 specific items each. study_plan: 3-6 topics with why.
- verdict: your hiring recommendation at this level.
- {coding_instructions}
- {resume_instructions}"""

RESUME_INSTRUCTIONS = (
    "For every question also return star (which of Situation, Task, Action — the candidate's OWN actions — and "
    "Result — a measurable outcome — the main answer covered, plus a one-sentence note) and follow_ups: each "
    "follow-up question the interviewer asked about it (from the transcript), with a one-sentence summary of the "
    "candidate's answer and a one-sentence assessment."
)

CODING_INSTRUCTIONS = (
    "coding: bugs_found (count of real bugs found during the interview), code_quality (one sentence), "
    "your_solution (analyze the candidate's final code: approach, complexity, pros/cons; include their code), "
    "and other_solutions with 1-2 ideal solutions in the candidate's language with code, complexity, pros and cons."
)


async def grade(
    provider: LLMProvider,
    *,
    session,
    plan: dict,
    transcript: list[dict],
    evaluations: list[dict],
    observations: list[dict],
    custom_metrics: list[dict] | None,
    code_snapshots: list[dict],
    skipped: set[str],
) -> tuple[Report, Usage]:
    is_coding = session.interview_type == "coding"
    coding_context = ""
    if is_coding:
        runs = [{k: s[k] for k in ("created_at", "exit_code", "stdout", "stderr")} for s in code_snapshots[-5:]]
        coding_context = (
            f"Candidate's final code ({session.code_language}):\n```\n{(session.code or '(none)')[:12000]}\n```\n"
            f"Recent runs: {json.dumps(runs, default=str)[:6000]}"
        )
    prompt = PROMPT.format(
        type_label=session.interview_type.replace("_", " "),
        level=session.level,
        role=session.role,
        mode=session.mode,
        rubric=rubric_text(session.interview_type, session.level, custom_metrics),
        dims=", ".join(dimension_names(session.interview_type)),
        custom=", ".join(m["name"] for m in custom_metrics or []) or "(none)",
        plan=json.dumps([{k: q.get(k) for k in ("id", "title", "expected_answer", "significance_factor")} for q in plan["questions"]]),
        evaluations=json.dumps(evaluations, default=str)[:20000],
        observations=json.dumps(observations, default=str)[:12000],
        hints=json.dumps(session.hints or {}),
        skipped=", ".join(sorted(skipped)) or "none",
        coding_context=coding_context,
        transcript="\n".join(f"[{m['at']}] {m['who']}: {m['text']}" for m in transcript)[:60000],
        coding_instructions=CODING_INSTRUCTIONS if is_coding else "coding: null.",
        resume_instructions=RESUME_INSTRUCTIONS if session.interview_type == "resume_jd" else "Leave star null and follow_ups empty for every question.",
    )
    out, usage = await structured(provider, SYSTEM, prompt, GraderOutput, "thorough")
    return build_report(session, plan, out, skipped), usage


def build_report(session, plan: dict, out: GraderOutput, skipped: set[str]) -> Report:
    graded = {q.question_id: q for q in out.questions}
    outcomes: list[QuestionOutcome] = []
    question_scores: list[QuestionScore] = []
    for q in plan["questions"]:
        g = graded.get(q["id"])
        hints = int((session.hints or {}).get(q["id"], 0))
        outcome = QuestionOutcome(
            question_id=q["id"],
            significance=float(q.get("significance_factor", 1.0)),
            score=max(0.0, min(10.0, g.score if g else 0.0)),
            hints=hints,
            skipped=q["id"] in skipped,
        )
        outcomes.append(outcome)
        question_scores.append(
            QuestionScore(
                question_id=q["id"],
                title=q.get("title", q["id"]),
                significance_factor=outcome.significance,
                score=round(outcome.score, 1),
                hints_used=hints,
                what_went_well=g.what_went_well if g else "",
                what_to_improve=g.what_to_improve if g else ("Skipped." if outcome.skipped else "Not reached."),
                model_answer_outline=g.model_answer_outline if g else q.get("expected_answer", ""),
                star=StarCoverage(**g.star.model_dump()) if g and g.star and session.interview_type == "resume_jd" else None,
                follow_ups=[FollowUpReview(**f.model_dump()) for f in g.follow_ups] if g and session.interview_type == "resume_jd" else [],
            )
        )
    overall = overall_score(outcomes, session.mode)
    allowed = set(dimension_names(session.interview_type))

    def dim(d) -> DimensionScore:
        return DimensionScore(name=d.name, score=round(max(0.0, min(10.0, d.score)), 1), feedback=d.feedback, evidence=d.evidence[:3])

    coding = None
    if session.interview_type == "coding" and out.coding:
        sol = lambda s: SolutionInfo(**s.model_dump()) if s else None  # noqa: E731
        coding = CodingDetails(
            hints_needed=sum(int(v) for v in (session.hints or {}).values()),
            bugs_found=max(0, out.coding.bugs_found),
            code_quality=out.coding.code_quality,
            your_solution=sol(out.coding.your_solution),
            other_solutions=[sol(s) for s in out.coding.other_solutions[:2]],
        )
    return Report(
        overall_score=overall,
        verdict=verdict_for(overall, out.verdict),
        summary=out.summary,
        dimensions=[dim(d) for d in out.dimensions if d.name in allowed],
        custom_metrics=[dim(d) for d in out.custom_metrics],
        question_wise_scores=question_scores,
        positives=out.positives[:6],
        negatives=out.negatives[:6],
        study_plan=[StudyItem(**s.model_dump()) for s in out.study_plan[:6]],
        coding=coding,
    )
