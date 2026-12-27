"""Questions the reviewed passages can't settle, and the page to open instead.

Every function here expects a question that has been through search.tidy.
"""

import re

from .models import Source

MAP = r"(?:graph|flow ?chart|diagram|map|tree)"
SUBJECT = r"(?:class(?:es)?|courses?|electives?|cs|[a-z]{2,6}[ -]?\d{3,4})"
# Known subjects only. "In 2027" also has the shape of a course code.
SUBJECTS = "cs|cmpinf|math|infsci|stat|coe|ece|cist|biosc|engr"
CODE = rf"(?:{SUBJECTS})[ -]?\d{{3,4}}"

# Keep waitlist policies searchable even when they mention seats or credit limits.
LIVE = re.compile(
    rf"\b(?:seats?|enrollment counts?)\b.*\b(?:{CODE}|right now|today|available|left|remaining)\b"
    rf"|\b(?:{CODE}|available|open)\b.*\b(?:seats?|enrollment counts?)\b"
    rf"|\bhow (?:long|full|many (?:students|people))\b.*\bwaitlist"
    rf"|\bwaitlist (?:for|in) {CODE}\b.*\b(?:like|today|right now|full|long)\b"
    # "When does CS 1501 meet", but not "when I finish CS 0445, do I meet the rule".
    r"|\b(?:what (?:time|days?|room)|when|where)(?:['’]s| is| are| does| do| will)\b"
    rf".*\b{CODE}(?: \w+)? (?:meet(?:s|ing)?(?! (?:the|a|all|its|my|pre\w*|req\w*)\b)|starts?)\b"
    # "What time is CS 1501 this spring", but not "what time is CS 1900 approval due".
    rf"|\bwhat (?:time|room) (?:is|are) (?:my )?{CODE}(?=\W*$| (?:this|next|in|on|today|fall|spring|summer)\b)"
    rf"|\bis {CODE} (?:already |still )?(?:full|closed|open)\b(?! to\b)"
    rf"|\bwho(?:['’]s| is| will| will be)? (?:teach\w*|(?:the )?(?:prof|professor|instructor) (?:for|of|in)) {CODE}\b",
    re.I,
)
# "Do you know if seats are left" asks about today.
INDIRECT = re.compile(
    r"\b(know|tell me|see|check|find out|sure|wonder(?:ing)?) (?:if|when)\b", re.I
)
# "If no seats are left" describes a situation. "When are seats available" doesn't.
SUPPOSED = re.compile(
    r"\b(?:if|when(?!['’]s| (?:is|are|do|does|will|can)\b))\b.*\b(?:seats?|full|closed)\b", re.I
)
# Rules about waitlists, even when they mention a course, seats or credit limits.
WAITLIST_RULE = re.compile(
    r"\b(?:process|works?|credits?|units?|limits?|automatically|deadline|join|stay)\b", re.I
)
PREREQ_MAP = re.compile(
    rf"\bpre[ -]?req\w*.{{0,40}}\b{MAP}\b"
    rf"|\b(?:courses?|class|curriculum|major|cs) {MAP}\b"
    rf"|\b{MAP} of\b.{{0,30}}\b(?:pre[ -]?req\w*|courses|classes)\b",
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
    section="Prerequisite graph and difficulty rankings",
    url="https://pittcs.wiki/guides/academics/scheduling",
    checked="2026-12-25",
    period=None,
    text=(
        "These rankings are incredibly subjective and difficulty varies more by professor rather "
        "than course. … Visualize the relationships between courses. Solid lines represent "
        "prerequisites (must take before), and dashed yellow lines represent corequisites (must "
        "take together or before)."
    ),
    links=[],
)

WIKI_TEACHING = Source(
    id="pitt-cs-wiki-ta",
    title=WIKI.title,
    section="How to be a Teaching Assistant",
    url="https://pittcs.wiki/guides/academics/uta",
    checked="2026-12-25",
    period=None,
    text="Before you can even help any student out, you have to apply for the job!",
    links=[],
)


def live_query(question: str) -> bool:
    question = INDIRECT.sub(r"\1", question)
    rule = "waitlist" in question.lower() and WAITLIST_RULE.search(question)
    return not rule and not SUPPOSED.search(question) and bool(LIVE.search(question))


def pointer(question: str) -> list[Source]:
    """Navigation only. These links never supply claims or model evidence."""
    if live_query(question):
        return [SCHEDULE]
    if PREREQ_MAP.search(question):
        return [WIKI, LISTINGS]
    if TEACHING.search(question):
        return [WIKI_TEACHING]
    if DIFFICULTY.search(question):
        return [WIKI]
    return []
