"""Questions the reviewed passages can't settle, and the page to open instead."""

import re

from .models import Claim, Link, Result, Source

MAP = r"(?:graph|flow ?chart|diagram|map|tree)"
SUBJECT = r"(?:class(?:es)?|courses?|electives?|cs|[a-z]{2,6}[ -]?\d{3,4})"
# "Spring 2027" has the shape of a course code.
CODE = r"(?!fall|spring|summer)[a-z]{2,6}[ -]?\d{3,4}"

# Class times are only on the live schedule too. Seats change by the minute. How a waitlist works doesn't, so only its length or one course's
# list is live.
LIVE = re.compile(
    r"\b(?:seats?|open spots?|enrollment counts?)\b"
    r"|\bhow (?:long|many|full)\b.*\bwaitlist"
    rf"|^(?!.*\bhow (?:do|does|can|to)\b)(?=.*\bwaitlist\b).*\b(?:right now|today|{CODE})\b"
    rf"|\b(?:what (?:time|days?)|when|where)\b.*\b{CODE}\b.*\bmeet(?:s|ing)?\b",
    re.I,
)
PREREQ_MAP = re.compile(
    rf"\bprereq\w*.{{0,40}}\b{MAP}\b"
    rf"|\b(?:courses?|class|curriculum|major|cs) {MAP}\b"
    rf"|\b{MAP} of\b.{{0,30}}\b(?:prereq\w*|courses|classes)\b",
    re.I,
)
DIFFICULTY = re.compile(
    r"\bhow (?:hard|difficult|tough|easy|challenging) (?:is|are|was|will)\b"
    rf"(?! it to (?!pass|take|get an? [ab]\b)).*\b{SUBJECT}\b"
    rf"|\b(?:hardest|easy|easiest|difficulty)(?: \w+){{0,2}} {SUBJECT}\b"
    rf"|\bhard {SUBJECT}\b"
    rf"|\b{SUBJECT} (?:hard|difficult|tough|easy|difficulty)\b",
    re.I,
)
TEACHING = re.compile(
    r"\b(?:become|becoming|be|apply|application|hired|jobs?|position)\b.*"
    r"\b(?:u?tas?|teaching assistants?|graders?|peer tutors?)\b",
    re.I,
)

SCHEDULE = Source(
    id="schedule",
    title="School of Computing and Information",
    section="Current sections",
    url="https://courses.sci.pitt.edu/",
    checked="2026-12-25",
    period=None,
    text="SCI class schedule",
    links=[],
)
LISTINGS = Source(
    id="sci-course-listings",
    title="School of Computing and Information",
    section="Course descriptions",
    url="https://courses.sci.pitt.edu/courses",
    checked="2026-12-25",
    period=None,
    text="Course Descriptions",
    links=[],
)
# Written by students, so it is linked and described but never used to state a Pitt rule.
WIKI = Source(
    id="pitt-cs-wiki",
    title="Pitt CS Wiki, run by students and not an official Pitt page",
    section="Scheduling guide",
    url="https://pittcs.wiki/guides/academics/scheduling",
    checked="2026-12-25",
    period=None,
    text=(
        "These rankings are incredibly subjective and difficulty varies more by professor rather "
        "than course. … Visualize the relationships between courses. Solid lines represent "
        "prerequisites (must take before), and dashed yellow lines represent corequisites (must "
        "take together or before)."
    ),
    links=[
        Link(
            label="Prerequisite graph and difficulty ranking",
            url="https://pittcs.wiki/guides/academics/scheduling",
        )
    ],
)

WIKI_TEACHING = Source(
    id="pitt-cs-wiki-ta",
    title=WIKI.title,
    section="How to be a Teaching Assistant",
    url="https://pittcs.wiki/guides/academics/uta",
    checked="2026-12-25",
    period=None,
    text="Before you can even help any student out, you have to apply for the job!",
    links=[
        Link(label="Student guide to being a TA", url="https://pittcs.wiki/guides/academics/uta")
    ],
)


def pointer(question: str) -> Result | None:
    if LIVE.search(question):
        return Result(mode="no_match", reason="insufficient", sources=[SCHEDULE])
    if PREREQ_MAP.search(question):
        return Result(
            mode="answer",
            claims=[
                Claim(
                    text="The student-run Pitt CS Wiki has a course prerequisite graph. Solid "
                    "lines are prerequisites and dashed yellow lines are corequisites.",
                    source_ids=[WIKI.id],
                ),
                Claim(
                    text="It isn’t an official Pitt page, so check each rule in SCI’s course "
                    "descriptions before you enroll.",
                    source_ids=[LISTINGS.id],
                ),
            ],
            sources=[WIKI, LISTINGS],
        )
    if TEACHING.search(question):
        return Result(
            mode="partial",
            claims=[
                Claim(
                    text="The Pitt pages searched here don’t explain how to become a CS teaching "
                    "assistant. The student-run Pitt CS Wiki has a guide that covers who to "
                    "contact, how to apply, and the pay and time commitment.",
                    source_ids=[WIKI_TEACHING.id],
                )
            ],
            sources=[WIKI_TEACHING],
        )
    if DIFFICULTY.search(question):
        return Result(
            mode="partial",
            claims=[
                Claim(
                    text="The Pitt pages searched here don’t rate how hard a course is. The "
                    "student-run Pitt CS Wiki says which core courses are demanding and ranks CS "
                    "electives by difficulty.",
                    source_ids=[WIKI.id],
                ),
                Claim(
                    text="It calls that ranking incredibly subjective and says difficulty varies "
                    "more by professor than by course.",
                    source_ids=[WIKI.id],
                ),
            ],
            sources=[WIKI],
        )
    return None
