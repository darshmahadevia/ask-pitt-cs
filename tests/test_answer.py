import asyncio
import json
import re
import time
from pathlib import Path
from unittest.mock import AsyncMock

import httpx
import pytest

from pitt.answer import (
    MAX_BYTES,
    MODELS,
    answer,
    checked_result,
    request_body,
    within_budget,
)
from pitt.literals import facts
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
        ("CS 0445 needs an A", ["dates"]),
        ("CS 0445 needs a C−", ["dates"]),
        ("CS 0445 needs a C-", ["dates"]),
        ("CS 0446 needs a C", ["dates"]),
        ("March 19", ["bogus"]),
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


@pytest.mark.parametrize(
    "claims",
    [[], [{"text": "The passages don't say.", "source_ids": []}]],
    ids=["no claims", "only an uncited note"],
)
def test_insufficient_evidence(monkeypatch, source, claims):
    result = generate(monkeypatch, source, claims, mode="partial")
    assert (result.mode, result.reason) == ("sources", "insufficient")
    assert result.sources == [source] and not result.claims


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


def test_an_uncited_note_is_dropped_and_the_cited_answer_stays(monkeypatch, source):
    cited = {"text": "The deadline is March 19, 2027.", "source_ids": ["dates", "dates"]}
    note = {"text": "Your term is missing.", "source_ids": []}
    result = generate(monkeypatch, source, [cited, note])
    assert [(c.text, c.source_ids) for c in result.claims] == [(cited["text"], ["dates"])]


@pytest.mark.parametrize(
    ("url", "mode"),
    [("https://www.sci.pitt.edu/", "partial"), ("https://www.registrar.pitt.edu/", "conflict")],
)
def test_only_different_pages_can_disagree(source, url, mode):
    other = source.model_copy(update={"id": "other", "url": url})
    draft = Generated(
        mode="conflict",
        claims=[
            Claim(text="The deadline is March 19.", source_ids=["dates"]),
            Claim(text="The cutoff is 5pm.", source_ids=["other"]),
        ],
    )
    assert checked_result(draft, [source, other]).mode == mode


def test_the_model_writes_claims_before_judging_them():
    assert list(Generated.model_json_schema()["properties"]) == ["claims", "mode"]


def test_course_listings_spell_out_requisites_for_the_model():
    listing = next(p for p in get_index().passages if p.id == "cs-0449")
    payload = json.loads(request_body("Q", [listing])["messages"][1]["content"])
    text = payload["passages"][0]["text"]
    assert "Corequisite (take before or in the same term as this course): CS 0447" in text
    assert "CREQ:" in listing.text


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
    [
        reply([], status=429),
        reply([], status=503),
        reply(BAD),
        httpx.Response(200, request=httpx.Request("POST", "https://test.invalid"), json={}),
        httpx.ReadTimeout("slow"),
    ],
    ids=["quota", "outage", "unsupported", "malformed", "timeout"],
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


@pytest.mark.parametrize(
    "question",
    [
        *example_questions(),
        "How do I change my grade to pass/fail?",
        "What GPA do I need to pass out of academic notice?",
        "What grade do I need to pass a class?",
        "What is academic probation in SCI?",
        "Can I use a summer internship I already completed for capstone credit?",
        "Do I need to take CS 1501 before CS 1555?",
        "Can I take CS 0207 and CS 0445 together?",
        "Can I take CS 1501 and CS 1645 together?",
        "I got a D in MATH 0220 and a C in CS 0445. Can I take CS 1501?",
        "Am I allowed to withdraw from CS 1501?",
        "Can I take CS 1501 a fourth time?",
        "Can I take CS 1501 S/NC?",
        "How many credits can I waitlist for?",
        "What are the pre reqs for CS-445?",
    ],
)
def test_answers_come_from_the_model_or_show_only_sources(monkeypatch, question):
    hits = get_index().search(question)
    assert hits
    claim = {"text": "Model response.", "source_ids": [hits[0].id]}
    post = AsyncMock(return_value=reply([claim], mode="partial"))
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    offline = asyncio.run(answer(question, hits))
    assert offline.mode == "sources" and not offline.claims and offline.sources == hits
    post.assert_not_called()

    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    result = asyncio.run(answer(question, hits))
    assert result.mode == "partial" and result.claims == [Claim(**claim)]
    post.assert_awaited_once()
    system, user = post.await_args.kwargs["json"]["messages"]
    assert system["content"] == request_body("Other question", [])["messages"][0]["content"]
    payload = json.loads(user["content"])
    assert set(payload) == {"question", "pittsburgh_date", "passages"}
    assert payload["question"] == question
    assert [p["id"] for p in payload["passages"]] == [p.id for p in within_budget(question, hits)]


