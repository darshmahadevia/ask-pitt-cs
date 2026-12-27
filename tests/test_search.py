import asyncio
import json
from datetime import date

import pytest

from evaluation.run import HERE, cases
from pitt.answer import MAX_BYTES, answer, checked_result, request_body, within_budget
from pitt.models import Generated
from pitt.search import get_index, tidy


def ids(question):
    return [p.id for p in get_index().search(question)]


def test_calendar_keeps_the_actionable_form_and_right_term():
    found = ids("When and how do I withdraw from a full-term CS class in Spring 2027?")
    assert {"calendar-spring-2027-monitored-withdrawal", "forms-monitored-withdrawal"} == {
        *found[:2]
    }
    assert not any(key.startswith("calendar-fall") for key in found)


def test_a_named_course_leads_and_short_codes_match():
    assert ids("What is the credit value for cs 1550?")[0] == "cs-1550"
    assert ids("What are the prerequisites for CS-445?")[0] == "cs-0445"
    assert set(ids("I took CS 0445. Do I meet CS 1501 prerequisites?")[:2]) == {
        "cs-0445",
        "cs-1501",
    }
    assert not ids("What are the prerequisites for CS 9999?")


def test_tutoring_is_not_a_student_success_appointment():
    found = ids("Where can I get free help with CS 0445? Do I need an appointment?")
    assert "success-cs-peer-tutoring" in found
    assert "success-appointments" not in found


def test_all_examples_fit():
    for row in cases("tune"):
        question = row["question"]
        passages = get_index().search(question)
        assert passages or row["kind"] == "unsupported"
        body = request_body(question, within_budget(question, passages))
        assert len(json.dumps(body, ensure_ascii=False).encode()) <= MAX_BYTES


COVERAGE = json.loads((HERE / "coverage.json").read_text())


@pytest.mark.parametrize("case", COVERAGE, ids=lambda case: case["question"])
def test_student_questions_reach_the_right_page(monkeypatch, case):
    """Names starting with @ are pages the app points to, outside the searched passages."""
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    from evaluation.coverage import SNAPSHOT

    question = case["question"]
    hits = get_index().search(question, as_of=SNAPSHOT)
    result = asyncio.run(answer(question, hits))
    shown = [source.id for source in result.sources]
    assert {key.removeprefix("@") for key in case["required"]} <= set(shown)
    if not case["required"]:
        # Nothing here answers it, so a model that says so has to be believed.
        silent = checked_result(Generated(claims=[], mode="partial"), hits, question)
        assert (silent.mode, silent.reason) == (
            "sources" if hits else "no_match",
            "insufficient",
        )


