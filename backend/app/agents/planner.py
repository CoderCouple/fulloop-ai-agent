"""Planner: builds the hidden interview plan.

Coding rounds use the curated bank (known starter code and tests). Other rounds are generated,
following fulloop-python's question rules: technical, tailored to resume + JD, tagged, with a
significance factor (0.25-2), asked directly without restating the candidate's history.
"""

from __future__ import annotations

from ..llm.base import LLMProvider, Usage
from ..question_bank import pick_questions
from ..rubrics import dimension_names
from .common import UNTRUSTED_NOTE, structured, tagged
from .models import InterviewPlan

SYSTEM = "You are a senior engineering interviewer designing a realistic interview. " + UNTRUSTED_NOTE

SYSTEM_DESIGN_PROMPT = """Design a system design interview for a {level} {role}. Focus areas: {focus}.
Plan {n} main problem(s). For each, write the prompt the candidate sees (the product to design and any initial constraints, in markdown), and in expected_answer outline what a strong {level} answer covers across: requirements, estimates, API, data model, high-level architecture, a deep dive, scaling/reliability and trade-offs.
hint_ladder: 3 hints from a gentle nudge to near-solution (e.g. "what are the read/write ratios?").
follow_ups: 4-6 probing questions (bottlenecks, failure modes, consistency, cost).
rubric_focus must use these dimension names: {dims}.
significance_factor: 1 unless one problem is clearly more important.
Use ids q1, q2, ... and give a short friendly opening line.

{jd}"""

RESUME_JD_PROMPT = """Design a technical screening interview for a {level} {role}, tailored to this candidate's resume and the job description. Focus areas: {focus}.
Plan {n} questions:
- Probe the candidate's real tools, technologies, projects, architecture and technical decisions from their experience (most weight).
- Cover the JD's key skills and experience, including 1-2 questions on JD requirements the resume doesn't show (gap probes).
- Questions must be technical, direct, concise and humane. Ask directly; don't restate the candidate's own history back to them.
  Wrong: "You implemented HLS with FairPlay in a media app. Could you explain how you integrated them?"
  Right: "How did you integrate HLS with FairPlay to protect content?"
- Don't mention the hiring company's name.
Phrase experience questions so they invite a STAR answer (Situation, Task, Action, Result).
For each question: tags (skill/type), significance_factor (0.25-2; 1 standard, higher for central JD skills), expected_answer (what a strong answer includes, written as what a strong Situation, Task, Action and Result look like for this question), a 3-step hint_ladder, and 3-4 follow_ups: specific probes on the candidate's actual decisions, what THEY did versus the team, metrics and impact, trade-offs and alternatives they rejected, what failed or what they'd change, and authenticity checks on the technologies they claim.
rubric_focus must use these dimension names: {dims}.
Use ids q1, q2, ... and give a short friendly opening line.

Candidate resume summary: {resume}

{jd}"""


def _bank_plan(level: str, focus: str | None, n: int, question_id: str | None, favoured: list[str] | None = None) -> dict:
    questions = []
    for i, q in enumerate(pick_questions(level, focus, n, question_id, favoured), start=1):
        questions.append(
            {
                "id": f"q{i}",
                "bank_id": q.id,
                "title": q.title,
                "prompt": q.prompt,
                "difficulty": q.difficulty,
                "tags": q.topics,
                "significance_factor": 1.0 if q.difficulty == "easy" else 1.5,
                "rubric_focus": ["problemSolving", "coding", "optimization"],
                "expected_answer": q.expected_approach,
                "hint_ladder": q.hint_ladder,
                "follow_ups": q.follow_ups,
                "warmups": q.warmups,
                "starter_code": q.starter_code,
                "ideal_time_complexity": q.ideal_time_complexity,
                "ideal_space_complexity": q.ideal_space_complexity,
            }
        )
    return {"opening": "Hi! Thanks for joining. We'll work through a coding problem together.", "questions": questions}


async def plan(
    provider: LLMProvider,
    *,
    interview_type: str,
    role: str,
    level: str,
    focus: str | None,
    num_questions: int,
    question_id: str | None,
    resume_summary: str | None,
    jd_text: str | None,
    style: str | None = None,
    company: str | None = None,
    preferred_question_ids: list[str] | None = None,
) -> tuple[dict, Usage]:
    if interview_type == "coding":
        return _bank_plan(level, focus, num_questions, question_id, preferred_question_ids), Usage()

    template = SYSTEM_DESIGN_PROMPT if interview_type == "system_design" else RESUME_JD_PROMPT
    prompt = template.format(
        level=level,
        role=role,
        focus=focus or "general",
        n=num_questions,
        dims=", ".join(dimension_names(interview_type)),
        resume=tagged("resume", resume_summary),
        jd=tagged("job_description", jd_text),
    )
    if style:
        prompt += f"\n\nInterview style to follow: {style}"
    if company:
        prompt += f"\n\nCompany interview format to model: {company}"
    out, usage = await structured(provider, SYSTEM, prompt, InterviewPlan, "thorough")
    questions = []
    for i, q in enumerate(out.questions[:num_questions], start=1):
        d = q.model_dump()
        d["id"] = f"q{i}"
        d["significance_factor"] = max(0.25, min(2.0, d["significance_factor"] or 1.0))
        d["hint_ladder"] = (d["hint_ladder"] + ["Think about the core trade-off here."] * 3)[:3]
        questions.append(d)
    if not questions:
        raise ValueError("Planner returned no questions")
    return {"opening": out.opening, "questions": questions}, usage