def test_examples_never_substitute_a_saved_answer_for_failed_models(monkeypatch):
    result, models = ask(monkeypatch, example_questions()[0], [reply([], status=429)] * 2)
    assert models == list(MODELS)
    assert result.mode == "sources" and result.reason == "limit" and not result.claims


def test_navigation_link_does_not_override_answerable_part(monkeypatch):
    question = "How hard is CS 1501 and what are its prerequisites?"
    claim = {"text": "CS 1501 lists CS 0441 or CS 0406.", "source_ids": ["cs-1501"]}
    result, models = ask(monkeypatch, question, [reply([claim], mode="partial")])
    assert models == [MODELS[0]]
    assert result.mode == "partial" and result.claims == [Claim(**claim)]


def test_a_failed_model_never_hides_the_passages_behind_a_link(monkeypatch):
    question = "How hard is CS 1501 and what are its prerequisites?"
    result, _ = ask(monkeypatch, question, [reply([], status=429)] * 2)
    assert result.mode == "sources" and result.reason == "limit"
    assert result.sources[0].id == "cs-1501"
    assert result.sources[-1].id == "pitt-cs-wiki"


def test_a_date_that_does_not_exist_does_not_block_the_answer(monkeypatch):
    question = "Can I withdraw from CS 1501 on February 30, 2027?"
    key = "calendar-spring-2027-monitored-withdrawal"
    claim = {"text": "The deadline is March 19, 2027.", "source_ids": [key]}
    result, models = ask(monkeypatch, question, [reply([claim])])
    assert models == [MODELS[0]]
    assert result.mode == "answer" and result.claims == [Claim(**claim)]


def test_the_student_wiki_is_labelled_and_never_indexed(monkeypatch):
    for question in ("course prerequisite graph", "What are the easiest CS electives?"):
        result, _ = ask(monkeypatch, question, [reply([])])
        assert result.mode == "no_match" and not result.claims
        source = result.sources[0]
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

    assert not pointer(question)


def test_long_evidence_drops_whole_passages_from_the_end(source):
    passages = [source.model_copy(update={"id": f"p{i}", "text": "x" * 1500}) for i in range(5)]
    kept = within_budget("When?", passages)
    assert kept == passages[: len(kept)]
    assert 0 < len(kept) < 5
    assert len(json.dumps(request_body("When?", kept)).encode()) <= MAX_BYTES


def test_only_the_first_three_points_are_kept(monkeypatch, source):
    claims = [{"text": f"Point {'abcdefg'[i]}.", "source_ids": ["dates"]} for i in range(7)]
    result = generate(monkeypatch, source, claims)
    assert [c.text for c in result.claims] == [c["text"] for c in claims[:3]]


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
        ("i got a B", "A B is enough for the 3.25.", False),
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


def test_the_server_does_not_guess_missing_citations(source):
    other = source.model_copy(update={"id": "other", "text": "You need 120 credits."})
    draft = Generated(
        mode="answer",
        claims=[
            Claim(text="You need 120 credits.", source_ids=["other"]),
            Claim(text="The 120 credits need a C by March 19.", source_ids=["dates"]),
        ],
    )

    with pytest.raises(ValueError, match="Unsupported"):
        checked_result(draft, [source, other])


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


def test_calendar_year_in_title_cannot_substitute_for_the_event_year(source):
    source.title = "Academic Calendar 2026-2027"
    draft = Generated(mode="answer", claims=[Claim(text="March 19, 2026.", source_ids=["dates"])])
    with pytest.raises(ValueError, match="Unsupported"):
        checked_result(draft, [source])


def passage(key):
    return next(p for p in get_index().passages if p.id == key)


def check_claim(source, text, question=""):
    draft = Generated(mode="answer", claims=[Claim(text=text, source_ids=[source.id])])
    return checked_result(draft, [source], question)


@pytest.mark.parametrize(
    "text",
    [
        "A is required.",
        "ECE 0449 is required.",
        "HIST 1501 is required.",
        "Hist 1501 is required.",
        "math 1501 is required.",
        "stat 0449 is required.",
        "CS 1645 requires a b.",
        "CS 1645 needs a C minus.",
        "CS 1645 requires a B.",
        "CS 1645 requires an A.",
        "A or better is needed.",
        "CS 1645 requires twelve credits.",
    ],
)
def test_unsupported_details_in_an_abbreviated_rule(text):
    source = next(p for p in get_index().passages if p.id == "cs-1645")
    with pytest.raises(ValueError):
        check_claim(source, text, "I got a B in CS 1501. Am I eligible?")


