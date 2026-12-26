import asyncio
import json
import re
from pathlib import Path
from unittest.mock import AsyncMock

import httpx
import pytest

from pitt.answer import (
    MAX_BYTES,
    MODELS,
    answer,
    checked_result,
    facts,
    fingerprint,
    request_body,
    saved_answers,
    within_budget,
)
from pitt.models import Claim, Generated, Passage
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


def without_a_model(monkeypatch, question):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    return asyncio.run(answer(question, get_index().search(question)))


@pytest.mark.parametrize(
    ("question", "opening"),
    [
        ("can i take CS 0449 and CS 0447 together", "Yes, their rules allow it."),
        ("Can I take CS 0445 and CS 1501 at the same time?", "Not normally."),
        ("CS 1501 and CS 0447 in the same semester?", "Neither course is listed"),
    ],
)
def test_two_courses_in_one_term_follow_the_published_rules(monkeypatch, question, opening):
    result = without_a_model(monkeypatch, question)
    assert result.mode == "partial"
    assert result.claims[0].text.startswith(opening)
    assert len(result.sources) == 2


def test_the_student_wiki_is_labelled_and_never_indexed(monkeypatch):
    for question in ("course prerequisite graph", "What are the easiest CS electives?"):
        source = without_a_model(monkeypatch, question).sources[0]
        assert source.url.startswith("https://pittcs.wiki/")
        assert "not an official Pitt page" in source.title
    assert all(".pitt.edu/" in p.url for p in get_index().passages)
    with pytest.raises(ValueError, match="official"):
        Passage(**{**get_index().passages[0].model_dump(), "url": "https://pittcs.wiki/"})


@pytest.mark.parametrize(
    "question",
    [
        "Does CS 1501 cover graph algorithms?",
        "How hard is it to transfer into CS?",
        "How do I contact my TA?",
        "How do I join the waitlist for CS 1501?",
    ],
)
def test_pointers_leave_other_questions_to_the_passages(question):
    from pitt.pointers import pointer

    assert pointer(question) is None


def test_long_evidence_drops_whole_passages_from_the_end(source):
    passages = [source.model_copy(update={"id": f"p{i}", "text": "x" * 1500}) for i in range(5)]
    kept = within_budget("When?", passages)
    assert kept == passages[: len(kept)]
    assert 0 < len(kept) < 5
    assert len(json.dumps(request_body("When?", kept)).encode()) <= MAX_BYTES


def test_only_the_first_five_points_are_kept(monkeypatch, source):
    claims = [{"text": f"Point {'abcdefg'[i]}.", "source_ids": ["dates"]} for i in range(7)]
    result = generate(monkeypatch, source, claims)
    assert [c.text for c in result.claims] == [c["text"] for c in claims[:5]]


@pytest.mark.parametrize(
    ("question", "cited"),
    [
        ("what grade do i need to pass a class", "grading-points"),
        ("How much do I need to pass CS 1501?", "grading-points"),
        ("Is a D a passing grade?", "grading-points"),
        (
            "would doing my internship in summer, would i have to take capstone before it or after",
            "cs-major-capstone",
        ),
        ("What is academic probation in SCI?", "standing-notice"),
        ("How do I take a class pass/fail?", None),
        ("How do I apply for internship credit?", None),
    ],
)
def test_reviewed_answers_match_rewordings_but_not_other_questions(monkeypatch, question, cited):
    result = without_a_model(monkeypatch, question)
    assert result.mode == ("answer" if cited else "sources")
    assert not cited or cited in {p.id for p in result.sources}


def test_unusual_spaces_and_hyphens_do_not_reject_a_right_answer(monkeypatch, source):
    text = "CS\u202f0445 needs a C by March\u00a019."
    result = generate(monkeypatch, source, [{"text": text, "source_ids": ["dates"]}])
    assert result.claims[0].text == "CS 0445 needs a C by March 19."


@pytest.mark.parametrize(
    ("question", "text", "kept"),
    [
        ("does 3.249 round up", "No, 3.249 is under the 3.25 needed for Cum Laude.", True),
        ("does 3.249 round up", "Yes, 3.249 is enough.", False),
        ("is it March 2", "Yes, it is March 2, and Cum Laude needs 3.25.", False),
        ("my gpa is great", "No, 3.249 is under the 3.25 needed for Cum Laude.", False),
    ],
)
def test_a_students_own_number_needs_the_rules_number_beside_it(question, text, kept):
    honors = [p for p in get_index().passages if p.id == "registrar-honors"]
    draft = Generated(mode="answer", claims=[Claim(text=text, source_ids=["registrar-honors"])])
    if kept:
        assert checked_result(draft, honors, question).claims
    else:
        with pytest.raises(ValueError, match="Unsupported"):
            checked_result(draft, honors, question)


def test_a_detail_from_another_cited_passage_gets_its_citation(source):
    other = source.model_copy(update={"id": "other", "text": "You need 120 credits."})
    draft = Generated(
        mode="answer",
        claims=[
            Claim(text="You need 120 credits.", source_ids=["other"]),
            Claim(text="The 120 credits need a C by March 19.", source_ids=["dates"]),
        ],
    )
    assert checked_result(draft, [source, other]).claims[1].source_ids == ["dates", "other"]
    draft.claims = [Claim(text="The 120 credits need a C.", source_ids=["dates"])]
    with pytest.raises(ValueError, match="Unsupported"):
        checked_result(draft, [source, other])


@pytest.mark.parametrize(
    ("question", "opening"),
    [
        ("does cs 1520 require cs 1501?", "No, SCI doesn’t list CS 1501"),
        ("does cs 1621 require cs 0445?", "SCI lists this rule for CS 1621"),
        ("got a C- in CS 0445. can i take CS 1501?", "The listed minimum is a C, so a C- doesn’t"),
        ("got a C- in CS 0134. can i take CS 1501?", "SCI lists this rule for CS 1501"),
        ("whats the prereq for cs 1679", "SCI’s listing for CS 1679 doesn’t state a prerequisite"),
        ("can i take cs 0441", "SCI’s rule for what to take before or alongside CS 0441"),
    ],
)
def test_course_rules_answer_what_they_settle(monkeypatch, question, opening):
    result = without_a_model(monkeypatch, question)
    assert result.mode == "partial"
    assert result.claims[0].text.startswith(opening)


def test_short_dates_on_a_page_support_the_written_out_date():
    page = next(p for p in get_index().passages if p.id == "internship-cs1900-deadlines")
    result = checked_result(
        Generated(
            mode="answer",
            claims=[Claim(text="CS 1900 must be approved by June 1.", source_ids=[page.id])],
        ),
        [page],
    )
    assert result.mode == "answer"
    with pytest.raises(ValueError):
        checked_result(
            Generated(
                mode="answer",
                claims=[Claim(text="CS 1900 must be approved by June 2.", source_ids=[page.id])],
            ),
            [page],
        )


def test_class_times_point_to_the_live_schedule():
    for question in ("what time does cs 1550 meet next semester", "where does CS 1501 meet"):
        result = asyncio.run(answer(question, get_index().search(question)))
        assert result.mode == "no_match"
        assert result.sources[0].url == "https://courses.sci.pitt.edu/"
    question = "Do I meet the requirements for CS 1501?"
    result = asyncio.run(answer(question, get_index().search(question)))
    assert result.mode == "partial" and "CS 1501" in result.claims[0].text
