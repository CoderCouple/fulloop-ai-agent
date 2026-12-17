"""OpenAI adapter (Chat Completions API)."""

from __future__ import annotations

import json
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
from .structured import with_repair

T = TypeVar("T", bound=BaseModel)

_EFFORT = {"fast": "low", "balanced": "medium", "thorough": "high"}
_FINISH = {"stop": "stop", "tool_calls": "tool_use", "length": "length", "content_filter": "refusal"}


def _map_error(e: Exception, label: str) -> LLMError:
    import openai

    if isinstance(e, openai.AuthenticationError | openai.PermissionDeniedError):
        return AuthError(f"{label} rejected the API key.")
    if isinstance(e, openai.RateLimitError):
        retry = e.response.headers.get("retry-after")
        return RateLimitError(f"Rate limited by {label}.", float(retry) if retry else None)
    if isinstance(e, openai.NotFoundError):
        return ProviderUnavailableError(f"{label} model not found. Check the configured model id.")
    if isinstance(e, openai.BadRequestError) and "context" in str(e.message).lower():
        return ContextTooLongError("The conversation is too long for the model's context window.")
    if isinstance(e, openai.APIStatusError):
        return LLMError(f"{label} API error ({e.status_code}): {e.message}")
    if isinstance(e, openai.APIConnectionError):
        return ProviderUnavailableError(f"Could not reach {label}.")
    return LLMError(str(e))