def test_abbreviated_courses_and_credits():
    by_id = {p.id: p for p in get_index().passages}
    check_claim(
        by_id["cs-1645"], "CS 1645 requires CS 0447, CS 0449 and CS 1501 with C or transfer."
    )
    check_claim(by_id["cs-1501"], "CS 1501 is three credits.")
    check_claim(by_id["cs-1567"], "CS 1567 requires a 3.25 GPA and lists CS 0445 and CS 0455.")
    with pytest.raises(ValueError):
        check_claim(by_id["cs-1501"], "CS 1501 is 2 credits.")
    check_claim(by_id["registrar-honors"], "3.249 is below 3.25.", "Does 3.249 round up to 3.25?")


@pytest.mark.parametrize(
    "text",
    [
        "March 19 2026",
        "19 March 2026",
        "20th of March",
        "2026-03-19",
        "03/19/26",
        "March 19 at midnight",
        "Monday, March 19, 2027",
        "March 19 at noon",
        "March 19 at 17:30",
        "March 19 by 5:30 p.m.",
        "At 5 a.m.",
        "It costs twelve credits.",
        "Contact help@pitt.edu.",
    ],
)
def test_wrong_date_time_or_quantity(source, text):
    source.title = "Calendar 2026–2027"
    with pytest.raises(ValueError):
        check_claim(source, text)


def test_equivalent_day_first_date(source):
    check_claim(source, "19 March 2027, 17:00")


def test_budget_skips_oversize_without_cutting_other_passages(source):
    big = source.model_copy(update={"id": "long", "text": "🎓" * 2000})
    assert within_budget("When?", [big, source]) == [source]


def test_pittsburgh_date_and_original_question(monkeypatch):
    import datetime

    from pitt.dates import EASTERN

    moment = datetime.datetime(2027, 1, 1, 3, tzinfo=datetime.UTC)
    monkeypatch.setattr("pitt.answer.today", lambda: moment.astimezone(EASTERN).date())
    body = request_body("next semester?", [])
    payload = json.loads(body["messages"][1]["content"])
    assert payload == {
        "question": "next semester?",
        "pittsburgh_date": "2026-12-31",
        "passages": [],
    }


def test_provider_wall_clock_deadline(monkeypatch, source):
    async def hanging(*args, **kwargs):
        await asyncio.sleep(60)

    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    monkeypatch.setattr("pitt.answer.ATTEMPT_SECONDS", 0.01)
    post = AsyncMock(side_effect=hanging)
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    result = asyncio.run(asyncio.wait_for(answer("When?", [source]), timeout=2))
    assert result.reason == "unavailable" and post.await_count == 2


@pytest.mark.parametrize(
    ("failure", "expected"), [(reply(BAD), "invalid"), (reply([], status=429), "limit")]
)
def test_fallback_preserves_actionable_failure(monkeypatch, failure, expected):
    result, _ = ask(monkeypatch, QUESTION, [failure, httpx.ReadTimeout("slow")])
    assert result.reason == expected


def test_known_credit_counts_with_qualifiers():
    by_id = {p.id: p for p in get_index().passages}
    check_claim(
        by_id["registrar-full-time-credit-limits"], "Full-time status starts at twelve credits."
    )
    check_claim(by_id["internship-undergrad-eligibility"], "At least 60 credits are required.")
    check_claim(by_id["cs-1501"], "A grade of C is required.")
    with pytest.raises(ValueError):
        check_claim(by_id["cs-1645"], "hist 1501 is required.")


def test_no_generation_from_distractors_when_closest_passage_cannot_fit(monkeypatch, source):
    monkeypatch.setenv("GROQ_API_KEY", "test-only")
    post = AsyncMock()
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    large = source.model_copy(update={"id": "large", "text": "x" * 7000})
    result = asyncio.run(answer("When?", [large, source]))
    assert result.reason == "limit" and result.sources == [large, source]
    post.assert_not_called()


@pytest.mark.parametrize(
    "text", ["CS 1645 requires 0447, 0449 and 1501.", "CS 1645 requires CS 447, 449 and 1501."]
)
def test_abbreviated_course_numbers_are_preserved(text):
    listing = next(p for p in get_index().passages if p.id == "cs-1645")
    check_claim(listing, text)


