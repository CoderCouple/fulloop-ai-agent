"""Provider-neutral types for the LLM layer.

The engine and agents depend only on this module. Each vendor adapter converts these types to and
from its own wire format.
"""

from __future__ import annotations

import json
from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from typing import Any, ClassVar, Literal, Protocol, TypeVar

from pydantic import BaseModel

Quality = Literal["fast", "balanced", "thorough"]
Finish = Literal["stop", "tool_use", "length", "refusal"]
T = TypeVar("T", bound=BaseModel)


# ---------- errors ----------


class LLMError(Exception):
    code = "llm_error"

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class AuthError(LLMError):
    code = "provider_auth"


class RateLimitError(LLMError):
    code = "rate_limited"

    def __init__(self, message: str, retry_after: float | None = None):
        super().__init__(message)
        self.retry_after = retry_after


class ContextTooLongError(LLMError):
    code = "context_too_long"


class ProviderUnavailableError(LLMError):
    code = "provider_unavailable"


class RefusalError(LLMError):
    code = "refusal"


class InvalidOutputError(LLMError):
    code = "invalid_output"


# ---------- messages and tools ----------


@dataclass
class ToolSpec:
    name: str
    description: str
    input_model: type[BaseModel]

    def json_schema(self) -> dict:
        schema = self.input_model.model_json_schema()
        schema.pop("title", None)
        schema.setdefault("properties", {})
        return schema


@dataclass
class ToolCall:
    id: str
    name: str
    arguments: dict
    # Set when the model's arguments could not be parsed as JSON.
    parse_error: str | None = None


@dataclass
class ToolResult:
    call_id: str
    name: str
    output: str
    is_error: bool = False


@dataclass
class AgentMessage:
    """One entry in the vendor-neutral, append-only conversation history."""

    role: Literal["user", "assistant", "tool"]
    content: str = ""
    tool_calls: list[ToolCall] = field(default_factory=list)
    tool_results: list[ToolResult] = field(default_factory=list)
    # User-message images: [{"media_type": "image/png", "data": "<base64>"}]
    images: list[dict] = field(default_factory=list)
    # Provider-native payload for assistant steps; replayed verbatim only by `raw_provider`.
    raw: Any = None
    raw_provider: str | None = None

    def to_json(self) -> str:
        return json.dumps(
            {
                "role": self.role,
                "content": self.content,
                "tool_calls": [c.__dict__ for c in self.tool_calls],
                "tool_results": [r.__dict__ for r in self.tool_results],
                "images": self.images,
                "raw": self.raw,
                "raw_provider": self.raw_provider,
            }
        )

    @classmethod
    def from_json(cls, data: str) -> AgentMessage:
        d = json.loads(data)
        return cls(
            role=d["role"],
            content=d.get("content", ""),
            tool_calls=[ToolCall(**c) for c in d.get("tool_calls", [])],
            tool_results=[ToolResult(**r) for r in d.get("tool_results", [])],
            images=d.get("images", []),
            raw=d.get("raw"),
            raw_provider=d.get("raw_provider"),
        )


@dataclass
class Usage:
    input_tokens: int = 0
    output_tokens: int = 0
    cached_input_tokens: int = 0

    def __add__(self, other: Usage) -> Usage:
        return Usage(
            self.input_tokens + other.input_tokens,
            self.output_tokens + other.output_tokens,
            self.cached_input_tokens + other.cached_input_tokens,
        )


@dataclass
class StepResult:
    message: AgentMessage  # the assistant step, ready to append to history
    finish: Finish
    usage: Usage = field(default_factory=Usage)


@dataclass
class StreamEvent:
    text: str | None = None
    done: StepResult | None = None


@dataclass
class TurnOptions:
    quality: Quality = "balanced"
    max_output_tokens: int = 16000
    # False = tools stay declared (history may reference them) but the model must answer in text.
    allow_tool_calls: bool = True


@dataclass
class Capabilities:
    tool_calling: bool = True
    native_json_schema: bool = True
    reasoning: bool = False


class LLMProvider(Protocol):
    name: ClassVar[str]
    label: ClassVar[str]
    model: str
    capabilities: Capabilities

    def stream_step(
        self,
        system: str,
        history: list[AgentMessage],
        tools: list[ToolSpec],
        opts: TurnOptions,
    ) -> AsyncIterator[StreamEvent]:
        """One model call. Yields text deltas, then exactly one `done` event."""
        ...

    async def structured(
        self, system: str, prompt: str, schema: type[T], opts: TurnOptions
    ) -> tuple[T, Usage]:
        """One-shot call whose output is validated against `schema`."""
        ...


def render_tool_output(output: Any) -> str:
    return output if isinstance(output, str) else json.dumps(output, default=str)
