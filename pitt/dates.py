"""Keep dated records within the scope of the question, even between semesters."""

import re
from datetime import date, datetime
from zoneinfo import ZoneInfo

EASTERN = ZoneInfo("America/New_York")
TERM = re.compile(r"\b(fall|spring|summer)\s+(20\d\d)\b", re.I)
SHORT_TERM = re.compile(
    r"\b(fall|spring|summer|fa|sp|su)(?:[\s-]+(?:term\s+)?)?['’]?(?:20)?(\d{2})\b", re.I
)
SEASONS = {"fa": "Fall", "sp": "Spring", "su": "Summer"}


def today() -> date:
    return datetime.now(EASTERN).date()


def expand_terms(text: str) -> str:
    return SHORT_TERM.sub(lambda m: f"{SEASONS[m[1][:2].lower()]} 20{m[2]}", text)


def matches_period(period: str | None, question: str, text: str, as_of: date) -> bool:
    if not period or not TERM.fullmatch(period):
        return True  # Undated policies and effective dates aren't single-term events.
    if terms := TERM.findall(question):
        return period.lower() in {f"{season} {year}".lower() for season, year in terms}
    season, year = period.lower().split()
    seasons = set(re.findall(r"\b(?:fall|spring|summer)\b", question.lower()))
    if seasons and season not in seasons:
        return False
    years = set(re.findall(r"\b20\d\d\b", question))
    if years:
        return year in years
    # No specific term. Avoid presenting an arbitrary deadline, or a past event
    # as the next one. A named season can still retrieve a dated example.
    if not seasons and not re.search(r"\b(?:winter|thanksgiving|mlk)\b", question, re.I):
        return False
    ends = [
        date(int(y), int(m), int(d)) for m, d, y in re.findall(r"Ends: (\d+)/(\d+)/(\d{4})", text)
    ]
    return bool(ends and max(ends) >= as_of)