@pytest.mark.parametrize(
    ("key", "claim"),
    [
        ("cs-major-mathematics", "You can take MATH 1180 instead of MATH 0280."),
        ("jobs-find", "Students must be registered for at least three credits."),
        ("registrar-cross-registration", "Cross-registration allows one course per term."),
        ("forms-repeat-course", "You may take a class a fourth time only with approval."),
        ("cs-major-degree-requirements", "You need 120 credits and at least a 2.0 GPA."),
        ("internship-undergrad-eligibility", "You need a GPA of 2.00 or above."),
        ("provost-course-repeat-attempts", "You have 3 attempts."),
        ("cs-major-upper-level-electives", "You need six classes, or 18 credits."),
        ("standing-leave", "You can't enroll for up to one year."),
        ("calendar-spring-2027-breaks", "Spring recess is March 7–14, 2027."),
        ("calendar-spring-2027-breaks", "Spring recess runs from March 7 to 14, 2027."),
        ("calendar-spring-2027-monitored-withdrawal", "The deadline is in March."),
        ("cs-1622", "CS 1622 accepts CS 0447."),
        ("cs-1550", "CS 1550 accepts CS 0456 and CS 1750."),
        ("cs-1501", "CS 1501 is one of the courses you need."),
        ("cs-1501", "Yes. A C in CS 0445 is enough."),
        ("jobs-find", "Log in at join.pitt.edu."),
        ("registrar-cross-registration", "You may take one class per term."),
        ("appeals-late-withdrawal", "You may withdraw from 1 class."),
        ("provost-course-repeat-attempts", "You can take a course at most three times."),
        ("forms-withdrawal-counts-as-attempt", "You can repeat a course only two times."),
        ("provost-course-repeat-attempts", "Yes, you can take it a third time."),
        ("forms-repeat-course", "A 4th attempt needs approval from your home school."),
        ("jobs-hours-pay", "Pitt pays student workers at least $10 an hour."),
        ("grading-points", "A B is worth 3 points."),
        ("standing-good", "You need a 2.0 term GPA and a cumulative GPA of 2."),
        ("internship-cs1900-deadlines", "Approval can take up to one month."),
        ("cs-0445", "CS 0445 accepts CS 0401, COE 0401 or CS 0422."),
        ("cs-0447", "CS 0447 accepts CS 0458 as a corequisite."),
        ("registrar-monitored-withdrawal", "You get a W on your transcript."),
        ("registrar-repeat-faq-attempts", "An R grade doesn't count, but a W or an I does."),
        ("grading-s-nc", "You receive S or NC instead of a letter."),
    ],
)
def test_supported_policy_wording(key, claim):
    check_claim(passage(key), claim)


@pytest.mark.parametrize(
    ("key", "claim"),
    [
        ("cs-major-upper-level-electives", "You need eight classes."),
        ("cs-major-upper-level-electives", "You need eight upper-level electives."),
        ("cs-major-upper-level-electives", "You must take them over four semesters."),
        ("cs-major-degree-requirements", "You need one hundred thirty credits."),
        ("provost-course-repeat-attempts", "You have five total attempts."),
        ("cs-1501", "CS 1501 is twenty-three credits."),
        ("cs-1501", "CS 1501 is thirty credits."),
        ("cs-1645", "CS 1645 needs a B-minus."),
        ("cs-1645", "CS 1645 needs a B-plus or better."),
        ("cs-1645", "CS 1645 needs straight A's."),
        ("cs-1645", "You must earn A in CS 1501."),
        # The title of this page says "B.S."
        ("cs-major-capstone", "You need a B to take a capstone."),
        ("calendar-spring-2027-breaks", "Spring recess is March 7–15, 2027."),
        ("calendar-spring-2027-monitored-withdrawal", "The deadline is in April."),
        ("sci-deans-list", "The Fall Dean's List is posted in July."),
        ("cs-1501", "See www.fake-pitt.com for the form."),
        ("cs-1501", "See fake-pitt.com/form."),
        ("cs-1501", "See bit.ly/pitt-cs."),
        ("cs-1501", "CS 1501 is worth one academic credit."),
        ("cs-major-capstone", "You need one additional course."),
        ("provost-course-repeat-attempts", "You get one total attempt."),
        ("provost-course-repeat-attempts", "You can repeat a course three times."),
        ("forms-withdrawal-counts-as-attempt", "You can repeat a course only once."),
        ("forms-repeat-course", "Only a fifth attempt needs approval."),
        # The page gives 25 as a number of hours.
        ("jobs-hours-pay", "Student workers are paid at least $25 an hour."),
        ("forms-monitored-withdrawal", "You will receive an R grade."),
        ("forms-monitored-withdrawal", 'You will get an "I" on your transcript.'),
        ("grading-s-nc", "You can receive S, NC or W."),
        ("cs-1645", "CS 1645 needs a B-Minus."),
        ("cs-1645", "You need grade C-."),
    ],
)
def test_invented_policy_details(key, claim):
    with pytest.raises(ValueError, match="Unsupported"):
        check_claim(passage(key), claim)


