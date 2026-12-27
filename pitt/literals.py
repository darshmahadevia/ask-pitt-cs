"""Literal citation checks. Matching details do not establish entailment."""

import re
from calendar import day_name, month_name
from contextlib import suppress
from datetime import date

from .dates import TERM, expand_terms
from .search import COURSE, vocabulary

MONTHS = {m.lower(): i for i, month in enumerate(month_name) if i for m in (month, month[:3])}
MONTHS["sept"] = 9
MONTH = "(?:" + "|".join(MONTHS) + r")\.?"
DAY = r"\d{1,2}(?:st|nd|rd|th)?"
DATE = re.compile(
    rf"\b(?:({MONTH})\s+({DAY})|({DAY})\s+(?:of\s+)?({MONTH}))(?:,?\s+((?:19|20)\d\d))?\b",
    re.I,
)
NUMBER_WORDS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split()
UNITS = r"credits?|units?|attempts?|rotations?|courses?|times?|days?|weeks?|hours?|months?|years?"
# Other subjects must also have evidence. Never match HIST 1501 just because 1501 appears.
OTHER_CODE = re.compile(r"\b([A-Z]{2,8}|[a-zA-Z]{2,8}(?=[ -]?[01]\d{3}\b))[ -]?(\d{3,4})\b")
CONTINUATION = re.compile(r"(?:\s*,\s*(?:(?:and|or)\s+)?|\s+(?:and|or)\s+)(\d{3,4})\b", re.I)


def course_facts(text: str) -> tuple[str, set[str]]:
    # SCI sometimes omits repeated subjects ("CS 0447 and 0449 and 1501").
    codes = set()

    def code(m: re.Match) -> str:
        subject = m[1].lower()
        # Only guess whether a word is prose ("requires 0447") for unknown
        # subjects. Known subjects such as "math" also occur in ordinary prose.
        if m.re is OTHER_CODE and (
            subject
            in {
                "gpa",
                "term",
                "fall",
                "spring",
                "summer",
                "in",
                "by",
                "of",
                "for",
                "and",
                "or",
            }
            or (not m[1].isupper() and subject in vocabulary())
        ):
            return m[0]
        codes.add(subject + m[2].zfill(4))
        pos = m.end()
        while more := CONTINUATION.match(m.string, pos):
            codes.add(subject + more[1].zfill(4))
            pos = more.end()
        return " "

    for group in re.finditer(r"\b([A-Z]{2,8}) (?=\(\d{4}\b)([^;\n]+)", text):
        for number in re.findall(r"(?<![A-Z] )\b\d{4}\b", group[2]):
            codes.add(group[1].lower() + number)
    text = COURSE.sub(code, text)
    text = OTHER_CODE.sub(code, text)
    # Keep the bare numbers for a claim abbreviated in the same way.
    numbers = {c[-4:] for c in codes}
    return text, codes | numbers | {n[1:] for n in numbers if n.startswith("0")}


def facts(text: str) -> set[str]:
    text = expand_terms(text.translate(str.maketrans("‑–−", "---")))
    found = {f"{s.lower()} {y}" for s, y in TERM.findall(text)}
    found.update(name for name in day_name if re.search(rf"\b{name}\b", text, re.I))

    def date_match(m: re.Match) -> str:
        month = MONTHS[(m[1] or m[4]).lower().rstrip(".")]
        day = int(re.sub(r"\D", "", m[2] or m[3]))
        found.add(f"date:{month}/{day}")
        if m[5]:
            found.add(f"date:{month}/{day}/{m[5]}")
            # A student may type a day that doesn't exist, such as February 30.
            with suppress(ValueError):
                found.add(day_name[date(int(m[5]), month, day).weekday()])
        return " "

    text = re.sub(r"\b(20\d\d)-(\d{1,2})-(\d{1,2})\b", r"\2/\3/\1", text)
    text = re.sub(
        r"\b(1[0-2]|0?[1-9])/(\d{1,2})(?:/((?:20)?\d{2}))?\b",
        lambda m: f"{month_name[int(m[1])]} {m[2]}" + (f", 20{m[3][-2:]}" if m[3] else ""),
        text,
    )
    text = DATE.sub(date_match, text)
    text = re.sub(r"\bmidnight\b", "12am", text, flags=re.I)
    text = re.sub(r"\bnoon\b", "12pm", text, flags=re.I)

    def clock(m: re.Match) -> str:
        hour = int(m[1])
        if m.lastindex == 3:
            hour = hour % 12 + (12 if m[3].lower() == "p" else 0)
        found.add(f"time:{hour}:{m[2] or '00'}")
        return " "

    text = re.sub(r"\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b\.?", clock, text, flags=re.I)
    text = re.sub(r"\b(\d{1,2}):(\d\d)\b", clock, text)
    text, codes = course_facts(text)
    found.update(codes)
    text = re.sub(
        r"\b([A-DF])\s+(plus|minus)\b",
        lambda m: m[1].upper() + ("+" if m[2].lower() == "plus" else "-"),
        text,
        flags=re.I,
    )
    found.update(re.findall(r"(?<!\w)[A-DF][+-](?!\w)|\b[B-DF]\b(?![+-])", text))
    found.update(
        grade.upper()
        for grade in re.findall(r"\b(?:an?|grade of|grade:)\s+([a-df][+-]?)(?![\w+-])", text, re.I)
    )
    found.update(
        re.findall(
            r"""\b(?:[Aa]n|[Gg]rade(?: of|:)?|GRADE:?|minimum of|requires?|need)\s*['"‘]?(A)\b(?![+-])""",
            text,
        )
    )
    if re.search(
        r"(?m)^A(?:\s*\||$)|\bA (?:or better|or higher|is required|is the minimum)\b", text
    ):
        found.add("A")
    # Policies sometimes give the same quantity twice, as in "three (3) credits".
    text = re.sub(r"\((\d+)\)(?=\s+(?:" + UNITS + r")\b)", r"\1", text, flags=re.I)
    text = re.sub(r"\bcross[ -]registration (?=courses?\b)", "", text, flags=re.I)
    for number, word in enumerate(NUMBER_WORDS):
        text = re.sub(rf"\b{word}(?=[ -]+(?:{UNITS})\b)", str(number), text, flags=re.I)
    text = re.sub(r"\b(\d+)(st|nd|rd|th)\b", r"\1", text)
    for number, unit in re.findall(
        rf"\b(\d+(?:\.\d+)?)(?:\+| or more)?[ -]+({UNITS})\b", text, re.I
    ):
        name = unit.lower().rstrip("s")
        found.add(f"{'credit' if name == 'unit' else name}:{number}")
    found.update("credit:" + n for n in re.findall(r"\bCredits?:\s*(\d+(?:\.\d+)?)", text, re.I))
    found.update(re.findall(r"\b\d+(?:\.\d+)?\b", text))
    found.update(re.findall(r"[\w.+-]+@[\w.-]+\.\w+", text.lower()))
    return found


def kind(fact: str) -> str:
    if re.fullmatch(r"[A-F][+-]?", fact):
        return "grade"
    return "date" if fact.startswith("date:") else "number"
