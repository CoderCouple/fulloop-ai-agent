"""Resume Analyst: parse the resume, score its sections in parallel, then summarize.

Adapted from fulloop-python's resumeReview (parse + relevance/work/education/certification scorers
+ overall), rewritten for candidate self-practice: feedback is addressed to the candidate and the
employer-prestige heuristic is dropped. The relevance score is computed in code with fulloop's
experience-band weights.
"""

from __future__ import annotations

import asyncio

from ..llm.base import LLMProvider, Usage
from ..rubrics import resume_relevance
from ..schemas import ResumeAnalysis, ResumeDetails, ScoredSection, WorkExperience
from .common import UNTRUSTED_NOTE, structured, tagged
from .models import OverallResume, ParsedResume, RelevanceSubscores, SectionScore

SYSTEM = (
    "You are an experienced software engineering hiring manager helping a candidate prepare for "
    "interviews. Be objective, specific and concise. " + UNTRUSTED_NOTE
)

PARSE_PROMPT = """Parse this resume into the requested structure. Do NOT extract the candidate's name, email, phone or address.
- years_of_work_experience: total professional experience in years, rounded to 2 decimals (compute carefully from the dates; exclude internships only if clearly part-time).
- years_of_relevant_work_experience: the part of that experience relevant to the job description (equal to total if no JD).
- work_experience: each role with company, job title, dates and key responsibilities.
- Use empty strings/lists when something is absent.

{resume}

{jd}"""

RELEVANCE_PROMPT = """Rate how well this candidate matches the job description, each on a 1-10 scale:
- skills_match: JD's essential skills vs skills demonstrated (lower for missing key skills).
- experience_match: relevance of past roles, responsibilities, achievements and duration to the JD.
- education_certifications_match: degree and certification relevance.
- major_area_match: alignment of the candidate's primary work area with the JD's (direct = high, partial overlap = mid, minimal = low).
Then a one-sentence summary for the candidate.

Candidate (parsed): {details}

{jd}"""

SECTION_PROMPTS = {
    "work_experience": "Rate the WORK EXPERIENCE section only (1-10) for the target role ({role}, {level} level): relevance of responsibilities, depth (tenure, task complexity, progression), and seniority fit. Internship-only experience rates low for senior roles. Ignore education. Do not judge employers by brand. One-sentence summary addressed to the candidate.",
    "education": "Rate the EDUCATION section only (1-10) for the target role ({role}, {level} level): degree level and field relevance, relevant coursework. Experience matters more than education for senior roles, so keep this rating about education quality and relevance. One-sentence summary addressed to the candidate.",
    "certifications": "Rate the CERTIFICATIONS only (1-10) for the target role ({role}, {level} level): relevance and recognition. If there are none, rate 0 and say so. One-sentence summary addressed to the candidate.",
}

OVERALL_PROMPT = """Give an overall resume rating (0-10) for the target role ({role}, {level} level), with a one-line reason, and concrete positives and negatives the candidate can act on (e.g. "quantify impact in the payments migration bullet").

Section results: {sections}

{jd}"""


async def analyze(provider: LLMProvider, resume_text: str, jd_text: str | None, role: str, level: str) -> tuple[ResumeAnalysis, Usage]:
    jd = tagged("job_description", jd_text)
    parsed, usage = await structured(provider, SYSTEM, PARSE_PROMPT.format(resume=tagged("resume", resume_text), jd=jd), ParsedResume, "balanced")
    details_json = parsed.model_dump_json()

    async def section(name: str) -> tuple[str, SectionScore, Usage]:
        prompt = SECTION_PROMPTS[name].format(role=role, level=level) + f"\n\nCandidate (parsed): {details_json}"
        out, u = await structured(provider, SYSTEM, prompt, SectionScore, "fast")
        return name, out, u

    tasks = [section(n) for n in SECTION_PROMPTS]
    relevance_task = (
        structured(provider, SYSTEM, RELEVANCE_PROMPT.format(details=details_json, jd=jd), RelevanceSubscores, "balanced")
        if jd_text
        else None
    )
    results = await asyncio.gather(*tasks, *( [relevance_task] if relevance_task else [] ))

    sections: dict[str, ScoredSection] = {}
    for name, out, u in results[: len(tasks)]:
        sections[name] = ScoredSection(score=_clamp(out.score), summary=out.summary)
        usage = usage + u
    relevance: ScoredSection | None = None
    if relevance_task:
        sub, u = results[len(tasks)]
        usage = usage + u
        score = resume_relevance(
            parsed.years_of_work_experience, sub.skills_match, sub.experience_match, sub.education_certifications_match, sub.major_area_match
        )
        relevance = ScoredSection(score=score, summary=sub.summary)

    section_summary = {k: v.model_dump() for k, v in sections.items()} | ({"relevance_to_jd": relevance.model_dump()} if relevance else {})
    overall, u = await structured(
        provider, SYSTEM, OVERALL_PROMPT.format(role=role, level=level, sections=section_summary, jd=jd), OverallResume, "balanced"
    )
    usage = usage + u

    details = ResumeDetails(
        university=parsed.university,
        highest_degree=parsed.highest_degree,
        courses=parsed.courses,
        years_of_work_experience=parsed.years_of_work_experience,
        years_of_relevant_work_experience=parsed.years_of_relevant_work_experience,
        work_experience=[WorkExperience(**w.model_dump()) for w in parsed.work_experience],
        top_skills=parsed.top_skills,
        certifications=parsed.certifications,
    )
    return (
        ResumeAnalysis(
            details=details,
            relevance_to_jd=relevance,
            work_experience=sections["work_experience"],
            education=sections["education"],
            certifications=sections["certifications"],
            overall=ScoredSection(score=_clamp(overall.overall_score), summary=overall.reason),
            positives=overall.positives,
            negatives=overall.negatives,
        ),
        usage,
    )


def _clamp(x: float) -> float:
    return round(max(0.0, min(10.0, x)), 2)