class _ChatCompletionsBase:
    label = "OpenAI"
    capabilities = Capabilities(tool_calling=True, native_json_schema=True, reasoning=True)
    send_reasoning_effort = True
    supports_json_schema = True

    def __init__(self, model: str, api_key: str | None, base_url: str | None):
        import openai

        self.model = model
        self.client = openai.AsyncOpenAI(api_key=api_key, base_url=base_url)

    def _messages(self, system: str, history: list[AgentMessage]) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = [{"role": "system", "content": system}]
        for m in history:
            if m.role == "user":
                if m.images:
                    parts: list[dict[str, Any]] = [{"type": "text", "text": m.content}]
                    parts += [{"type": "image_url", "image_url": {"url": f"data:{i['media_type']};base64,{i['data']}"}} for i in m.images]
                    out.append({"role": "user", "content": parts})
                else:
                    out.append({"role": "user", "content": m.content})
            elif m.role == "tool":
                out += [{"role": "tool", "tool_call_id": r.call_id, "content": r.output} for r in m.tool_results]
            else:
                msg: dict[str, Any] = {"role": "assistant", "content": m.content or None}
                if m.tool_calls:
                    msg["tool_calls"] = [
                        {"id": c.id, "type": "function", "function": {"name": c.name, "arguments": json.dumps(c.arguments)}}
                        for c in m.tool_calls
                    ]
                out.append(msg)
        return out

    @staticmethod
    def _tools(tools: list[ToolSpec]) -> list[dict[str, Any]]:
        return [
            {"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.json_schema()}}
            for t in tools
        ]

    def _extra(self, opts: TurnOptions) -> dict[str, Any]:
        return {"reasoning_effort": _EFFORT[opts.quality]} if self.send_reasoning_effort else {}

    async def stream_step(
        self, system: str, history: list[AgentMessage], tools: list[ToolSpec], opts: TurnOptions
    ) -> AsyncIterator[StreamEvent]:
        import openai

        kwargs: dict[str, Any] = dict(
            model=self.model,
            messages=self._messages(system, history),
            stream=True,
            stream_options={"include_usage": True},
            max_completion_tokens=opts.max_output_tokens,
            **self._extra(opts),
        )
        if tools:
            kwargs["tools"] = self._tools(tools)
            if not opts.allow_tool_calls:
                kwargs["tool_choice"] = "none"

        text: list[str] = []
        calls: dict[int, dict[str, str]] = {}
        finish = "stop"
        usage = Usage()
        try:
            stream = await self.client.chat.completions.create(**kwargs)
            async for chunk in stream:
                if chunk.usage:
                    cached = getattr(getattr(chunk.usage, "prompt_tokens_details", None), "cached_tokens", 0) or 0
                    usage = Usage(chunk.usage.prompt_tokens or 0, chunk.usage.completion_tokens or 0, cached)
                if not chunk.choices:
                    continue
                choice = chunk.choices[0]
                delta = choice.delta
                if delta.content:
                    text.append(delta.content)
                    yield StreamEvent(text=delta.content)
                for tc in delta.tool_calls or []:
                    slot = calls.setdefault(tc.index, {"id": "", "name": "", "args": ""})
                    if tc.id:
                        slot["id"] = tc.id
                    if tc.function and tc.function.name:
                        slot["name"] += tc.function.name
                    if tc.function and tc.function.arguments:
                        slot["args"] += tc.function.arguments
                if choice.finish_reason:
                    finish = _FINISH.get(choice.finish_reason, "stop")
        except openai.APIError as e:
            raise _map_error(e, self.label) from e

        tool_calls: list[ToolCall] = []
        for i, slot in sorted(calls.items()):
            try:
                args = json.loads(slot["args"] or "{}")
                tool_calls.append(ToolCall(id=slot["id"] or f"call_{i}", name=slot["name"], arguments=args))
            except json.JSONDecodeError as e:
                tool_calls.append(ToolCall(id=slot["id"] or f"call_{i}", name=slot["name"], arguments={}, parse_error=str(e)))
        if tool_calls and finish == "stop":
            finish = "tool_use"
        msg = AgentMessage(role="assistant", content="".join(text), tool_calls=tool_calls)
        yield StreamEvent(done=StepResult(message=msg, finish=finish, usage=usage))

    async def structured(self, system: str, prompt: str, schema: type[T], opts: TurnOptions) -> tuple[T, Usage]:
        import openai

        messages = [{"role": "system", "content": system}, {"role": "user", "content": prompt}]
        try:
            if self.supports_json_schema:
                resp = await self.client.chat.completions.parse(
                    model=self.model,
                    messages=messages,
                    response_format=schema,
                    max_completion_tokens=max(opts.max_output_tokens, 16000),
                    **self._extra(opts),
                )
                choice = resp.choices[0]
                if choice.message.refusal:
                    raise RefusalError("The model declined this request.")
                if choice.message.parsed is None:
                    raise LLMError("The model's structured output was empty.")
                u = resp.usage
                return choice.message.parsed, Usage(u.prompt_tokens if u else 0, u.completion_tokens if u else 0)

            total = Usage()

            async def call(p: str) -> str:
                nonlocal total
                r = await self.client.chat.completions.create(
                    model=self.model,
                    messages=[messages[0], {"role": "user", "content": p}],
                    max_completion_tokens=max(opts.max_output_tokens, 16000),
                )
                if r.usage:
                    total = total + Usage(r.usage.prompt_tokens or 0, r.usage.completion_tokens or 0)
                return r.choices[0].message.content or ""

            return await with_repair(call, prompt, schema), total
        except openai.LengthFinishReasonError as e:
            raise LLMError("The model's structured output was cut off.") from e
        except openai.APIError as e:
            raise _map_error(e, self.label) from e


@register_provider("openai")
class OpenAIProvider(_ChatCompletionsBase):
    label = "OpenAI"

    @classmethod
    def configured(cls, s: Settings) -> bool:
        return bool(s.openai_api_key and s.openai_model)

    @classmethod
    def default_model(cls, s: Settings) -> str | None:
        return s.openai_model

    def __init__(self, settings: Settings, model: str | None = None, api_key: str | None = None, base_url: str | None = None):
        self.send_reasoning_effort = settings.openai_reasoning
        super().__init__(model or settings.openai_model or "", api_key or settings.openai_api_key, base_url or settings.openai_base_url)


@register_provider("ollama")
class OllamaProvider(_ChatCompletionsBase):
    """Local models via Ollama's OpenAI-compatible API. No API key; runs on the server's hardware."""

    label = "Ollama (local)"
    capabilities = Capabilities(tool_calling=True, native_json_schema=True, reasoning=False)
    send_reasoning_effort = False

    @classmethod
    def configured(cls, s: Settings) -> bool:
        return bool(s.ollama_base_url)

    @classmethod
    def default_model(cls, s: Settings) -> str | None:
        return s.ollama_model

    def __init__(self, settings: Settings, model: str | None = None, api_key: str | None = None, base_url: str | None = None):
        root = (base_url or settings.ollama_base_url or "http://127.0.0.1:11434").rstrip("/")
        super().__init__(model or settings.ollama_model, api_key or "ollama", f"{root}/v1")
        self.label = f"Ollama ({self.model})"


async def ollama_models(settings: Settings, timeout_s: float = 2.0) -> list[str]:
    """Names of the models installed in the configured Ollama, or [] if it isn't reachable."""
    if not settings.ollama_base_url:
        return []
    import httpx

    try:
        async with httpx.AsyncClient(timeout=timeout_s) as c:
            r = await c.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags")
            r.raise_for_status()
            return sorted(m["name"] for m in r.json().get("models", []) if "embed" not in m["name"])
    except (httpx.HTTPError, ValueError, KeyError):
        return []
