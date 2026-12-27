"""Keep dated records within the scope of the question, even between semesters."""

import re
from datetime import date, datetime
from zoneinfo import ZoneInfo

from .models import Passage
from .text import STEM, STOP

EASTERN = ZoneInfo("America/New_York")
TERM = re.compile(r"\b(fall|spring|summer)\s+(20\d\d)\b", re.I)
# A two-digit year starts with 2 or 3, so "summer 12-week" and "spring 18 credits" aren't years.
# Neither is an amount, as in "a fall 21-credit load".
SHORT_TERM = re.compile(
    r"\b(fall|spring|summer|fa|sp|su)(?:[\s-]+(?:term\s+)?)?['’]?(?:20(\d\d)|([23]\d))\b"
    r"(?![ -]+(?:credit|unit|hour|day|week|month)s?\b)",
    re.I,
)
SEASONS = {"fa": "Fall", "sp": "Spring", "su": "Summer"}
# Students and the calendar name the same events differently.
EVENT_WORDS = {"recess": "break", "start": "begin", "mlk": "martin luther king"}
HOLIDAY = re.compile(r"\b(?:thanksgiving|mlk|martin luther king|winter (?:break|recess))\b", re.I)


def today() -> date:
    return datetime.now(EASTERN).date()


def expand_terms(text: str) -> str:
    return SHORT_TERM.sub(lambda m: f"{SEASONS[m[1][:2].lower()]} 20{m[2] or m[3]}", text)


def event_words(text: str) -> set[str]:
    found = re.findall(r"[a-z]+", text.lower())
    return {STEM(w) for word in found for w in EVENT_WORDS.get(word, word).split()} - STOP


def closeness(asked: set[str], rows: list[str]) -> int:
    """The most words of the question that the name of any one event shares."""
    return max((len(asked & event_words(row.split("|")[0])) for row in rows), default=0)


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
    holiday = event_words(" ".join(HOLIDAY.findall(question)))
    if holiday and not any(holiday <= event_words(row) for row in passage.text.splitlines()):
        return None
    years = set(re.findall(r"\b20\d\d\b", question))
    if year in years:
        return passage
    # No specific term. Avoid presenting an arbitrary deadline, or a past event
    # as the next one. A named season can still retrieve a dated example.
    if not (seasons or years or holiday):
        return None
    # One passage can hold events months apart, such as Thanksgiving and winter recess.
    rows, dropped = [], []
    for row in passage.text.splitlines():
        if end := re.search(r"Ends: (\d+)/(\d+)/(\d{4})", row):
            month, day, end_year = map(int, end.groups())
            fits = str(end_year) in years if years else date(end_year, month, day) >= as_of
            (rows if fits else dropped).append(row)
    # When the closest event is gone, the rest would answer a question nobody asked.
    asked = event_words(question)
    if not rows or closeness(asked, dropped) > closeness(asked, rows):
        return None
    return passage.model_copy(update={"text": "\n".join(rows)})
