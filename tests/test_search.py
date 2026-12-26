import asyncio
import json

import pytest

from evaluation.run import ROOT, cases
from pitt.answer import answer, request_body
from pitt.search import get_index, tidy


def ids(question):
    return [p.id for p in get_index().search(question)]


def test_calendar_keeps_the_actionable_form_and_right_term():
    found = ids("When and how do I withdraw from a full-term CS class in Spring 2027?")
    assert found[:2] == ["calendar-spring-2027-monitored-withdrawal", "forms-monitored-withdrawal"]
    assert not any(key.startswith("calendar-fall") for key in found)


def test_direct_lookup_prefers_target_and_recognizes_short_codes():
    assert ids("What is the credit value for cs 1550?") == ["cs-1550"]
    assert ids("What are the prerequisites for CS-445?") == ["cs-0445"]
    assert ids("I took CS 0445. Do I meet CS 1501 prerequisites?")[0] == "cs-1501"
    assert not ids("What are the prerequisites for CS 9999?")


def test_tutoring_is_not_a_student_success_appointment():
    found = ids("Where can I get free help with CS 0445? Do I need an appointment?")
    assert "success-cs-peer-tutoring" in found
    assert "success-appointments" not in found


def test_all_examples_fit_and_skip_unrelated_requests():
    for row in cases("tune"):
        question = row["question"]
        passages = get_index().search(question)
        if row["kind"] == "unsupported":
            assert not passages
        else:
            assert passages
            assert (
                len(json.dumps(request_body(question, passages), ensure_ascii=False).encode())
                <= 6000
            )


COVERAGE = json.loads((ROOT / "coverage.json").read_text())


@pytest.mark.parametrize("case", COVERAGE, ids=lambda case: case["question"])
def test_student_questions_reach_the_right_page(monkeypatch, case):
    """Names starting with @ are pages the app points to, outside the searched passages."""
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    question = case["question"]
    result = asyncio.run(answer(question, get_index().search(question)))
    shown = [source.id for source in result.sources]
    assert {key.removeprefix("@") for key in case["required"]} <= set(shown)
    if not case["required"]:
        assert result.mode == "no_match"


@pytest.mark.parametrize(
    ("typed", "meant"),
    [
        ("how mcuh to pass", "how much to pass"),
        ("sprng break", "spring break"),
        ("intership captsone withdrawl", "internship capstone withdrawal"),
        ("pre req for the wait list", "prereq for the waitlist"),
        ("best dorm for cs grads, seats or parking", "best dorm for cs grads, seats or parking"),
    ],
)
def test_small_typos_become_words_pitt_uses(typed, meant):
    assert tidy(typed) == meant


@pytest.mark.parametrize(
    ("question", "needed"),
    [
        ("what do u learn in cs 1530", "cs-1530"),
        ("does cs 0590 count for the ethics gen ed", "cs-0590"),
        ("can i take math 1180 instead of math 0280", "cs-major-mathematics"),
        ("last day to join a waitlist for spring 2027", "waitlist-join"),
        ("how do i drop ALL my classes after the add/drop deadline", "resign-how"),
        ("can i graduate next semester", "registrar-advisement-report"),
    ],
)
def test_questions_the_graded_run_missed_reach_their_page(question, needed):
    assert needed in ids(question)


def test_fall_transfer_deadlines_leave_out_first_year_dates():
    text = next(p.text for p in get_index().passages if p.id == "sci-transfer-deadlines")
    assert "June 15" in text
    assert "Rolling" not in text


def test_reinstatement_is_not_offered_after_dismissal():
    found = ids("can i come back after academic dismissal")
    assert found[0] == "standing-dismissal"
    assert "sci-reinstatement" not in found
    assert "sci-reinstatement" in ids("how do i come back to pitt after a year off")
