"""Keep dated records within the scope of the question, even between semesters."""

import re
from datetime import date, datetime
from zoneinfo import ZoneInfo

from .models import Passage

EASTERN = ZoneInfo("America/New_York")
TERM = re.compile(r"\b(fall|spring|summer)\s+(20\d\d)\b", re.I)
# A two-digit year starts with 2 or 3, so "summer 12-week" and "spring 18 credits" aren't years.
SHORT_TERM = re.compile(
    r"\b(fall|spring|summer|fa|sp|su)(?:[\s-]+(?:term\s+)?)?['’]?(?:20(\d\d)|([23]\d))\b", re.I
)
SEASONS = {"fa": "Fall", "sp": "Spring", "su": "Summer"}


def today() -> date:
    return datetime.now(EASTERN).date()


def expand_terms(text: str) -> str:
    return SHORT_TERM.sub(lambda m: f"{SEASONS[m[1][:2].lower()]} 20{m[2] or m[3]}", text)


def in_scope(passage: Passage, question: str, as_of: date) -> Passage | None:
    """The passage, or the calendar rows of it, that fit the time a question asks about."""
    if not passage.period or not TERM.fullmatch(passage.period):
        return passage  # Undated policies and effective dates aren't single-term events.
    if terms := TERM.findall(question):
        named = {f"{season} {year}".lower() for season, year in terms}
        return passage if passage.period.lower() in named else None
    season, year = passage.period.lower().split()
    seasons = set(re.findall(r"\b(?:fall|spring|summer)\b", question.lower()))
    if seasons and season not in seasons:
        return None
    years = set(re.findall(r"\b20\d\d\b", question))
    if year in years:
        return passage
    # No specific term. Avoid presenting an arbitrary deadline, or a past event
    # as the next one. A named season can still retrieve a dated example.
    if not (seasons or years or re.search(r"\b(?:winter|thanksgiving|mlk)\b", question, re.I)):
        return None
    # One passage can hold events months apart, such as Thanksgiving and winter recess.
    rows = []
    for row in passage.text.splitlines():
        if end := re.search(r"Ends: (\d+)/(\d+)/(\d{4})", row):
            month, day, ends = map(int, end.groups())
            if str(ends) in years if years else date(ends, month, day) >= as_of:
                rows.append(row)
    return passage.model_copy(update={"text": "\n".join(rows)}) if rows else None
