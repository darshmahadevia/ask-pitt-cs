import asyncio
import json
import re
from pathlib import Path
from unittest.mock import AsyncMock

import httpx
import pytest

from pitt.answer import MODELS, answer, facts, fingerprint, saved_answers
from pitt.models import Passage
from pitt.search import get_index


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
    return asyncio.run(answer("When?", [source]))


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


@pytest.mark.parametrize(
    ("cited", "mode"),
    [
        (["calendar-spring-2027-monitored-withdrawal"], "sources"),
        (["calendar-spring-2027-monitored-withdrawal", "forms-monitored-withdrawal"], "answer"),
    ],
)
def test_a_sentence_joining_two_passages_must_cite_both(monkeypatch, cited, mode):
    replies = [
        reply([{"text": "Send the form by 5:00 PM on March 19, 2027.", "source_ids": cited}])
    ]
    result, _ = ask(monkeypatch, "How do I withdraw from a class in Spring 2027?", replies * 2)
    assert result.mode == mode


def reply(claims, *, status=200, mode="answer"):
    content = json.dumps({"mode": mode, "claims": claims})
    return httpx.Response(
        status,
        request=httpx.Request("POST", "https://test.invalid"),
        json={"choices": [{"message": {"content": content}}]},
    )


def ask(monkeypatch, question, replies):
    """Returns the result and the models that were asked, in order."""
    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    post = AsyncMock(side_effect=replies)
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    result = asyncio.run(answer(question, get_index().search(question)))
    return result, [call.kwargs["json"]["model"] for call in post.await_args_list]


QUESTION = "What are the prerequisites for the peer tutoring appointment?"
GOOD = [{"text": "Book through Navigate360.", "source_ids": ["success-cs-peer-tutoring"]}]
BAD = [{"text": "Book by March 3.", "source_ids": ["success-cs-peer-tutoring"]}]


@pytest.mark.parametrize(
    "first",
    [reply([], status=429), reply([], status=503), reply(BAD), httpx.ReadTimeout("slow")],
    ids=["quota", "outage", "unsupported", "timeout"],
)
def test_the_second_model_steps_in(monkeypatch, first):
    result, models = ask(monkeypatch, QUESTION, [first, reply(GOOD)])
    assert result.mode == "answer"
    assert models == list(MODELS)


def test_one_good_answer_uses_one_request(monkeypatch):
    result, models = ask(monkeypatch, QUESTION, [reply(GOOD)])
    assert result.mode == "answer"
    assert models == [MODELS[0]]


def example_questions():
    content = (Path(__file__).parents[1] / "src" / "content.ts").read_text()
    questions = re.findall(r'question: "([^"]+)"', content)
    assert len(questions) == 5
    return questions


@pytest.mark.parametrize("question", example_questions())
def test_every_example_is_answered_without_a_model(monkeypatch, question):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    result = asyncio.run(answer(f"  {question.upper()} ", get_index().search(question)))
    assert result.mode in ("answer", "partial")
    assert result.claims


def test_saved_answers_were_reviewed_against_the_current_passages():
    """If this fails, reread the answer against the new text, then update its fingerprint."""
    passages = {p.id: p for p in get_index().passages}
    for record in saved_answers().values():
        cited = {key for claim in record["claims"] for key in claim["source_ids"]}
        assert record["evidence"] == {key: fingerprint(passages[key].text) for key in cited}


def test_a_changed_passage_retires_its_saved_answer(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    question = next(iter(saved_answers().values()))["question"]
    changed = [
        p.model_copy(update={"text": p.text + " Updated."}) for p in get_index().search(question)
    ]
    assert asyncio.run(answer(question, changed)).mode == "sources"
