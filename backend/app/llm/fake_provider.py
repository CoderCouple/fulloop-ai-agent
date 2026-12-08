"""Deterministic provider for tests and offline UI development (LLM_PROVIDER=fake).

Scripted behaviour: on each interviewer step it calls one tool the first time it sees a new user
message (so the agent loop and tools are exercised), then replies with text. Structured calls
return a valid instance built from the schema.
"""

from __future__ import annotations

import os
import re
from collections.abc import AsyncIterator
from typing import Any, TypeVar, get_args, get_origin

from pydantic import BaseModel

from ..config import Settings
from .base import AgentMessage, Capabilities, StepResult, StreamEvent, ToolCall, ToolSpec, TurnOptions, Usage
from .registry import register_provider

T = TypeVar("T", bound=BaseModel)


def _sample(annotation: Any, field_name: str = "") -> Any:
    origin = get_origin(annotation)
    args = get_args(annotation)
    if origin is list:
        return [_sample(args[0], field_name)] if args else []
    if origin is dict:
        return {}
    if origin is not None and type(None) in args:  # Optional[X]
        inner = [a for a in args if a is not type(None)][0]
        return _sample(inner, field_name)
    if origin is not None and str(origin).endswith("Literal"):
        return args[0]
    if str(annotation).startswith("typing.Literal"):
        return args[0]
    if isinstance(annotation, type) and issubclass(annotation, BaseModel):
        return _instance(annotation)
    if annotation is bool:
        return False
    if annotation is int:
        return 1
    if annotation is float:
        return 7.0
    return f"sample {field_name}".strip()


def _instance(schema: type[BaseModel]) -> dict:
    return {name: _sample(f.annotation, name) for name, f in schema.model_fields.items()}


@register_provider("fake")
class FakeProvider:
    label = "Fake (tests)"
    capabilities = Capabilities(tool_calling=True, native_json_schema=True, reasoning=False)
    # Tests may override: a function(schema) -> dict to customise structured outputs.
    structured_overrides: dict[str, Any] = {}

    @classmethod
    def configured(cls, s: Settings) -> bool:
        return s.env == "test" or os.getenv("ENABLE_FAKE_PROVIDER") == "1"

    @classmethod
    def default_model(cls, s: Settings) -> str | None:
        return "fake-1"

    def __init__(self, settings: Settings, model: str | None = None, api_key: str | None = None, base_url: str | None = None):
        self.model = model or "fake-1"

    async def stream_step(
        self, system: str, history: list[AgentMessage], tools: list[ToolSpec], opts: TurnOptions
    ) -> AsyncIterator[StreamEvent]:
        last = history[-1] if history else None
        tool_names = {t.name for t in tools}
        if last is not None and last.role == "user" and "get_interview_state" in tool_names:
            msg = AgentMessage(
                role="assistant",
                content="",
                tool_calls=[ToolCall(id=f"call_{len(history)}", name="get_interview_state", arguments={})],
            )
            yield StreamEvent(done=StepResult(message=msg, finish="tool_use", usage=Usage(10, 5)))
            return
        if last is not None and last.role == "tool" and last.tool_results[0].name == "get_interview_state" and "advance_to_question" in tool_names:
            msg = AgentMessage(
                role="assistant",
                content="",
                tool_calls=[ToolCall(id=f"call_{len(history)}", name="advance_to_question", arguments={"reason": "next"})],
            )
            yield StreamEvent(done=StepResult(message=msg, finish="tool_use", usage=Usage(10, 5)))
            return
        text = "Thanks. Let's continue: how would you approach this problem?"
        for word in text.split(" "):
            yield StreamEvent(text=word + " ")
        msg = AgentMessage(role="assistant", content=text + " ")
        yield StreamEvent(done=StepResult(message=msg, finish="stop", usage=Usage(20, 15)))

    async def structured(self, system: str, prompt: str, schema: type[T], opts: TurnOptions) -> tuple[T, Usage]:
        override = self.structured_overrides.get(schema.__name__)
        if callable(override):
            data = override(schema)
        elif schema.__name__ in _REALISTIC:
            data = _REALISTIC[schema.__name__](prompt)
        else:
            data = _instance(schema)
        return schema.model_validate(data), Usage(50, 30)


# ---- realistic sample outputs, so the offline UI preview looks like the real thing ----

_DIMS_RE = re.compile(r"Dimensions to score \(use exactly these names\): ([^\n]+)")
_CUSTOM_RE = re.compile(r"Custom metrics to score \(use exactly these names, or return an empty list\): ([^\n]+)")
_QID_RE = re.compile(r'"id": "(q\d+)"')
_TITLE_RE = re.compile(r'"title": "([^"]+)"')
_EVAL_QID_RE = re.compile(r"Question (q\d+):")


def _names(match: re.Match | None) -> list[str]:
    if not match or match.group(1).strip() == "(none)":
        return []
    return [n.strip() for n in match.group(1).split(",") if n.strip()]


