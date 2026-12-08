"""Weak-topic drills, computed from a user's completed reports (no LLM calls).

Weak topics come from two signals:
  * rubric dimensions scored below WEAK_THRESHOLD (e.g. "optimization" at 5.5), and
  * study-plan topics the Grader recommended, counted across interviews.
Suggestions turn the weakest topics into short, focused practice sessions.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import UTC, datetime

from .question_bank import QUESTIONS
from .schemas import DrillSuggestion, Drills, WeakTopic

WEAK_THRESHOLD = 6.5
MAX_TOPICS = 8
MAX_SUGGESTIONS = 5
DRILL_MINUTES = 20


def humanize(name: str) -> str:
    """camelCase rubric name → "Camel case"."""
    words = re.sub(r"(?<!^)(?=[A-Z])", " ", name).split()
    return " ".join(words).capitalize() if words else name


@dataclass
class _Acc:
    topic: str
    dimension: str | None
    interview_type: str
    scores: list[float] = field(default_factory=list)
    occurrences: int = 0
    last_seen: datetime = datetime.min.replace(tzinfo=UTC)
    level: str = "mid"


def _aware(dt: datetime | None) -> datetime:
    if dt is None:
        return datetime.now(UTC)
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt


def compute_drills(sessions: list) -> Drills:
    """`sessions`: completed InterviewSession rows (with `report`) for one user."""
    acc: dict[tuple[str, str], _Acc] = {}

    def bump(key: tuple[str, str], topic: str, dimension: str | None, itype: str, score: float, when: datetime, level: str) -> None:
        a = acc.setdefault(key, _Acc(topic=topic, dimension=dimension, interview_type=itype))
        a.scores.append(score)
        a.occurrences += 1
        if when >= a.last_seen:
            a.last_seen, a.level = when, level

    for s in sessions:
        report = s.report or {}
        when = _aware(s.ended_at or s.created_at)
        dims = {d["name"]: float(d["score"]) for d in report.get("dimensions", []) + report.get("customMetrics", report.get("custom_metrics", []))}
        for name, score in dims.items():
            if score < WEAK_THRESHOLD:
                bump((s.interview_type, f"dim:{name}"), humanize(name), name, s.interview_type, score, when, s.level)
        overall = float(report.get("overallScore", report.get("overall_score", 0.0)) or 0.0)
        for item in report.get("studyPlan", report.get("study_plan", [])):
            topic = str(item.get("topic", "")).strip()
            if not topic:
                continue
            # Relate the topic to a dimension when its name appears in the topic text; else use the overall score.
            related = next((sc for n, sc in dims.items() if humanize(n).lower() in topic.lower()), None)
            bump((s.interview_type, f"topic:{topic.lower()}"), topic, None, s.interview_type, related if related is not None else overall, when, s.level)

    ranked = sorted(acc.values(), key=lambda a: (sum(a.scores) / len(a.scores), -a.occurrences, -a.last_seen.timestamp()))[:MAX_TOPICS]
    weak = [
        WeakTopic(
            topic=a.topic,
            dimension=a.dimension,
            interview_type=a.interview_type,
            avg_score=round(sum(a.scores) / len(a.scores), 1),
            occurrences=a.occurrences,
            last_seen=a.last_seen,
        )
        for a in ranked
    ]
    return Drills(weak_topics=weak, suggestions=[_suggest(a) for a in ranked[:MAX_SUGGESTIONS]])


def _bank_match(topic: str) -> str | None:
    words = {w for w in re.findall(r"[a-z]+", topic.lower()) if len(w) > 2}
    best, best_hits = None, 0
    for q in QUESTIONS.values():
        hits = sum(1 for t in q.topics for w in words if w in t or t in w)
        if hits > best_hits:
            best, best_hits = q.id, hits
    return best


def _suggest(a: _Acc) -> DrillSuggestion:
    avg = round(sum(a.scores) / len(a.scores), 1)
    if a.dimension:
        reason = f"You averaged {avg}/10 on {a.topic.lower()} across {a.occurrences} interview{'s' if a.occurrences != 1 else ''}."
    else:
        reason = f"Your scorecards recommended studying this {a.occurrences} time{'s' if a.occurrences != 1 else ''}."
    return DrillSuggestion(
        title=f"Drill: {a.topic}",
        reason=reason,
        interview_type=a.interview_type,
        focus=a.topic,
        level=a.level,
        question_id=_bank_match(a.topic) if a.interview_type == "coding" else None,
        num_questions=1,
        time_limit_min=DRILL_MINUTES,
    )
