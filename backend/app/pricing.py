"""Approximate USD prices per million tokens, for the per-session cost estimate.

Override or extend with env MODEL_PRICES_JSON='{"model-id": [input, output, cached_input]}'.
"""

from __future__ import annotations

import json
import os

from .llm.base import Usage

# input, output, cached-input ($ per 1M tokens)
_PRICES: dict[str, tuple[float, float, float]] = {
    "claude-opus-5-5": (4.00, 20.00, 0.20),
    "claude-sonnet-5-5": (2.00, 10.00, 0.20),
    "claude-haiku-5-5": (0.10, 0.50, 0.01),
    "fake-1": (0.0, 0.0, 0.0),
}
_PRICES.update({k: tuple(v) for k, v in json.loads(os.getenv("MODEL_PRICES_JSON", "{}")).items()})


def cost_usd(model: str, usage: Usage) -> float:
    price = _PRICES.get(model)
    if price is None:
        return 0.0
    uncached = max(0, usage.input_tokens - usage.cached_input_tokens)
    return (uncached * price[0] + usage.output_tokens * price[1] + usage.cached_input_tokens * price[2]) / 1_000_000
