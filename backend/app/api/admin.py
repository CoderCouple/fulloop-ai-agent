"""Admin cost dashboard: spend across every user, per day, model, agent and user.

Admins are the signed-in users listed in ADMIN_EMAILS (anyone in AUTH_MODE=none). Everything is keyed
on sessions created in the window, so the totals, breakdowns and series describe the same sessions.
"""

from __future__ import annotations

from datetime import UTC, date, datetime, time, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, distinct, func, select

from ..auth import CurrentUser, User, is_admin
from ..db import AgentStep, InterviewSession
from ..llm.base import Usage
from ..pricing import cost_usd
from ..schemas import AdminAgentCost, AdminCosts, AdminCostTotals, AdminDailyCost, AdminModelCost, AdminUserCost
from .deps import DBS, SettingsDep

router = APIRouter(prefix="/admin")

TOP_USERS = 50


async def require_admin(user: User, settings: SettingsDep) -> CurrentUser:
    if not is_admin(user, settings):
        raise HTTPException(403, detail={"code": "forbidden", "message": "Only admins can see this."})
    return user


Admin = Annotated[CurrentUser, Depends(require_admin)]


def _aware(dt: datetime) -> datetime:
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt


def _day(value: object) -> date:
    # SQLite's date() returns 'YYYY-MM-DD'; Postgres returns a date.
    return value if isinstance(value, date) else date.fromisoformat(str(value)[:10])


@router.get("/costs", response_model=AdminCosts)
async def get_admin_costs(admin: Admin, dbs: DBS, days: Annotated[int, Query(ge=1, le=365)] = 30) -> AdminCosts:
    S, A = InterviewSession, AgentStep
    first = (datetime.now(UTC) - timedelta(days=days - 1)).date()  # the window is `days` UTC days, today included
    since = datetime.combine(first, time.min)  # columns are naive UTC
    in_window = S.created_at >= since
    cost, tin, tout = func.coalesce(func.sum(S.cost_usd), 0.0), func.coalesce(func.sum(S.input_tokens), 0), func.coalesce(func.sum(S.output_tokens), 0)

    t = (await dbs.execute(select(cost, tin, tout, func.count(), func.count(distinct(S.user_id))).where(in_window))).one()
    totals = AdminCostTotals(cost_usd=t[0], input_tokens=t[1], output_tokens=t[2], sessions=t[3], active_users=t[4])

    day = func.date(S.created_at)
    per_day = {_day(d): (c, n) for d, c, n in (await dbs.execute(select(day, cost, func.count()).where(in_window).group_by(day))).all()}
    daily = [
        AdminDailyCost(date=d, cost_usd=per_day.get(d, (0.0, 0))[0], sessions=per_day.get(d, (0.0, 0))[1])
        for d in (first + timedelta(days=i) for i in range(days))
    ]

    calls = (
        select(A.session_id, func.count().label("n"))
        .where(A.tool_name.is_(None))
        .group_by(A.session_id)
        .subquery()
    )
    model_rows = await dbs.execute(
        select(S.provider, S.model, cost, tin, tout, func.count(), func.coalesce(func.sum(calls.c.n), 0))
        .outerjoin(calls, calls.c.session_id == S.id)
        .where(in_window)
        .group_by(S.provider, S.model)
        .order_by(cost.desc())
    )
    by_model = [
        AdminModelCost(provider=p, model=m, cost_usd=c, input_tokens=i, output_tokens=o, sessions=n, calls=int(k))
        for p, m, c, i, o, n, k in model_rows.all()
    ]

    # Steps don't store their cost: price each agent's tokens at the session model's rate.
    agents: dict[str, AdminAgentCost] = {}
    agent_rows = await dbs.execute(
        select(
            A.agent, S.model, func.coalesce(func.sum(A.input_tokens), 0), func.coalesce(func.sum(A.output_tokens), 0),
            func.count(case((A.tool_name.is_(None), 1))), func.count(A.error),
        )
        .join(S, S.id == A.session_id)
        .where(in_window)
        .group_by(A.agent, S.model)
    )
    for agent, model, i, o, k, err in agent_rows.all():
        row = agents.setdefault(agent, AdminAgentCost(agent=agent, cost_usd=0.0, input_tokens=0, output_tokens=0, calls=0, errors=0))
        row.cost_usd += cost_usd(model, Usage(input_tokens=i, output_tokens=o))
        row.input_tokens, row.output_tokens, row.calls, row.errors = row.input_tokens + i, row.output_tokens + o, row.calls + k, row.errors + err
    by_agent = sorted(agents.values(), key=lambda r: (-r.cost_usd, -r.calls, r.agent))

    user_rows = await dbs.execute(
        select(S.user_id, cost, tin, tout, func.count(), func.max(S.created_at))
        .where(in_window)
        .group_by(S.user_id)
        .order_by(cost.desc(), func.count().desc(), S.user_id)
        .limit(TOP_USERS)
    )
    top_users = [
        AdminUserCost(
            user_id=u, email=admin.email if u == admin.id else None, cost_usd=c, input_tokens=i, output_tokens=o,
            sessions=n, last_active_at=_aware(last),
        )
        for u, c, i, o, n, last in user_rows.all()
    ]

    return AdminCosts(
        days=days, since=_aware(since), totals=totals, daily=daily, by_model=by_model, by_agent=by_agent, top_users=top_users
    )