@pytest.mark.parametrize(
    ("typed", "meant"),
    [
        ("how mcuh to pass", "how much to pass"),
        ("sprng break", "spring break"),
        ("intership captsone withdrawl", "internship capstone withdrawal"),
        ("pre req for the wait list", "prerequisite for the waitlist"),
        ("changed remote class on string matching", "changed remote class on string matching"),
        ("cs07, cs 8 and 2 more", "cs 0007, cs 0008 and 2 more"),
        ("best dorm for cs grads, seats or parking", "best dorm for cs grads, seats or parking"),
        ("older funding, whole chance", "older funding, whole chance"),
        ("CS\u00a01501 or 1550", "CS 1501 or CS 1550"),
        ("who teaches 1501", "who teaches CS 1501"),
        ("MATH 0220, HIST 1501, 1500 level", "MATH 0220, HIST 1501, 1500 level"),
        ("120 credits in 2027, room 401 or 402", "120 credits in 2027, room 401 or 402"),
        ("a CS 7 class", "a CS 0007 class"),
        (
            "a CS 7-credit load, CS 4 upper-level electives",
            "a CS 7-credit load, CS 4 upper-level electives",
        ),
        ("CS 12-week session, CS 8 or 12 credits", "CS 12-week session, CS 8 or 12 credits"),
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


def test_dismissal_and_reinstatement_lead_their_own_questions():
    assert ids("can i come back after academic dismissal")[0] == "standing-dismissal"
    assert "sci-reinstatement" in ids("how do i come back to pitt after a year off")


@pytest.mark.parametrize(
    ("question", "needed"),
    [
        ("Do I need to take CS 1501 before CS 1555?", {"cs-1501", "cs-1555"}),
        ("Can I take CS 0207 and CS 0445 together?", {"cs-0207", "cs-0445"}),
        ("Can I take CS 0445 and CS 0207 together?", {"cs-0207", "cs-0445"}),
        (
            "What are the prerequisites for CS 1900?",
            {"cs-1900", "internship-undergrad-eligibility"},
        ),
        ("What are the prereqs for CS 1906?", {"cs-1906", "elc-cs1906-coop-capstone"}),
        ("Am I allowed to withdraw from CS 1501?", {"cs-1501", "forms-monitored-withdrawal"}),
        ("How do I transfer credits for CS 0445?", {"registrar-transfer-current-students"}),
        ("Can I take CS 1501 S/NC?", {"grading-s-nc"}),
        ("Can I take CS 1501 a fourth time?", {"appeals-course-repeat-fourth-attempt"}),
        ("I have a 3.0 GPA, can I take CS 1567?", {"cs-1567"}),
        ("How many credits can I waitlist for?", {"waitlist-join"}),
        ("What happens when seats open on the waitlist?", {"waitlist-how-it-works"}),
        ("When can I enroll in Fall 2027 classes?", {"calendar-fall-2027-registration"}),
        (
            "Can I use a summer internship I already completed for capstone credit?",
            {
                "internship-undergrad-eligibility",
                "internship-cs1900-deadlines",
                "cs-major-capstone",
            },
        ),
    ],
)
def test_model_receives_relevant_evidence(question, needed):
    sent = within_budget(question, get_index().search(question))
    assert needed <= {p.id for p in sent}


@pytest.mark.parametrize("term", ["Spring 2027", "Spring  2027", "Spring-2027", "Spring '27"])
def test_resignation_deadline_excludes_other_terms(term):
    found = ids(f"When is the {term} resignation date?")
    assert "resign-how" in found
    assert "resign-deadline-fall-2026" not in found


def test_all_answerable_benchmark_questions_keep_required_evidence_in_the_prompt():
    expected = json.loads((HERE / "required.json").read_text())
    for split in ("tune", "test"):
        for case, required in zip(cases(split), expected[split], strict=True):
            if not required:
                continue
            question = case["question"]
            sent = within_budget(question, get_index().search(question))
            assert set(required) <= {p.id for p in sent}, question


@pytest.mark.parametrize(
    ("question", "needed"),
    [
        ("Can I enroll in CS 1900?", "internship-undergrad-eligibility"),
        ("Can I take CS 1906 if I am a freshman?", "elc-cs1906-coop-capstone"),
        ("What grade do I need for an S in CS 1501?", "grading-s-nc"),
        ("Who can take CS 1900?", "internship-undergrad-eligibility"),
        ("Who can take CS 1906?", "elc-cs1906-coop-capstone"),
        ("Can I use CS 1900 for an elective?", "cs-major-upper-level-electives"),
        ("Can I get credit for an internship I already finished?", "internship-cs1900-deadlines"),
        ("Can I start my internship before it is approved?", "internship-undergrad-eligibility"),
        ("I failed CS 0445 twice. What do I do?", "provost-course-repeat-attempts"),
        (
            "How does the waitlist work when a seat becomes available in CS 1501?",
            "waitlist-how-it-works",
        ),
        ("How do I contact the CS department?", "sci-office-contact"),
        ("What are the requirements for CS 1645?", "cs-1645"),
    ],
)
def test_policy_evidence_in_model_request(question, needed):
    hits = get_index().search(question)
    assert needed in [p.id for p in within_budget(question, hits)]


@pytest.mark.parametrize(
    "term", ["Spring '27", "SP27", "spring ’27", "spring-27", "Spring term 2027"]
)
def test_scope_of_dated_events(term):
    assert "calendar-spring-2027-monitored-withdrawal" in ids(f"When can I withdraw in {term}?")
    found = ids(f"When is the {term} resignation deadline?")
    assert "resign-how" in found
    assert not any("fall-2026" in key for key in found)


@pytest.mark.parametrize(
    "question",
    [
        "When is my withdrawal deadline?",
        "When can I withdraw next semester?",
        "What's the withdrawal deadline Spring 28?",
    ],
)
def test_no_unrelated_deadline(question):
    assert not any(key.startswith(("calendar-", "resign-deadline")) for key in ids(question))


def test_bare_season_does_not_reuse_past_deadline():
    hits = get_index().search("When is spring break?", as_of=date(2028, 1, 1))
    assert not any(p.id.startswith("calendar-") for p in hits)


def test_prerequisite_in_a_policy_does_not_make_it_a_course_listing():
    assert ids("Can I take CS 1501 and CS 1645 together?") == ["cs-1501", "cs-1645"]


@pytest.mark.parametrize(
    "question",
    [
        "Are there any seats left?",
        "What time does CS 1501 start?",
        "Is a seat available on the CS 1501 waitlist?",
        "how long is the wait list",
        "Who teaches CS 1501 this spring?",
        "Is CS 1501 full?",
        "What time is CS 1501?",
        "What time does the Spring 2027 section of CS 1501 meet?",
        "Can you tell me if there are seats left in CS 1501?",
        "How do I check if CS 1550 has open seats?",
        "How can I find out if there are any seats left in CS 1501?",
        "When will seats be available in CS 1501?",
        "Is CS 1501 open right now?",
        "Who is the prof for CS 1501?",
        "Who will be teaching 1501?",
        "Who teaches CS 7?",
        "When does CS\u00a01501 meet?",
    ],
)
def test_live_requests_point_to_the_schedule(question):
    from pitt.pointers import pointer

    assert not ids(question)
    assert [s.id for s in pointer(tidy(question))] == ["schedule"]


@pytest.mark.parametrize(
    ("question", "needed"),
    [
        ("When I finish CS 0445, do I meet the prereqs for CS 1501?", "cs-1501"),
        ("When does spring term 2027 start?", "calendar-spring-2027-classes-begin-add-drop"),
        ("What day in 2027 does spring break start?", "calendar-spring-2027-breaks"),
        (
            "When do I need CS 1900 approved before my internship starts?",
            "internship-cs1900-deadlines",
        ),
        (
            "Can I get a permission number if no seats are left in CS 1501?",
            "registrar-permission-numbers",
        ),
        ("What happens if there are no open spots left in a class?", "waitlist-how-it-works"),
        (
            "When is the deadline to join the wait list for CS 1501 if it is full?",
            "waitlist-join",
        ),
        (
            "What time is CS 1900 approval due for summer internships?",
            "internship-cs1900-deadlines",
        ),
        ("How long can I stay on the waitlist?", "waitlist-how-it-works"),
        ("prereqs for 1501", "cs-1501"),
        ("I took CS 0445 and 0447 and got C's, can I take 1550?", "cs-1550"),
        ("Can I take a CS 3-credit internship?", "internship-cs1900-enrollment"),
        ("Can I transfer older credits?", "advanced-standing-transfer"),
    ],
)
def test_answerable_questions_are_not_taken_for_live_ones(question, needed):
    assert needed in ids(question)


@pytest.mark.parametrize(
    ("question", "as_of", "shown", "hidden"),
    [
        ("When is Thanksgiving break?", "2026-11-01", "Thanksgiving", None),
        ("When is the winter recess?", "2026-12-27", "Winter Recess", "Thanksgiving"),
        ("When does the winter recess end in 2027?", "2026-12-27", "Winter Recess", "Thanksgiving"),
        ("When is the summer 2027 withdrawal deadline?", "2027-07-20", "7/9/2027", None),
        ("When is the summer 12-week withdrawal deadline?", "2026-12-27", "7/9/2027", None),
        ("When can I withdraw in sping 27?", "2027-04-01", "3/19/2027", None),
    ],
)
def test_past_events_leave_a_shared_passage(question, as_of, shown, hidden):
    hits = get_index().search(question, as_of=date.fromisoformat(as_of))
    text = "\n".join(p.text for p in hits)
    assert shown in text
    assert not hidden or hidden not in text


@pytest.mark.parametrize(
    ("question", "as_of"),
    [
        ("When is Thanksgiving break?", "2026-12-27"),
        ("When is Thanksgiving break in 2027?", "2026-12-27"),
        ("When is MLK day?", "2027-02-01"),
        ("When is the summer withdrawal deadline?", "2027-07-20"),
    ],
)
def test_other_events_do_not_stand_in_for_a_past_one(question, as_of):
    assert not [
        p.id
        for p in get_index().search(question, as_of=date.fromisoformat(as_of))
        if p.id.startswith("calendar-")
    ]


def test_an_faq_edition_is_not_a_term():
    question = (
        "Are withdrawal exceptions made for a documented medical reason or administrative error?"
    )
    assert "registrar-withdrawal-faq-late-exceptions" in ids(question)


def test_a_repeated_subject_can_be_left_out():
    found = ids("What are the prerequisites for CS 1501, 1502 and 1555?")
    assert found[:3] == ["cs-1501", "cs-1502", "cs-1555"]


def test_a_course_question_still_reaches_the_policy_it_asks_about():
    assert ids("Can I take CS 1645 after CS 1501?")[:2] == ["cs-1645", "cs-1501"]
    assert "grading-s-nc" in ids("Can I take CS 1501 S/NC?")
    assert {"calendar-spring-2027-monitored-withdrawal", "forms-monitored-withdrawal"} <= set(
        ids("What's the withdrawal deadline for CS 1501 in Spring 2027?")
    )


@pytest.mark.parametrize(
    ("question", "needed"),
    [
        ("which cs class covers databases", "cs-1555"),
        ("im resigning this term, who do i call", "resign-how"),
        ("where do i find tutors for cs 445", "success-cs-peer-tutoring"),
    ],
)
def test_word_endings_do_not_hide_a_page(question, needed):
    assert needed in ids(question)
