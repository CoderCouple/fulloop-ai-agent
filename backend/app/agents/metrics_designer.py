"""Metrics Designer: JD → 3-5 custom evaluation metrics (from fulloop-python metricGeneration)."""

from __future__ import annotations

from ..llm.base import LLMProvider, Usage
from .common import UNTRUSTED_NOTE, structured, tagged
from .models import CustomMetrics

SYSTEM = "You are an expert technical hiring manager. " + UNTRUSTED_NOTE

PROMPT = """From this job description, choose 3 to 5 technologies or skills the candidate should be evaluated on in a technical interview, beyond general problem solving and communication. Prefer specific, testable skills (e.g. "kafka", "react", "sqlTuning", "ciCd"). For each, give a one-sentence description of what good looks like for this role.

{jd}"""


async def design(provider: LLMProvider, jd_text: str) -> tuple[list[dict], Usage]:
    out, usage = await structured(provider, SYSTEM, PROMPT.format(jd=tagged("job_description", jd_text)), CustomMetrics, "balanced")
    seen: set[str] = set()
    metrics = []
    for m in out.metrics[:5]:
        key = m.name.strip()
        if key and key.lower() not in seen:
            seen.add(key.lower())
            metrics.append({"name": key, "description": m.description})
    return metrics, usage
