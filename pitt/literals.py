"""Literal citation checks. Matching details do not establish entailment."""

import re
from calendar import day_name, month_name
from contextlib import suppress
from datetime import date

from .dates import TERM, expand_terms
from .search import COURSE, STOP, UNITS, repeat_subjects, vocabulary

MONTHS = {m.lower(): i for i, month in enumerate(month_name) if i for m in (month, month[:3])}
MONTHS["sept"] = 9
# "Only 3 may count" isn't a date, and a sentence starting with "May" doesn't name a month.
MONTH = r"(?!(?<=\d\s)(?-i:may)\b(?!,?\s+20\d\d))(?:" + "|".join(MONTHS) + r")\b\.?"
DAY = r"\d{1,2}(?:st|nd|rd|th)?"
YEAR = r"(?:,?\s+((?:19|20)\d\d))?"
DATE = re.compile(rf"\b(?:({MONTH})\s+({DAY})|({DAY})\s+(?:of\s+)?({MONTH})){YEAR}\b", re.I)
DATE_RANGE = re.compile(
    rf"\b({MONTH}\s+)({DAY})(\s*(?:-|to|through|until)\s*)({DAY}){YEAR}\b(?!:|\s*[ap]\.?m\b|[ -]+{UNITS}\b)",
    re.I,
)
LONE_MONTH = re.compile(rf"\b(?!(?<![a-z,] )May\b|(?-i:may|mar|march)\b)({MONTH})", re.I)

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
VALUES = {word: n for n, word in enumerate(ONES)} | {w: 20 + 10 * n for n, w in enumerate(TENS)}
SMALL = rf"(?:(?:{'|'.join(TENS)})(?:[ -](?:{'|'.join(ONES[1:10])}))?|{'|'.join(ONES)})"
NUMBER_WORDS = re.compile(rf"\b(?:(?:{SMALL}|a) hundred(?:(?: and)? {SMALL})?|{SMALL})\b", re.I)
# "120 passing credits" and "three total attempts" are still counts of credits and attempts.
QUANTITY = re.compile(
    r"\b(\d+(?:\.\d+)?)(?:\+| or (?:more|fewer))?"
    rf"(?:[ -]+(?!(?:{'|'.join(STOP)}|per|each|every)\b)[a-z][a-z-]*){{0,2}}?[ -]+({UNITS})\b",
    re.I,
)
SAME_UNIT = {"unit": "credit", "classe": "course", "clas": "course", "elective": "course"}
SAME_UNIT["semester"] = "term"

EMAIL = re.compile(r"[\w.+-]+@[\w.-]+\.\w+")
LINK = re.compile(
    r"\b\w+://\S+|\bwww\.\S+|\b(?:[\w-]+\.)+(?:com|edu|gov|io|net|org|tech|wiki)\b(?:/\S*)?", re.I
)
# Other subjects must also have evidence. Never match HIST 1501 just because 1501 appears.
OTHER_CODE = re.compile(r"\b([A-Z]{2,8}|[a-zA-Z]{2,8}(?=[ -]?[01]\d{3}\b))[ -]?(\d{3,4})\b")
NOT_SUBJECTS = set("gpa term fall spring summer in by of for and or".split())


def number(digits: str) -> str:
    """0447 is 447 and 2.00 is 2.0. A GPA of 2.0 stays apart from a count of 2."""
    return re.sub(r"(\.\d+?)0+$", r"\1", digits.lstrip("0") or "0")


def in_digits(match: re.Match) -> str:
    words = re.split(r"[ -]", match[0].lower())
    # "One" is often a pronoun or an article, so it only counts right before a unit.
    if words == ["one"] and not re.match(rf"[ -]+{UNITS}\b", match.string[match.end() :], re.I):
        return match[0]
    total = 0
    for word in words:
        total = (total or 1) * 100 if word == "hundred" else total + VALUES.get(word, 0)
    return str(total)


