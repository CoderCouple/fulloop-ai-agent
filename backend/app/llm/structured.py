"""Validate structured model output; shared by every adapter."""

from __future__ import annotations

import json
import re
from collections.abc import Awaitable, Callable
from typing import TypeVar

from pydantic import BaseModel, ValidationError

from .base import InvalidOutputError

T = TypeVar("T", bound=BaseModel)

_FENCE = re.compile(r"```(?:json)?\s*(.*?)```", re.DOTALL)


def extract_json(text: str) -> str:
    """Return the first JSON object in `text` (handles code fences and leading prose)."""
    m = _FENCE.search(text)
    if m:
        text = m.group(1)
    start = text.find("{")
    if start < 0:
        raise ValueError("no JSON object found")
    depth = 0
    in_str = False
    esc = False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    raise ValueError("unterminated JSON object")


def parse_model(text: str, schema: type[T]) -> T:
    try:
        return schema.model_validate_json(extract_json(text))
    except (ValueError, ValidationError) as e:
        raise InvalidOutputError(f"Model output did not match {schema.__name__}: {e}") from e


def schema_instructions(schema: type[BaseModel]) -> str:
    return (
        "Respond with a single JSON object and nothing else. It must validate against this JSON "
        f"schema:\n{json.dumps(schema.model_json_schema())}"
    )


async def with_repair(
    call: Callable[[str], Awaitable[str]], prompt: str, schema: type[T]
) -> T:
    """Prompt-only structured output: call, validate, and retry once with the errors."""
    text = await call(f"{prompt}\n\n{schema_instructions(schema)}")
    try:
        return parse_model(text, schema)
    except InvalidOutputError as e:
        retry = (
            f"{prompt}\n\n{schema_instructions(schema)}\n\nYour previous answer was invalid: "
            f"{e.message[:2000]}\nReturn only the corrected JSON object."
        )
        return parse_model(await call(retry), schema)
