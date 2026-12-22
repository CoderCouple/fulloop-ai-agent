"""Company-specific interview sets, modelled on publicly described interview formats.

A preset is a *style* (pace, strictness); a company set is a *format and values* (what a given
company's loop is widely reported to look like). Both can apply to one session. The content is
generic interview-prep knowledge only: no logos, no internal or confidential material, and every
set carries a disclaimer that it is not affiliated with or endorsed by the company.

A company set fills setup fields the candidate (and the preset) left unset, adds a "Company
interview format" section to the Interviewer's system prompt and the Planner's prompt, and, for
coding rounds, favours some bank questions.
"""

from __future__ import annotations

from .schemas import Company, CompanyRound, InterviewType

DISCLAIMER = "Modeled on publicly described interview formats. Not affiliated with or endorsed by {name}."


def _company(id: str, name: str, description: str, rounds: list[CompanyRound], **kw) -> Company:
    return Company(
        id=id,
        name=name,
        description=description,
        interview_types=[r.interview_type for r in rounds],
        rounds=rounds,
        disclaimer=DISCLAIMER.format(name=kw.pop("disclaimer_name", name)),
        **kw,
    )


COMPANIES: dict[str, Company] = {
    c.id: c
    for c in [
        _company(
            "google",
            "Google",
            "Algorithmic depth and clear reasoning, scalable design, and Googleyness & leadership.",
            values=["General cognitive ability", "Role-related knowledge", "Leadership", "Googleyness"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a Google-style coding interview: one or two algorithmic problems in 45 minutes, often "
                        "with an open-ended statement the candidate should clarify first. Expect them to talk through "
                        "approaches before coding, reach an optimal solution, state time and space complexity precisely, "
                        "and walk through test cases by hand. Push on depth with a harder follow-up variant once the base "
                        "problem is solved. Value clarity of thought and communication as much as the final code."
                    ),
                    focus="graphs, BFS/DFS, dynamic programming, sliding window, complexity analysis",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["word-ladder", "course-schedule", "count-islands", "window-max"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a Google-style system design round: a large-scale problem with planet-scale traffic. Expect the "
                        "candidate to clarify requirements, do back-of-the-envelope estimates, and reason about "
                        "partitioning, replication, consistency and caching with numbers. Probe trade-offs and how the "
                        "design degrades under failure."
                    ),
                    focus="scalability, sharding, replication, consistency, estimates",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a Googleyness & Leadership style behavioural round: ask about handling ambiguity, working in "
                        "diverse teams, disagreeing respectfully, helping others succeed and doing the right thing for "
                        "users. Ask for concrete examples and probe what the candidate personally did and learned."
                    ),
                    focus="ambiguity, collaboration, leadership without authority, user focus",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "meta",
            "Meta",
            "Two medium coding problems at speed, product-scale system design and impact-focused behavioural.",
            values=["Move fast", "Focus on long-term impact", "Build awesome things", "Be direct and respect your colleagues"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a Meta-style coding round: two medium problems in about 45 minutes, so keep the pace "
                        "brisk. Expect a quick clarification, a working optimal solution coded without much prompting, and "
                        "a stated complexity, then move on. Leave little time for extended hints; reward speed with "
                        "correctness and clean, bug-free code."
                    ),
                    focus="arrays, strings, hash maps, intervals, graphs, heaps",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["merge-interval", "top-k-frequent", "count-islands", "valid-brackets"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a Meta-style product/system design round: design a consumer product feature used by billions "
                        "(feeds, messaging, notifications, media). Expect the candidate to define the product scope and "
                        "APIs, then scale reads and writes, fan-out, caching, ranking and real-time delivery. Probe "
                        "latency, availability and privacy trade-offs."
                    ),
                    focus="news feed, fan-out, caching, real-time messaging, product APIs",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a Meta-style behavioural round: ask about conflict, driving impact, handling ambiguity, "
                        "growth from feedback and shipping quickly. Push for the measurable impact of each story and the "
                        "candidate's own role versus the team's."
                    ),
                    focus="impact, conflict resolution, ambiguity, moving fast",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "amazon",
            "Amazon",
            "Leadership Principles in every round, bar-raiser style probing, and practical customer-centric design.",
            values=[
                "Customer Obsession",
                "Ownership",
                "Invent and Simplify",
                "Are Right, A Lot",
                "Learn and Be Curious",
                "Insist on the Highest Standards",
                "Think Big",
                "Bias for Action",
                "Frugality",
                "Earn Trust",
                "Dive Deep",
                "Have Backbone; Disagree and Commit",
                "Deliver Results",
            ],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like an Amazon-style coding round: a practical data-structures problem, solved with working, "
                        "readable and maintainable code, plus a short Leadership Principles question (for example Dive "
                        "Deep or Deliver Results) at the start or end. Probe edge cases, scalability of the approach and "
                        "how the candidate would test it."
                    ),
                    focus="hash maps, heaps, design of data structures, intervals",
                    num_questions=2,
                    time_limit_min=60,
                    preferred_question_ids=["lru-cache", "top-k-frequent", "meeting-rooms", "merge-k-sorted"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run an Amazon-style system design round: start from the customer and work backwards to the "
                        "requirements. Probe scalability, availability, operational excellence (monitoring, alarms, "
                        "on-call) and cost (Frugality). Ask what the candidate would build first and how they would "
                        "simplify. Tie at least one follow-up to a Leadership Principle such as Dive Deep or Customer "
                        "Obsession."
                    ),
                    focus="customer requirements, availability, operational excellence, cost",
                    num_questions=1,
                    time_limit_min=60,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run an Amazon-style Leadership Principles interview with bar-raiser depth: map every question to "
                        "one or two Leadership Principles (Customer Obsession, Ownership, Dive Deep, Have Backbone; "
                        "Disagree and Commit, Deliver Results, Earn Trust, and so on) and require STAR answers. Keep "
                        "digging with follow-ups: what exactly did YOU do, what data did you use, what was the measurable "
                        "result, what went wrong, and what would you do differently. Don't accept 'we' answers or vague "
                        "outcomes; ask again for specifics."
                    ),
                    focus="Leadership Principles, ownership, customer obsession, dive deep, deliver results",
                    num_questions=6,
                    time_limit_min=60,
                ),
            ],
        ),
        _company(
            "microsoft",
            "Microsoft",
            "Practical problem solving with clean, tested code, collaborative design, and a growth mindset.",
            values=["Growth mindset", "Customer obsession", "Collaboration (One Microsoft)", "Diversity and inclusion"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a Microsoft-style coding round: a practical data-structures problem, solved "
                        "collaboratively. Expect clean, well-structured code, careful handling of edge cases and null "
                        "inputs, and the candidate writing their own test cases. Be supportive; a nudge is fine, and "
                        "reward how the candidate learns from it."
                    ),
                    focus="strings, arrays, linked structures, hash maps, testing",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["valid-brackets", "two-sum", "lru-cache", "merge-interval"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a Microsoft-style design round: a cloud service or product feature. Expect clear requirements, "
                        "a modular design, sensible use of managed cloud building blocks, security and reliability, and "
                        "how the design would be tested and rolled out."
                    ),
                    focus="cloud services, reliability, security, testing and rollout",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a Microsoft-style behavioural round centred on growth mindset: ask about learning from failure, "
                        "seeking feedback, collaborating across teams and putting customers first. Probe what changed in "
                        "the candidate's approach afterwards."
                    ),
                    focus="growth mindset, learning from failure, collaboration, customer focus",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "apple",
            "Apple",
            "Team-specific depth, attention to detail and craft, with privacy and quality in design.",
            values=["Attention to detail", "Craft and quality", "User privacy", "Cross-functional collaboration"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like an Apple-style coding round, which is usually set by the hiring team: a practical "
                        "problem relevant to the team's domain. Care about correctness, careful edge-case handling, "
                        "memory and performance, and clean, production-quality code. Ask detailed follow-ups on why the "
                        "candidate made each choice."
                    ),
                    focus="data structures, performance, memory, edge cases",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["lru-cache", "merge-interval", "meeting-rooms"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run an Apple-style design round: a system or feature tied to a device or service experience. Probe "
                        "user experience end to end, on-device versus server trade-offs, privacy by design, efficiency, and "
                        "how quality is ensured before shipping."
                    ),
                    focus="client and server design, privacy, performance, quality",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run an Apple-style experience interview: go deep into the candidate's past projects, the details "
                        "they owned, how they ensured quality and how they worked with design and other disciplines. Ask "
                        "why they want to work on this team's product."
                    ),
                    focus="project depth, quality and craft, cross-functional work",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "netflix",
            "Netflix",
            "Senior-level judgment, ownership and candour (culture memo), plus resilient streaming-scale design.",
            level="senior",
            values=["Freedom and responsibility", "Context, not control", "Candour", "Highly aligned, loosely coupled", "Judgment"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a Netflix-style coding round for an experienced engineer: a practical problem where "
                        "production-quality code matters more than trick algorithms. Ask how the solution would behave in "
                        "a real service (errors, concurrency, observability) and expect the candidate to make and defend "
                        "judgment calls on their own."
                    ),
                    focus="practical data structures, concurrency, production readiness",
                    num_questions=1,
                    time_limit_min=60,
                    preferred_question_ids=["lru-cache", "top-k-frequent", "merge-k-sorted"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a Netflix-style design round: a global, highly available service (streaming, recommendations, "
                        "edge delivery). Probe resilience (fallbacks, circuit breakers, chaos testing), multi-region "
                        "operation, data at scale and how a small team would own and operate it."
                    ),
                    focus="resilience, multi-region, streaming at scale, operability",
                    num_questions=1,
                    time_limit_min=60,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a Netflix-style culture interview: ask about decisions made with context rather than control, "
                        "owning outcomes end to end, giving and receiving candid feedback, and times the candidate "
                        "disagreed with a direction. Probe the reasoning behind their judgment and what they would do "
                        "differently."
                    ),
                    focus="ownership, judgment, candid feedback, freedom and responsibility",
                    num_questions=5,
                    time_limit_min=60,
                ),
            ],
        ),
        _company(
            "stripe",
            "Stripe",
            "Practical, multi-part coding (bug-squash and integration style), API design and rigour.",
            values=["Users first", "Think rigorously", "Move with urgency and focus"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a Stripe-style practical coding round: present the problem in parts that build on "
                        "each other, the way a real feature evolves. Value working, well-tested, readable code over clever "
                        "algorithms. Include a bug-squash flavour (ask the candidate to find and fix a defect or handle "
                        "malformed input) and an integration flavour (parse inputs, handle errors and changing "
                        "requirements as if calling a real API)."
                    ),
                    focus="practical coding, parsing, error handling, testing, evolving requirements",
                    num_questions=2,
                    time_limit_min=60,
                    preferred_question_ids=["merge-interval", "lru-cache", "meeting-rooms"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a Stripe-style API and system design round: design a developer-facing API and the service "
                        "behind it (payments, webhooks, rate limiting, ledgers). Probe API ergonomics and versioning, "
                        "idempotency keys, exactly-once effects, consistency of money movement, retries and auditability."
                    ),
                    focus="API design, idempotency, webhooks, consistency, reliability",
                    num_questions=1,
                    time_limit_min=60,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a Stripe-style experience interview: go deep on a project the candidate is proud of, the "
                        "technical decisions and their rigour, how they put users first, and how they kept quality high "
                        "while moving with urgency."
                    ),
                    focus="project deep dive, rigour, user focus, craft",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "uber",
            "Uber",
            "Algorithmic coding, real-time marketplace design at global scale, and ownership.",
            values=["Customer obsession", "Act like owners", "Do the right thing", "Persevere"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like an Uber-style coding round: medium-to-hard algorithmic problems, often around graphs, "
                        "grids, scheduling or streams of events. Expect an optimal approach, clean code and a discussion of "
                        "complexity and scaling to real-world data volumes."
                    ),
                    focus="graphs, grids, BFS, heaps, scheduling, intervals",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["count-islands", "word-ladder", "meeting-rooms", "course-schedule"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run an Uber-style design round: a real-time marketplace or logistics system (dispatch, "
                        "location tracking, pricing, ETAs). Probe geospatial indexing, high write throughput of location "
                        "updates, low-latency matching, high availability across regions and graceful degradation."
                    ),
                    focus="real-time dispatch, geospatial indexing, high availability, low latency",
                    num_questions=1,
                    time_limit_min=60,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run an Uber-style behavioural round: ask about ownership, persevering through hard problems, "
                        "operating production systems, and decisions made for customers. Probe the candidate's own role "
                        "and the measurable outcome."
                    ),
                    focus="ownership, perseverance, operational excellence, customer impact",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "airbnb",
            "Airbnb",
            "Clean, working code, marketplace design, and a dedicated core-values conversation.",
            values=["Champion the mission", "Be a host", "Embrace the adventure", "Be a cereal entrepreneur"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like an Airbnb-style coding round: a practical problem where the code should actually "
                        "run and pass the candidate's own tests. Value clean, readable, well-organised code and clear "
                        "communication. Follow up with an extension of the problem."
                    ),
                    focus="practical algorithms, intervals, strings, clean code",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["merge-interval", "meeting-rooms", "phone-letters", "valid-brackets"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run an Airbnb-style design round: a two-sided marketplace feature (search and availability, "
                        "booking, payments, reviews). Probe consistency of bookings (no double booking), search ranking "
                        "and indexing, internationalisation and trust and safety."
                    ),
                    focus="marketplace, booking consistency, search, payments",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run an Airbnb-style core values interview: ask about times the candidate went out of their way "
                        "for others (being a host), embraced uncertainty, took entrepreneurial initiative and connected "
                        "their work to a mission. Look for authenticity and specific stories, not rehearsed lines."
                    ),
                    focus="core values, hospitality, initiative, mission",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
        _company(
            "startup",
            "Fast-growing startup",
            "Pragmatic, ship-it-this-week questions across coding, design and ownership.",
            disclaimer_name="any specific company",
            values=["Ownership", "Bias for shipping", "Breadth across the stack", "Customer focus"],
            rounds=[
                CompanyRound(
                    interview_type="coding",
                    style=(
                        "Run it like a fast-growing startup's coding round: a practical problem close to real product "
                        "work. Favour a working, tested solution first, then improve it. Ask how the candidate would ship "
                        "it, what they'd cut, and how they'd know it works in production."
                    ),
                    focus="practical coding, hash maps, caching, testing",
                    num_questions=2,
                    time_limit_min=45,
                    preferred_question_ids=["lru-cache", "two-sum", "top-k-frequent"],
                ),
                CompanyRound(
                    interview_type="system_design",
                    style=(
                        "Run a startup-style design round: design for today's scale with a clear path to 10x. Prefer simple, "
                        "boring technology and managed services, probe cost, speed of delivery and what to build versus "
                        "buy, and ask what the candidate would do in the first two weeks."
                    ),
                    focus="pragmatic architecture, managed services, cost, iteration speed",
                    num_questions=1,
                    time_limit_min=45,
                ),
                CompanyRound(
                    interview_type="resume_jd",
                    style=(
                        "Run a startup-style experience interview: probe ownership end to end, wearing many hats, "
                        "shipping under ambiguity and with few resources, and working directly with customers."
                    ),
                    focus="ownership, ambiguity, breadth, shipping fast",
                    num_questions=5,
                    time_limit_min=45,
                ),
            ],
        ),
    ]
}


def company_round(company: Company, interview_type: InterviewType | str) -> CompanyRound | None:
    return next((r for r in company.rounds if r.interview_type == interview_type), None)


def company_guidance(company_id: str | None, interview_type: str) -> tuple[str | None, list[str]]:
    """(prompt section text, preferred bank question ids) for a session's company set."""
    company = COMPANIES.get(company_id) if company_id else None
    rnd = company_round(company, interview_type) if company else None
    if company is None or rnd is None:
        return None, []
    text = f"Target company: {company.name}. {rnd.style}"
    if company.values:
        text += f"\nWhere relevant, probe these publicly stated values or principles: {', '.join(company.values)}."
    who = "that company" if company.id == "startup" else company.name
    text += (
        f"\nThis models a publicly described interview format only. You do not represent {who}: don't claim to work "
        "there, don't describe internal processes or confidential details, and keep scoring on the standard rubric."
    )
    return text, list(rnd.preferred_question_ids)
