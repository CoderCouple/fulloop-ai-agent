"""Live checks against the real Claude / OpenAI APIs.

Skipped unless LIVE_PROVIDER_TESTS=1 and the provider's key (and, for OpenAI, OPENAI_MODEL) is set.
They spend a few cents per run:

    LIVE_PROVIDER_TESTS=1 ANTHROPIC_API_KEY=... .venv/bin/python -m pytest tests/test_live_providers.py -v
"""

from __future__ import annotations

import os

import pytest
from pydantic import BaseModel

from app.config import Settings
from app.llm.base import AgentMessage, ToolResult, ToolSpec, TurnOptions
from app.llm.registry import get_provider

LIVE = os.getenv("LIVE_PROVIDER_TESTS") == "1"


def _providers() -> list[str]:
    s = Settings()
    out = []
    if s.anthropic_api_key:
        out.append("anthropic")
    if s.openai_api_key and s.openai_model:
        out.append("openai")
    return out


pytestmark = [
    pytest.mark.skipif(not LIVE, reason="set LIVE_PROVIDER_TESTS=1 to call real LLM APIs"),
]


class Weather(BaseModel):
    city: str


class Verdict(BaseModel):
    answer: int
    explanation: str


TOOL = ToolSpec(name="get_weather", description="Get the current weather for a city.", input_model=Weather)


@pytest.mark.parametrize("name", _providers() or ["none"])
async def test_stream_step_with_tool_round_trip(name):
    if name == "none":
        pytest.skip("no provider credentials configured")
    provider = get_provider(name, Settings())
    system = "You are a terse assistant. Use the get_weather tool when asked about weather."
    history = [AgentMessage(role="user", content="What's the weather in Paris? Use the tool.")]

    first = None
    async for ev in provider.stream_step(system, history, [TOOL], TurnOptions(quality="fast", max_output_tokens=2000)):
        if ev.done:
            first = ev.done
    assert first is not None
    assert first.finish == "tool_use", first.finish
    call = first.message.tool_calls[0]
    assert call.name == "get_weather" and "paris" in call.arguments["city"].lower()

    # Replay the assistant step (raw content for Claude) plus the tool result, then finish.
    history += [first.message, AgentMessage(role="tool", tool_results=[ToolResult(call.id, call.name, "Sunny, 21°C")])]
    text = []
    second = None
    async for ev in provider.stream_step(system, history, [TOOL], TurnOptions(quality="fast", max_output_tokens=2000)):
        if ev.text:
            text.append(ev.text)
        if ev.done:
            second = ev.done
    assert second is not None and second.finish == "stop"
    assert "21" in "".join(text) or "sunny" in "".join(text).lower()
    assert second.usage.input_tokens > 0


@pytest.mark.parametrize("name", _providers() or ["none"])
async def test_structured_output(name):
    if name == "none":
        pytest.skip("no provider credentials configured")
    provider = get_provider(name, Settings())
    out, usage = await provider.structured("Answer precisely.", "What is 17 + 25?", Verdict, TurnOptions(quality="fast"))
    assert out.answer == 42
    assert usage.output_tokens > 0
