"""Provider-neutral Interviewer agent loop with guardrails."""

from __future__ import annotations

import asyncio
import logging
import time

from ..llm.base import AgentMessage, LLMError, TurnOptions
from . import tools as tool_mod
from .context import TurnContext

log = logging.getLogger(__name__)


class TurnError(LLMError):
    pass


async def run_interviewer(ctx: TurnContext, system: str, tool_names: list[str]) -> int | None:
    """Run the Interviewer until it replies without tool calls. Returns the last visible message id."""
    s = ctx.settings
    allowed = {t.spec.name: t for t in tool_mod.tools_for(tool_names)}
    specs = [t.spec for t in allowed.values()]
    calls_left = s.max_tool_calls_per_turn
    last_visible: int | None = None
    deadline = time.monotonic() + s.turn_timeout_s
    for step in range(s.max_steps_per_turn):
        # Same tool set every step (keeps prompt caching valid); on the last step or once the
        # call budget is spent, the model must answer in text.
        opts = TurnOptions(
            quality="balanced",
            max_output_tokens=8000,
            allow_tool_calls=calls_left > 0 and step < s.max_steps_per_turn - 1,
        )
        started = time.monotonic()
        result = None
        try:
            async with asyncio.timeout(max(1.0, deadline - time.monotonic())):
                async for ev in ctx.provider.stream_step(system, ctx.history, specs, opts):
                    if ev.text:
                        await ctx.emit("delta", {"text": ev.text})
                    if ev.done:
                        result = ev.done
        except TimeoutError as e:
            await ctx.track("interviewer", result.usage if result else _zero(), step, started=started, error="timeout")
            raise TurnError("The interviewer took too long to respond. Try again.") from e
        except LLMError as e:
            await ctx.track("interviewer", _zero(), step, started=started, error=e.message)
            raise
        assert result is not None
        await ctx.track("interviewer", result.usage, step, started=started)

        msg = result.message
        msg_id = await ctx.append(msg, visible=True)
        if msg.content.strip():
            last_visible = msg_id
            await ctx.emit("message_end", {"messageId": msg_id})

        if result.finish == "refusal":
            raise TurnError("The model declined to continue this conversation.")
        if result.finish == "length" and msg.tool_calls:
            raise TurnError("The response was cut off. Try again.")
        if not msg.tool_calls:
            break

        calls = msg.tool_calls[:calls_left]
        calls_left -= len(calls)
        results = []
        for call in msg.tool_calls:
            if call in calls:
                t0 = time.monotonic()
                res, summary = await tool_mod.execute(call, ctx, allowed)
                await ctx.track("interviewer", _zero(), step, tool=call.name, started=t0, error=res.output[:200] if res.is_error else None)
                if summary:
                    await ctx.emit("tool", {"name": call.name, "summary": summary})
            else:
                res = tool_mod.ToolResult(call.id, call.name, "Tool-call limit for this turn reached. Reply to the candidate now.", is_error=True)
            results.append(res)
        await ctx.append(AgentMessage(role="tool", tool_results=results), visible=False)
        await ctx.db.commit()
    else:
        log.warning("session %s: interviewer hit step limit", ctx.session.id)
    return last_visible


def _zero():
    from ..llm.base import Usage

    return Usage()