def _grader(prompt: str) -> dict:
    dims = _names(_DIMS_RE.search(prompt)) or ["problemSolving", "communication"]
    custom = _names(_CUSTOM_RE.search(prompt))
    qids = list(dict.fromkeys(_QID_RE.findall(prompt))) or ["q1"]
    titles = _TITLE_RE.findall(prompt)
    scores = [8.5, 7.5, 7.0, 6.5, 8.0, 6.0, 7.5]
    feedback = {
        "problemUnderstanding": "Asked about duplicates and empty input before coding.",
        "problemSolving": "Reached the optimal approach after one nudge and explained why it works.",
        "coding": "Clean, readable code; one off-by-one fixed after running the tests.",
        "debugging": "Used the failing test output to locate the bug quickly.",
        "optimization": "Stated O(n log n) correctly but didn't consider the sweep-line alternative.",
        "timeManagement": "Spent a little long on the first approach before coding.",
        "communication": "Thought out loud and checked in at each step.",
    }
    is_coding = "coding: bugs_found" in prompt
    is_resume = "For every question also return star" in prompt
    solution = {
        "title": "Min-heap of end times",
        "approach": "Sort meetings by start; keep a min-heap of end times and pop rooms that are free.",
        "language": "python",
        "code": "import heapq\n\ndef min_rooms(meetings):\n    meetings.sort()\n    ends = []\n    for s, e in meetings:\n        if ends and ends[0] <= s:\n            heapq.heappop(ends)\n        heapq.heappush(ends, e)\n    return len(ends)\n",
        "time_complexity": "O(n log n)",
        "space_complexity": "O(n)",
        "pros": ["Simple and optimal", "Easy to explain"],
        "cons": ["Extra heap memory"],
    }
    return {
        "summary": "Solid round: clear reasoning, working code and good communication. Main gap: weighing alternatives and stating edge cases up front.",
        "verdict": "hire",
        "dimensions": [
            {"name": d, "score": scores[i % len(scores)], "feedback": feedback.get(d, "Clear, specific answers with good structure."), "evidence": ["\u201cLet me check the empty case first.\u201d"]}
            for i, d in enumerate(dims)
        ],
        "custom_metrics": [{"name": m, "score": 7.0, "feedback": "Comfortable with the fundamentals.", "evidence": []} for m in custom],
        "questions": [
            {
                "question_id": q,
                "score": [8.0, 7.0, 6.5][i % 3],
                "what_went_well": "Found a correct approach and explained the complexity.",
                "what_to_improve": "Mention edge cases before you start coding.",
                "model_answer_outline": f"Outline for {titles[i] if i < len(titles) else q}: clarify, propose an approach, analyze complexity, code, test edge cases.",
                "star": {"situation": True, "task": True, "action": True, "result": i % 2 == 0, "note": "Strong ownership; quantify the outcome."} if is_resume else None,
                "follow_ups": [
                    {"question": "What did you personally own versus the team?", "answer_summary": "Owned the partitioning design and rollout plan.", "assessment": "Clear ownership with specifics."},
                    {"question": "What was the measurable result?", "answer_summary": "Cut consumer lag from minutes to seconds.", "assessment": "Good impact; could add the business metric."},
                ]
                if is_resume
                else [],
            }
            for i, q in enumerate(qids)
        ],
        "positives": ["Structured problem solving", "Explains trade-offs clearly", "Writes tests before submitting"],
        "negatives": ["States edge cases late", "Doesn't compare alternatives"],
        "study_plan": [
            {"topic": "Sweep-line techniques", "why": "A simpler O(n log n) alternative for interval problems."},
            {"topic": "Edge-case checklists", "why": "Lead with empty input, duplicates and boundaries."},
        ],
        "coding": {"bugs_found": 1, "code_quality": "Readable, well-named, minimal duplication.", "your_solution": solution, "other_solutions": [solution | {"title": "Sweep line over sorted starts and ends", "approach": "Two sorted arrays and two pointers count concurrent meetings.", "pros": ["No heap"], "cons": ["Slightly trickier to explain"]}]} if is_coding else None,
    }


def _evaluation(prompt: str) -> dict:
    m = _EVAL_QID_RE.search(prompt)
    return {
        "question_id": m.group(1) if m else "q1",
        "partial_score": 7.0,
        "dimension_signals": [{"dimension": "communication", "signal": "positive", "evidence": "Explained the approach step by step."}],
        "covered": ["Correct data structure", "Time complexity"],
        "gaps": ["Edge case: empty input", "Space complexity not stated"],
        "suggested_follow_up": "What happens when two meetings share a boundary?",
        "authenticity_flags": [],
        "coach_tip": "Say the edge cases out loud before you start coding.",
        "star": (
            {"situation": True, "task": True, "action": True, "result": False, "note": "Clear situation and actions, but no measurable result."}
            if "for this resume/JD round" in prompt
            else None
        ),
    }


def _plan(prompt: str) -> dict:
    n = int(m.group(1)) if (m := re.search(r"Plan (\d+)", prompt)) else 3
    design = "system design" in prompt
    topics = (
        [("Design a URL shortener", "Requirements, estimates, API, storage, caching and scaling for 100M links/month.")]
        if design
        else [
            ("Kafka partitioning in the payments migration", "How did you choose the partition key, and why?"),
            ("Ownership on the platform team", "What did you personally own versus the team?"),
            ("Streaming at scale (JD gap)", "How would you move the Spark batch jobs to streaming?"),
            ("Debugging a production incident", "Walk me through the last incident you led."),
            ("API design trade-offs", "How do you version a public API?"),
            ("Testing strategy", "How do you test a distributed pipeline end to end?"),
        ]
    )
    qs = []
    for i in range(min(n, len(topics))):
        title, text = topics[i]
        qs.append({
            "id": f"q{i + 1}", "title": title, "prompt": text, "difficulty": "medium", "tags": ["practice"],
            "significance_factor": 1.0, "rubric_focus": [], "expected_answer": "A specific, structured answer with trade-offs.",
            "hint_ladder": ["Start with the requirements.", "Think about the main bottleneck.", "Consider caching and partitioning."],
            "follow_ups": ["What would you do differently next time?"],
        })
    return {"opening": "Hi! Thanks for joining. Let's get started.", "questions": qs}


_REALISTIC = {"GraderOutput": _grader, "AnswerEvaluation": _evaluation, "InterviewPlan": _plan}
