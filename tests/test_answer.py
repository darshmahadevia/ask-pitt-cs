import asyncio
import json
from unittest.mock import AsyncMock

import httpx
import pytest

from pitt.answer import answer, facts
from pitt.models import Passage


@pytest.fixture
def source():
    return Passage(
        id="dates",
        title="SCI",
        section="Withdrawal",
        text="March 19, 2027 by 5:00 PM. CS 0445 with a C or better.",
        url="https://www.sci.pitt.edu/",
        checked="2026-12-25",
        period=None,
        links=[],
        keywords=[],
    )


def generate(monkeypatch, source, claims, *, status=200, mode="answer"):
    response = httpx.Response(
        status,
        request=httpx.Request("POST", "https://test.invalid"),
        json={"choices": [{"message": {"content": json.dumps({"mode": mode, "claims": claims})}}]},
    )
    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    post = AsyncMock(return_value=response)
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    result = asyncio.run(answer("When?", [source]))
    post.assert_awaited_once()
    return result


@pytest.mark.parametrize(
    ("text", "ids"),
    [
        ("March 20, 2027", ["dates"]),
        ("April 19", ["dates"]),
        ("March 19 at 6pm", ["dates"]),
        ("CS 0445 needs a B", ["dates"]),
        ("CS 0445 needs a C-", ["dates"]),
        ("CS 0446 needs a C", ["dates"]),
        ("March 19", ["bogus"]),
        ("March 19", []),
        ("Go to https://fake.invalid", ["dates"]),
    ],
)
def test_bad_claim_falls_back(monkeypatch, source, text, ids):
    result = generate(monkeypatch, source, [{"text": text, "source_ids": ids}])
    assert (result.mode, result.reason, result.claims) == ("sources", "invalid", [])
    assert result.sources[0].text == source.text


def test_equivalent_literals(monkeypatch, source):
    result = generate(
        monkeypatch,
        source,
        [{"text": "Mar. 19, 2027 at 5 p.m. for CS445.", "source_ids": ["dates"]}],
    )
    assert result.mode == "answer"
    assert result.sources[0].url == source.url
    assert facts("CS-445 requires three credits.") == facts("cs 0445 requires 3 credits.")


def test_insufficient_evidence(monkeypatch, source):
    assert generate(monkeypatch, source, [], mode="insufficient").mode == "no_match"


@pytest.mark.parametrize(("status", "reason"), [(429, "limit"), (503, "unavailable")])
def test_provider_failure(monkeypatch, source, status, reason):
    result = generate(monkeypatch, source, [], status=status)
    assert result.mode == "sources"
    assert result.reason == reason


def test_no_request_when_key_or_evidence_is_missing(monkeypatch, source):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    assert asyncio.run(answer("Question", [source])).mode == "sources"
    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    post = AsyncMock()
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    assert asyncio.run(answer("Question", [])).mode == "no_match"
    source.text = "x" * 7000
    assert asyncio.run(answer("Question", [source])).reason == "limit"
    post.assert_not_called()


def test_an_sci_listing_cannot_decide_personal_eligibility(monkeypatch, source):
    source.section = "SCI listing only. Catalog comparison unavailable."
    result = generate(
        monkeypatch,
        source,
        [
            {"text": "You do not meet the prerequisites for CS 0445.", "source_ids": ["dates"]},
        ],
    )
    assert result.mode == "sources"
    assert not result.claims


def test_conflict_requires_multiple_passages(monkeypatch, source):
    result = generate(
        monkeypatch, source, [{"text": "Dates differ.", "source_ids": ["dates"]}], mode="conflict"
    )
    assert result.mode == "sources"
    assert result.reason == "invalid"


def test_two_requirements_from_one_page_do_not_imply_pages_disagree(source):
    from pitt.answer import checked_result
    from pitt.models import Claim, Generated

    second = source.model_copy(update={"id": "other", "section": "Other conditions"})
    result = checked_result(
        Generated(
            mode="conflict",
            claims=[
                Claim(text="The deadline is March 19.", source_ids=["dates"]),
                Claim(text="The cutoff is 5pm.", source_ids=["other"]),
            ],
        ),
        [source, second],
    )
    assert result.mode == "answer"
    assert len(result.sources) == 2
