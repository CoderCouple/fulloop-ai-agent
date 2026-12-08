"""Every bank question's starter code must compile and run (stubs print FAIL lines, exit 0)."""

from __future__ import annotations

import pytest

from app.question_bank import QUESTIONS
from sandbox_service.runner import available_languages, run

LANGS = ["python", "javascript", "typescript", "java", "cpp", "go"]
AVAILABLE = set(available_languages())


def test_bank_has_complete_entries():
    assert len(QUESTIONS) >= 12
    for q in QUESTIONS.values():
        assert set(q.starter_code) == set(LANGS), q.id
        assert len(q.hint_ladder) == 3 and q.expected_approach and q.ideal_time_complexity, q.id
        assert q.levels and q.topics, q.id


@pytest.mark.parametrize("qid,lang", [(q, l) for q in QUESTIONS for l in LANGS])
def test_starter_runs(qid: str, lang: str):
    if lang not in AVAILABLE:
        pytest.skip(f"{lang} toolchain not installed")
    r = run(lang, QUESTIONS[qid].starter_code[lang])
    out = r if isinstance(r, dict) else r.__dict__
    assert not out.get("compile_error"), out.get("compile_error")
    assert out.get("exit_code") == 0, out.get("stderr")
    assert "PASS" in out.get("stdout", "") or "FAIL" in out.get("stdout", "")
