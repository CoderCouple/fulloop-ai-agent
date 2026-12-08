"""Claude adapter (Anthropic Messages API)."""

from __future__ import annotations

import os
from collections.abc import AsyncIterator
from typing import Any, TypeVar

from pydantic import BaseModel

from ..config import Settings
from .base import (
    AgentMessage,
    AuthError,
    Capabilities,
    ContextTooLongError,
    LLMError,
    ProviderUnavailableError,
    RateLimitError,
    RefusalError,
    StepResult,
    StreamEvent,
    ToolCall,
    ToolSpec,
    TurnOptions,
    Usage,
)
from .registry import register_provider

T = TypeVar("T", bound=BaseModel)

_EFFORT = {"fast": "low", "balanced": "medium", "thorough": "high"}
_FINISH = {"end_turn": "stop", "stop_sequence": "stop", "tool_use": "tool_use", "max_tokens": "length", "refusal": "refusal"}
# Server-side refusal fallback: a declined request is re-run on Anthropic's recommended fallback model.
_BETAS = ["server-side-fallback-2026-07-01"]


def _map_error(e: Exception) -> LLMError:
    import anthropic

    if isinstance(e, anthropic.AuthenticationError | anthropic.PermissionDeniedError):
        return AuthError("Anthropic rejected the API key. Check ANTHROPIC_API_KEY.")
    if isinstance(e, anthropic.RateLimitError):
        retry = e.response.headers.get("retry-after")
        return RateLimitError("Rate limited by Anthropic. Try again shortly.", float(retry) if retry else None)
    if isinstance(e, anthropic.NotFoundError):
        return ProviderUnavailableError("Claude model not found. Check ANTHROPIC_MODEL.")
    if isinstance(e, anthropic.BadRequestError) and "prompt is too long" in str(e.message).lower():
        return ContextTooLongError("The conversation is too long for the model's context window.")
    if isinstance(e, anthropic.APIStatusError):
        return LLMError(f"Anthropic API error ({e.status_code}): {e.message}")
    if isinstance(e, anthropic.APIConnectionError):
        return ProviderUnavailableError("Could not reach the Anthropic API.")
    return LLMError(str(e))


@register_provider("anthropic")
class AnthropicProvider:
    label = "Anthropic Claude"
    capabilities = Capabilities(tool_calling=True, native_json_schema=True, reasoning=True)

    @classmethod
    def configured(cls, s: Settings) -> bool:
        return bool(s.anthropic_api_key or os.getenv("ANTHROPIC_AUTH_TOKEN") or os.getenv("ANTHROPIC_PROFILE"))

    @classmethod
    def default_model(cls, s: Settings) -> str | None:
        return s.anthropic_model

    def __init__(self, settings: Settings, model: str | None = None, api_key: str | None = None, base_url: str | None = None):
        import anthropic

        self.model = model or settings.anthropic_model
        key = api_key or settings.anthropic_api_key
        kwargs = {"base_url": base_url} if base_url else {}
        # A user's own key is passed explicitly; otherwise the server key (or the SDK's env/profile lookup).
        self.client = anthropic.AsyncAnthropic(api_key=key, **kwargs) if key else anthropic.AsyncAnthropic(**kwargs)

    # ---- conversion ----

    def _messages(self, history: list[AgentMessage]) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        for m in history:
            if m.role == "user":
                images = [
                    {"type": "image", "source": {"type": "base64", "media_type": i["media_type"], "data": i["data"]}} for i in m.images
                ]
                msg = {"role": "user", "content": images + [{"type": "text", "text": m.content}]}
            elif m.role == "tool":
                msg = {
                    "role": "user",
                    "content": [
                        {"type": "tool_result", "tool_use_id": r.call_id, "content": r.output, "is_error": r.is_error}
                        for r in m.tool_results
                    ],
                }
            elif m.raw_provider == self.name and m.raw is not None:
                msg = {"role": "assistant", "content": m.raw}  # replay verbatim (thinking blocks intact)
            else:
                blocks: list[dict[str, Any]] = []
                if m.content:
                    blocks.append({"type": "text", "text": m.content})
                blocks += [{"type": "tool_use", "id": c.id, "name": c.name, "input": c.arguments} for c in m.tool_calls]
                msg = {"role": "assistant", "content": blocks or [{"type": "text", "text": "…"}]}
            if out and out[-1]["role"] == msg["role"] == "user":
                out[-1]["content"] = out[-1]["content"] + msg["content"]
            else:
                out.append(msg)
        return out

    @staticmethod
    def _tools(tools: list[ToolSpec]) -> list[dict[str, Any]]:
        return [
            {"name": t.name, "description": t.description, "input_schema": t.json_schema(), "eager_input_streaming": True}
            for t in tools
        ]

    # ---- calls ----

    async def stream_step(
        self, system: str, history: list[AgentMessage], tools: list[ToolSpec], opts: TurnOptions
    ) -> AsyncIterator[StreamEvent]:
        import anthropic

        kwargs: dict[str, Any] = dict(
            model=self.model,
            max_tokens=max(opts.max_output_tokens, 16000),
            system=system,
            messages=self._messages(history),
            thinking={"type": "adaptive"},
            output_config={"effort": _EFFORT[opts.quality]},
            cache_control={"type": "ephemeral"},
            betas=_BETAS,
            fallbacks="default",
        )
        if tools:
            kwargs["tools"] = self._tools(tools)
            if not opts.allow_tool_calls:
                kwargs["tool_choice"] = {"type": "none"}

        try:
            async with self.client.beta.messages.stream(**kwargs) as stream:
                async for text in stream.text_stream:
                    yield StreamEvent(text=text)
                final = await stream.get_final_message()
        except ValueError as e:  # tool input JSON the SDK could not parse at all (eager streaming)
            raise LLMError(f"Model produced an unparseable tool call: {e}") from e
        except anthropic.APIError as e:
            raise _map_error(e) from e

        finish = _FINISH.get(final.stop_reason or "end_turn", "stop")
        text = "".join(b.text for b in final.content if b.type == "text")
        calls = [ToolCall(id=b.id, name=b.name, arguments=b.input if isinstance(b.input, dict) else {}) for b in final.content if b.type == "tool_use"]
        msg = AgentMessage(
            role="assistant",
            content=text,
            tool_calls=calls,
            raw=[b.to_dict() for b in final.content],
            raw_provider=self.name,
        )
        u = final.usage
        usage = Usage(u.input_tokens or 0, u.output_tokens or 0, getattr(u, "cache_read_input_tokens", 0) or 0)
        yield StreamEvent(done=StepResult(message=msg, finish=finish, usage=usage))

    async def structured(self, system: str, prompt: str, schema: type[T], opts: TurnOptions) -> tuple[T, Usage]:
        import anthropic

        try:
            resp = await self.client.beta.messages.parse(
                model=self.model,
                max_tokens=max(opts.max_output_tokens, 16000),
                system=system,
                messages=[{"role": "user", "content": prompt}],
                thinking={"type": "adaptive"},
                output_config={"effort": _EFFORT[opts.quality]},
                output_format=schema,
                betas=_BETAS,
                fallbacks="default",
            )
        except anthropic.APIError as e:
            raise _map_error(e) from e
        if resp.stop_reason == "refusal":
            raise RefusalError("The model declined this request.")
        if resp.stop_reason == "max_tokens" or resp.parsed_output is None:
            raise LLMError("The model's structured output was cut off or empty.")
        u = resp.usage
        return resp.parsed_output, Usage(u.input_tokens or 0, u.output_tokens or 0, getattr(u, "cache_read_input_tokens", 0) or 0)