def facts(text: str) -> set[str]:
    """The checkable details of a text, each written as kind:value."""
    found = set()

    def take(kind: str, value):
        def replace(match: re.Match) -> str:
            found.add(f"{kind}:{value(match)}")
            return " "

        return replace

    text = expand_terms(text.translate(str.maketrans("‑–−", "---")))
    text = EMAIL.sub(take("email", lambda m: m[0].lower()), text)
    text = LINK.sub(take("link", lambda m: m[0].lower().rstrip(".,;:!?)")), text)
    text = TERM.sub(take("term", lambda m: f"{m[1]} {m[2]}".lower()), text)
    text = re.sub(
        rf"\b({'|'.join(day_name)})s?\b", take("weekday", lambda m: m[1].title()), text, flags=re.I
    )

    def date_match(m: re.Match) -> str:
        month = MONTHS[(m[1] or m[4]).lower().rstrip(".")]
        day = int(re.sub(r"\D", "", m[2] or m[3]))
        found.add(f"date:{month}/{day}")
        if m[5]:
            found.add(f"date:{month}/{day}/{m[5]}")
        return " "

    text = re.sub(r"\b(20\d\d)-(\d{1,2})-(\d{1,2})\b", r"\2/\3/\1", text)
    text = re.sub(
        r"\b(1[0-2]|0?[1-9])/(\d{1,2})(?:/((?:20)?\d{2}))?\b",
        lambda m: f"{month_name[int(m[1])]} {m[2]}" + (f", 20{m[3][-2:]}" if m[3] else ""),
        text,
    )
    text = DATE_RANGE.sub(
        lambda m: "{0}{1}{4}{2}{0}{3}{4}".format(*m.groups()[:4], f", {m[5]}" if m[5] else ""), text
    )
    text = DATE.sub(date_match, text)
    text = LONE_MONTH.sub(take("date", lambda m: MONTHS[m[1].lower().rstrip(".")]), text)

    def clock(m: re.Match) -> str:
        hour = int(m[1])
        if m.lastindex == 3:
            hour = hour % 12 + (12 if m[3].lower() == "p" else 0)
        return f"{hour}:{m[2] or '00'}"

    text = re.sub(r"\bmidnight\b", "12am", text, flags=re.I)
    text = re.sub(r"\bnoon\b", "12pm", text, flags=re.I)
    text = re.sub(
        r"\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b\.?", take("time", clock), text, flags=re.I
    )
    text = re.sub(r"\b(\d{1,2}):(\d\d)\b", take("time", clock), text)

    def code(m: re.Match) -> str:
        subject = m[1].lower()
        # Only guess whether a word is prose ("requires 0447") for unknown
        # subjects. Known subjects such as "math" also occur in ordinary prose.
        if m.re is OTHER_CODE and (
            subject in NOT_SUBJECTS or (not m[1].isupper() and subject in vocabulary())
        ):
            return m[0]
        found.add(f"course:{subject}{m[2].zfill(4)}")
        return " "

    # SCI shortens its rules: "(0406 and 0456)", "CS or COE 0447", "CS 0447 and 0449".
    text = re.sub(r"\((?=\d{4} (?:and|or)\b)", "(CS ", text)
    text = re.sub(r"\b([A-Z]{2,8})(?= or [A-Z]{2,8} (\d{4})\b)", r"\1 \2", text)
    text = OTHER_CODE.sub(code, COURSE.sub(code, repeat_subjects(text)))

    text = re.sub(
        r"\b([A-DF]|[b-df])[ -](plus|minus)\b",
        lambda m: m[1].upper() + ("+" if m[2] == "plus" else "-"),
        text,
    )
    grades = re.findall(r"(?<!\w)[A-DF][+-](?![\w+])|\b[B-DF]\b(?![+-]|\.[A-Z])", text)
    grades += re.findall(r"\b(?:an?|grade of|grade:)\s+([a-df][+-]?)(?![\w+-]|\.\w)", text, re.I)
    # A capital A inside a sentence is a grade. At the start it may be an article.
    grades += re.findall(r"""(?:(?<=[a-z:] )|(?<=GRADE )|(?<=['"‘]))A\b(?![+-])""", text)
    grades += re.findall(
        r"(?m)^A(?=\s*\||$)|\bA(?= (?:or better|or higher|is required|is the minimum)\b|['’]s\b)",
        text,
    )
    found.update(f"grade:{grade.upper()}" for grade in grades)

    # Policies sometimes give the same quantity twice, as in "three (3) credits".
    text = re.sub(r"\((\d+)\)", r"\1", NUMBER_WORDS.sub(in_digits, text))
    text = re.sub(r"\b(\d+)(st|nd|rd|th)\b", r"\1", text)
    for amount, unit in QUANTITY.findall(text):
        name = unit.lower().rstrip("s")
        found.add(f"{SAME_UNIT.get(name, name)}:{number(amount)}")
    found.update(
        f"credit:{number(n)}" for n in re.findall(r"\bCredits?:\s*(\d+(?:\.\d+)?)", text, re.I)
    )
    found.update(f"number:{number(n)}" for n in re.findall(r"\b\d+(?:\.\d+)?\b", text))
    return found


def implied(known: set[str]) -> set[str]:
    """What cited details also settle: a date's weekday, month and year, or a course's number."""
    found = set()
    for fact in known:
        kind, value = fact.split(":", 1)
        if kind == "date" and "/" in value:
            month, day, *year = map(int, value.split("/"))
            found.add(f"date:{month}")
            if year:
                found.add(f"number:{year[0]}")
                # A page may still name a day that doesn't exist.
                with suppress(ValueError):
                    found.add(f"weekday:{day_name[date(year[0], month, day).weekday()]}")
        elif kind == "term":
            found.add(f"number:{value[-4:]}")
        elif kind == "course":
            found.add(f"number:{number(value[-4:])}")
    return found


# Naming the course or term a student asked about claims nothing about it.
CONTEXT = {"course", "term"}


def unsupported(claim: str, evidence: list[str], question: str) -> set[str]:
    """Details of a claim that neither the cited text nor the question accounts for."""
    # A page's "one calendar year" is still one year.
    counted = [
        re.sub(rf"\bone(?! of)(?=(?: [a-z-]+){{1,2}} {UNITS}\b)", "1", text, flags=re.I)
        for text in evidence
    ]
    known = set().union(*map(facts, counted))
    known |= implied(known)
    stated, asked = facts(claim), facts(question)
    # A student's own detail may be repeated beside the rule's, as in "3.249 is below 3.25".
    # Alone, it would only agree with the student.
    repeatable = CONTEXT | {fact.split(":")[0] for fact in stated & known}
    return {f for f in stated - known if f not in asked or f.split(":")[0] not in repeatable}
