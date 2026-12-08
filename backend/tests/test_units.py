from __future__ import annotations

import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi import HTTPException
from pydantic import BaseModel

from app import auth
from app.config import Settings
from app.llm.anthropic_provider import AnthropicProvider
from app.llm.base import AgentMessage, InvalidOutputError, ToolCall, ToolResult
from app.llm.openai_provider import OpenAIProvider
from app.llm.structured import extract_json, parse_model
from app.rubrics import QuestionOutcome, overall_score, resume_relevance, verdict_for


# ---- scoring math ----


def test_weighted_overall_with_hints_and_skips():
    qs = [
        QuestionOutcome("q1", 2.0, 8.0, hints=2, skipped=False),  # 8 - 2*0.5 = 7
        QuestionOutcome("q2", 1.0, 9.0, hints=0, skipped=True),  # skipped → 0
    ]
    assert overall_score(qs, "mock") == round((7 * 2 + 0) / 3, 1)
    assert overall_score(qs, "practice") == round((7.5 * 2) / 3, 1)
    assert overall_score([], "mock") == 0.0


def test_verdict_bands_model_can_only_lower():
    assert verdict_for(8.6) == "strong_hire"
    assert verdict_for(7.0) == "hire"
    assert verdict_for(3.9) == "no_hire"
    assert verdict_for(8.6, "lean_hire") == "lean_hire"
    assert verdict_for(4.0, "strong_hire") == "lean_no_hire"


def test_resume_relevance_weights_by_band():
    assert resume_relevance(0, 8, 4, 8, 8) == round((8 + 0.75 * 4 + 8 + 1.25 * 8) / 4, 2)
    assert resume_relevance(6, 8, 8, 2, 8) == round((1.25 * 8 + 1.25 * 8 + 0.25 * 2 + 1.25 * 8) / 4, 2)


# ---- structured output parsing ----


class Thing(BaseModel):
    a: int
    b: str


def test_extract_json_handles_fences_prose_and_braces_in_strings():
    assert extract_json('Sure!\n```json\n{"a": 1, "b": "x}"}\n```') == '{"a": 1, "b": "x}"}'
    assert parse_model('noise {"a": 2, "b": "{y}"} trailing', Thing) == Thing(a=2, b="{y}")
    with pytest.raises(InvalidOutputError):
        parse_model('{"a": "nope"}', Thing)


# ---- Supabase JWT verification ----


@pytest.fixture
def es256(monkeypatch):
    key = ec.generate_private_key(ec.SECP256R1())
    jwk = jwt.PyJWK.from_dict({**jwt.algorithms.ECAlgorithm.to_jwk(key.public_key(), as_dict=True), "kid": "k1", "alg": "ES256"})

    async def fake_refresh(self):
        self._keys, self._fetched_at = {"k1": jwk}, time.monotonic()

    monkeypatch.setattr(auth.JWKSCache, "_refresh", fake_refresh)
    monkeypatch.setattr(auth, "_jwks", None)
    return key


def _token(key, settings, **over):
    claims = {"sub": "user-1", "email": "a@b.c", "aud": "authenticated", "iss": f"{settings.supabase_url}/auth/v1", "exp": int(time.time()) + 300} | over
    return jwt.encode(claims, key, algorithm="ES256", headers={"kid": "k1"})


async def test_verify_es256_token(es256):
    s = Settings(supabase_url="http://sb.test")
    user = await auth.verify_token(_token(es256, s), s)
    assert user == auth.CurrentUser(id="user-1", email="a@b.c")


@pytest.mark.parametrize("over", [{"aud": "anon"}, {"exp": int(time.time()) - 10}, {"iss": "http://evil/auth/v1"}])
async def test_reject_bad_claims(es256, over):
    s = Settings(supabase_url="http://sb.test")
    with pytest.raises(HTTPException) as e:
        await auth.verify_token(_token(es256, s, **over), s)
    assert e.value.status_code == 401


async def test_hs256_legacy_secret():
    s = Settings(supabase_url="http://sb.test", supabase_jwt_secret="x" * 40)
    tok = jwt.encode({"sub": "u2", "aud": "authenticated", "iss": "http://sb.test/auth/v1", "exp": int(time.time()) + 60}, "x" * 40, algorithm="HS256")
    assert (await auth.verify_token(tok, s)).id == "u2"
    with pytest.raises(HTTPException):
        await auth.verify_token(tok, Settings(supabase_url="http://sb.test", supabase_jwt_secret="y" * 40))


# ---- provider history conversion ----

HISTORY = [
    AgentMessage(role="user", content="hi"),
    AgentMessage(role="assistant", content="", tool_calls=[ToolCall(id="t1", name="get_interview_state", arguments={})]),
    AgentMessage(role="tool", tool_results=[ToolResult("t1", "get_interview_state", '{"ok":1}')]),
    AgentMessage(role="assistant", content="Question one…"),
    AgentMessage(role="user", content="answer"),
]


def test_anthropic_conversion_and_raw_replay():
    p = AnthropicProvider.__new__(AnthropicProvider)
    msgs = p._messages(HISTORY)
    assert [m["role"] for m in msgs] == ["user", "assistant", "user", "assistant", "user"]
    assert msgs[1]["content"][0] == {"type": "tool_use", "id": "t1", "name": "get_interview_state", "input": {}}
    assert msgs[2]["content"][0]["type"] == "tool_result" and msgs[2]["content"][0]["tool_use_id"] == "t1"
    raw = [{"type": "thinking", "thinking": "", "signature": "sig"}, {"type": "text", "text": "x"}]
    replay = p._messages([AgentMessage(role="user", content="q"), AgentMessage(role="assistant", content="x", raw=raw, raw_provider="anthropic")])
    assert replay[1]["content"] is raw  # verbatim, thinking blocks intact


def test_openai_conversion():
    p = OpenAIProvider.__new__(OpenAIProvider)
    msgs = p._messages("sys", HISTORY)
    assert msgs[0] == {"role": "system", "content": "sys"}
    assert msgs[2]["tool_calls"][0]["function"]["name"] == "get_interview_state"
    assert msgs[3] == {"role": "tool", "tool_call_id": "t1", "content": '{"ok":1}'}
