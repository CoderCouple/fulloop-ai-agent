"""Company-style interview presets (styles, not real company names).

A preset fills in setup fields the candidate left unset and adds an "Interview style" section to
the Interviewer's system prompt and the Planner's prompt.
"""

from __future__ import annotations

from .schemas import Preset

PRESETS: dict[str, Preset] = {
    p.id: p
    for p in [
        Preset(
            id="big-tech-coding",
            label="Big-tech coding loop",
            description="Two timed algorithm problems with strict follow-ups on complexity and edge cases.",
            interview_types=["coding"],
            level="senior",
            focus="arrays, graphs, heaps, dynamic programming",
            num_questions=2,
            time_limit_min=45,
            style=(
                "Run it like a large tech company's coding round: two problems in 45 minutes, a brisk pace, "
                "expect an optimal solution, insist on stating time and space complexity, and probe edge cases "
                "and testing before accepting an answer. Hints are minimal."
            ),
        ),
        Preset(
            id="startup-generalist",
            label="Startup generalist",
            description="Practical, product-minded questions that mix coding, design and ownership.",
            interview_types=["coding", "system_design", "resume_jd"],
            level="mid",
            focus="pragmatic trade-offs, shipping fast, ownership",
            num_questions=None,
            time_limit_min=45,
            style=(
                "Interview like an early-stage startup: favour practical, working solutions over theoretical "
                "optimality, ask how the candidate would ship it this week, probe ownership and breadth across "
                "the stack, and value clear trade-off reasoning under ambiguity."
            ),
        ),
        Preset(
            id="staff-system-design",
            label="Staff system design",
            description="Open-ended, ambiguous design with deep dives into scale, failure and cost.",
            interview_types=["system_design"],
            level="staff",
            focus="large-scale distributed systems, reliability, cost",
            num_questions=1,
            time_limit_min=60,
            style=(
                "Run a staff-level design round: start vague and expect the candidate to drive requirements and "
                "scope, push on multi-region, consistency models, failure modes, operability and cost, and ask "
                "for explicit trade-offs and how the design evolves over time. Let silence sit; don't lead."
            ),
        ),
        Preset(
            id="new-grad",
            label="New grad / intern",
            description="Friendly fundamentals: data structures, clear thinking and communication.",
            interview_types=["coding", "resume_jd"],
            level="junior",
            focus="fundamentals: arrays, strings, hash maps, recursion",
            num_questions=2,
            time_limit_min=40,
            style=(
                "Interview a new graduate: be encouraging, start with an easier warm-up, focus on fundamentals "
                "and clear communication, give a gentle nudge before a real hint, and ask about class or "
                "personal projects rather than production experience."
            ),
        ),
        Preset(
            id="data-intensive",
            label="Data-intensive backend",
            description="Storage, streaming and query performance for backend and data roles.",
            interview_types=["coding", "system_design", "resume_jd"],
            level="senior",
            focus="databases, indexing, streaming, batch pipelines, SQL",
            num_questions=None,
            time_limit_min=50,
            style=(
                "Interview for a data-intensive backend role: steer toward storage engines, indexing, "
                "partitioning, streaming vs batch, exactly-once semantics and query performance, and ask the "
                "candidate to reason about data volume and access patterns with numbers."
            ),
        ),
        Preset(
            id="frontend-heavy",
            label="Frontend-heavy product",
            description="UI architecture, performance and accessibility for frontend engineers.",
            interview_types=["coding", "system_design", "resume_jd"],
            level="mid",
            focus="JavaScript/TypeScript, UI state, rendering performance, accessibility",
            num_questions=None,
            time_limit_min=45,
            style=(
                "Interview for a frontend-focused product team: prefer JavaScript/TypeScript, ask about UI "
                "state management, rendering performance, accessibility and API design between client and "
                "server; in design rounds, design the client architecture as well as the backend."
            ),
        ),
    ]
}