WITHDRAWAL = "calendar-spring-2027-monitored-withdrawal"


@pytest.mark.parametrize(
    ("key", "question", "claim", "kept"),
    [
        # The course or term asked about may be named.
        ("cs-1501", "Is MATH 0480 required?", "No, CS 1501 doesn't list MATH 0480.", True),
        (
            "waitlist-join",
            "last day to waitlist, spring 2027?",
            "For Spring 2027, it is the day before add/drop ends.",
            True,
        ),
        ("cs-1501", "Is it worth 4 credits?", "No, CS 1501 is 3 credits, not 4 credits.", True),
        ("cs-1501", "Is it worth 4 credits?", "No, CS 1501 is 3 credits, not 4.", True),
        ("waitlist-join", "is 1501 waitlisted?", "For CS 1501, you can waitlist 8 units.", True),
        (
            "standing-good",
            "My GPA is 1.8 am I on probation",
            "You need a 2.0 GPA. A 1.8 is below it.",
            True,
        ),
        # Any other detail only comes from Pitt, whatever else the claim gets right.
        (
            "cs-major-degree-requirements",
            "Do I need a 1.5 GPA and 120 credits to graduate?",
            "You need 120 credits and a 1.5 GPA.",
            False,
        ),
        (
            "cs-major-upper-level-electives",
            "Can I take four semesters to finish my 18 credits of CS electives?",
            "You must complete the 18 credits in four semesters.",
            False,
        ),
        (
            "cs-1501",
            "Do I need three courses before CS 1501?",
            "CS 1501 requires three courses.",
            False,
        ),
        (
            "jobs-find",
            "Should I log in at fake-pitt.com?",
            "Yes, log in at fake-pitt.com or join.pitt.edu.",
            False,
        ),
        ("cs-1501", "Is CS 1501 worth 4 credits?", "CS 1501 is worth 4 credits.", False),
        ("cs-1501", "Is a 1.5 GPA enough?", "Yes, a 1.5 GPA is enough for CS 1501.", False),
        ("cs-1501", "Do I email a@evil.com?", "Yes, email a@evil.com about CS 1501.", False),
        (WITHDRAWAL, "Is it due by 6 pm?", "The Spring 2027 deadline is March 19 at 6 pm.", False),
        (WITHDRAWAL, "Is it on a Monday?", "The Spring 2027 deadline is a Monday.", False),
        (WITHDRAWAL, "Is that a Monday?", "Yes, March 19, 2027 is a Monday.", False),
    ],
)
def test_a_question_does_not_establish_a_fact(key, question, claim, kept):
    if kept:
        check_claim(passage(key), claim, question)
    else:
        with pytest.raises(ValueError, match="Unsupported"):
            check_claim(passage(key), claim, question)


@pytest.mark.parametrize(
    ("text", "found"),
    [
        ("only 3 may be a repeat", {"number:3"}),
        ("CS 1501 or 120 credits", {"course:cs1501", "credit:120"}),
        ("CS 1501, 2027", {"course:cs1501", "number:2027"}),
        ("the summer 12-week session", {"week:12"}),
        ("C++", set()),
        ("If I grade papers, I am paid", set()),
        ("May 10 - 12 credits", {"date:5/10", "credit:12"}),
        ("3/4 of your electives", {"number:3", "number:4"}),
        ("a GPA of 1.8 am I on probation", {"gpa:1.8"}),
        ("a fall 21-credit load", {"credit:21"}),
        ("Once you withdraw more than once", set()),
        ("In 2027 classes begin", {"number:2027"}),
    ],
)
def test_details_that_look_like_something_else(text, found):
    assert facts(text) == found


@pytest.mark.parametrize(
    "text",
    [
        "1 xy" + "-" * 248 + "zw" + "-" * 246,
        *(
            (part * 500)[:500]
            for part in ("1 a-", "one ", "a hundred ", "repeat 1 ", "CS 0445 or ", "a.", "March 1-")
        ),
    ],
)
def test_a_repetitive_question_is_read_quickly(text):
    """The slow hyphen pattern took about 400 ms. The rest take a few."""
    start = time.perf_counter()
    facts(text)
    get_index().search(text)
    assert time.perf_counter() - start < 0.15
