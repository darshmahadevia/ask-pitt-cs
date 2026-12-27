"""Literal citation checks. Matching details do not establish entailment."""

import re
from calendar import day_name, month_name
from contextlib import suppress
from datetime import date

from .dates import TERM, expand_terms
from .search import COURSE, repeat_subjects, vocabulary
from .text import STOP, UNITS, plain

MONTHS = {m.lower(): i for i, month in enumerate(month_name) if i for m in (month, month[:3])}
MONTHS["sept"] = 9
# "Only 3 may count" isn't a date, and a sentence starting with "May" doesn't name a month.
MONTH = r"(?!(?<=\d\s)(?-i:may)\b(?!,?\s+20\d\d))(?:" + "|".join(MONTHS) + r")\b\.?"
DAY = r"\d{1,2}(?:st|nd|rd|th)?"
YEAR = r"(?:,?\s+((?:19|20)\d\d))?"
DATE = re.compile(rf"\b(?:({MONTH})\s+({DAY})|({DAY})\s+(?:of\s+)?({MONTH})){YEAR}\b", re.I)
DATE_RANGE = re.compile(
    rf"\b({MONTH}\s+)({DAY})(\s*(?:-|to|through|until)\s*)({DAY})\b{YEAR}\b(?!:|\s*[ap]\.?m\b|[ -]+{UNITS}\b)",
    re.I,
)
LONE_MONTH = re.compile(rf"\b(?!(?<![a-z,] )May\b|(?-i:may|mar|march)\b)({MONTH})", re.I)
# "3/19" is a date, but "3/4 of your electives" isn't.
SLASH_DATE = re.compile(
    rf"\b(1[0-2]|0?[1-9])/(\d{{1,2}})(?:/((?:20)?\d{{2}}))?\b(?! (?:of|{UNITS})\b)"
)
WEEKDAY = re.compile(rf"\b({'|'.join(day_name)})s?\b", re.I)
CLOCK_12 = re.compile(r"(?<![\d.])(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b\.?", re.I)
CLOCK_24 = re.compile(r"\b(\d{1,2}):(\d\d)\b")

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
VALUES = {word: n for n, word in enumerate(ONES)} | {w: 20 + 10 * n for n, w in enumerate(TENS)}
SMALL = rf"(?:(?:{'|'.join(TENS)})(?:[ -](?:{'|'.join(ONES[1:10])}))?|{'|'.join(ONES)})"
NUMBER_WORDS = re.compile(rf"\b(?:(?:{SMALL}|a) hundred(?:(?: and)? {SMALL})?|{SMALL})\b", re.I)
# "One" is often a pronoun, so it only counts before a unit, as in "one more course".
ONE_UNIT = re.compile(
    rf"(?: or (?:more|fewer))?(?:[ -]+(?:academic|additional|calendar|cross|extra|full|more|registration|single|total))*[ -]+{UNITS}\b",
    re.I,
)
# Each kind of number stands only for itself: 25 hours isn't $25, and three credits aren't three courses.
MONEY = re.compile(r"\$ ?(\d[\d,]*(?:\.\d+)?)|\b(\d+(?:\.\d+)?)(?= dollars\b)", re.I)
PERCENT = re.compile(r"\b(\d+(?:\.\d+)?)(?:%| percent\b)", re.I)
# Pitt writes GPAs and grade points as decimals. Models also write "a GPA of 3" and "3 points".
GPA = re.compile(
    r"\b(\d+\.\d+)\b(?![ -](?:credit|unit|hour)s?\b)"
    r"|\b(\d)(?=(?: or (?:above|better|higher))?(?: (?:cumulative|minimum|overall|semester|term))? GPA\b"
    r"| (?:grade |quality )?points?\b)"
    r"|(?<=\bGPA )(?:(?:of|is|at|least|above|below|over|under) )*(\d)\b(?!\.\d)",
    re.I,
)
# "120 passing credits" and "three total attempts" are still counts of credits and attempts.
QUANTITY = re.compile(
    r"\b(?!20\d\d\b)(\d+(?:\.\d+)?)(?:\+| or (?:more|fewer))?"
    rf"(?:[ -]+(?!(?:{'|'.join(STOP)}|per|each|every)\b)[a-z]+){{0,3}}?"
    rf"[ -]+(?<!full.)(?<!part.)({UNITS})\b",
    re.I,
)
SAME_UNIT = {
    "unit": "credit",
    "course": "class",
    "elective": "class",
    "term": "semester",
    # Taking a course three times is three attempts, but only two repeats.
    "time": "attempt",
}
REPEATS = re.compile(r"\b((?:repeat|retak)[^.;|\d]{0,60})\b(\d+) (?:[a-z]+ )?times?\b", re.I)
ORDINALS = "third fourth fifth sixth seventh eighth ninth tenth".split()
NTH = re.compile(rf"\b(?:({'|'.join(ORDINALS)})|([3-9])(?:rd|th))(?= (?:attempts?|times?)\b)", re.I)

EMAIL = re.compile(r"[\w.+-]+@[\w.-]+\.\w+")
LINK = re.compile(
    r"\b\w+://\S+|\bwww\.\S+|\b(?:[\w-]+\.)+(?:(?:com|edu|gov|io|net|org|tech|wiki)\b(?:/\S*)?|[a-z]{2,}/\S*)",
    re.I,
)
# Other subjects must also have evidence. Never match HIST 1501 just because 1501 appears.
OTHER_CODE = re.compile(r"\b([A-Z]{2,8}|[a-zA-Z]{2,8}(?=[ -]?[01]\d{3}\b))[ -]?(\d{3,4})\b")
# Whether help costs anything or needs booking decides what a student does, so Pitt has to say so.
# "Feel free", "free electives" and "sugar-free" aren't prices.
NO_COST = re.compile(
    r"(?<!feel )(?<!-)\bfree\b(?![ -]+(?:electives?|to|time)\b)|\b(?:no|without) (?:cost|charge)\b",
    re.I,
)
# An enrollment appointment is assigned by Pitt, and waiting for it isn't a booking.
MUST_BOOK = re.compile(
    r"\b(?:must|needs?|has to|have to|requires?|required to)\b[^.;:]{0,40}(?<!enrollment )\bappointments?\b"
    r"|(?<!enrollment )\bappointments? (?:is|are) (?:mandatory|necessary|needed|required)\b"
    r"|\bby appointment only\b",
    re.I,
)
# "The page doesn't say whether it is free" states a gap, not a price.
GAP = re.compile(
    r"\bwhether\b|(?:\bnot|n['’]t) (?:confirm|establish|list|mention|say|specify|state)\b", re.I
)
NOT_SUBJECTS = set("gpa term fall spring summer in by of for and or".split())


def number(digits: str) -> str:
    """0447 is 447, and 2.00 is 2."""
    whole, _, part = digits.replace(",", "").partition(".")
    return ".".join(filter(None, [whole.lstrip("0") or "0", part.rstrip("0")]))


def in_digits(match: re.Match) -> str:
    words = re.split(r"[ -]", match[0].lower())
    if words == ["one"] and not ONE_UNIT.match(match.string, match.end()):
        return match[0]
    total = 0
    for word in words:
        total = (total or 1) * 100 if word == "hundred" else total + VALUES.get(word, 0)
    return str(total)


def month_number(name: str) -> int:
    return MONTHS[name.lower().rstrip(".")]


def spell_out_dates(text: str) -> str:
    """Write "2027-03-19" and "3/19/27" as "March 19, 2027", and "March 7-14" as two dates."""

    def slashed(m: re.Match) -> str:
        year = f", 20{m[3][-2:]}" if m[3] else ""
        return f"{month_name[int(m[1])]} {m[2]}{year}"

    def both_ends(m: re.Match) -> str:
        month, first, to, last, year = m.groups()
        year = f", {year}" if year else ""
        return f"{month}{first}{year}{to}{month}{last}{year}"

    text = re.sub(r"\b(20\d\d)-(\d{1,2})-(\d{1,2})\b", r"\2/\3/\1", text)
    return DATE_RANGE.sub(both_ends, SLASH_DATE.sub(slashed, text))


def spell_out_courses(text: str) -> str:
    """SCI shortens its rules: "(0406 and 0456)", "CS or COE 0447", "CS 0447 and 0449"."""
    text = re.sub(r"\((?=\d{4} (?:and|or)\b)", "(CS ", text)
    text = re.sub(r"\b([A-Z]{2,8})(?= or [A-Z]{2,8} (\d{4})\b)", r"\1 \2", text)
    # In "CS 0445 or COE 0445 or 0458", the last number may belong to either subject.
    text = re.sub(
        r"\b([A-Z]{2,8}) (\d{4}) or ([A-Z]{2,8}) \2 or (\d{4})\b",
        r"\1 \2 or \3 \2 or \1 \4 or \3 \4",
        text,
    )
    return repeat_subjects(text)


def spell_out_counts(text: str) -> str:
    # "Once you withdraw" and "more than once" aren't limits.
    text = re.sub(r"(?<!than )(?<!at )\bonce(?=[.,;)]|$| per\b)", "1 time", text, flags=re.I)
    text = re.sub(r"\btwice\b(?! as\b)", "2 times", text, flags=re.I)
    # Policies sometimes give the same quantity twice, as in "three (3) credits".
    return re.sub(r"\((\d+)\)", r"\1", NUMBER_WORDS.sub(in_digits, text))


def letter_grades(text: str) -> list[str]:
    found = re.findall(r"(?<!\w)[A-DF][+-](?![\w+])|\b[B-DF]\b(?![+-]|\.[A-Z])", text)
    found += re.findall(r"\b(?:an?|grade of|grade:)\s+([a-df][+-]?)(?![\w+-]|\.\w)", text, re.I)
    found += re.findall(r"\bgrade\s+([b-df][+-]?)(?![\w+-]|\.\w)", text, re.I)
    # W, R, N, G, S and NC are grades too. "I" is only one after an article, in quotes or before "grade".
    found += re.findall(r"(?<![\w.&])(?:NC|[GNRSW])(?![\w&]|-\d|\.\w|/A)", text)
    if re.search(r"""(?:\b[Aa]n |\bgrade of )I\b(?!['’])|["“]I["”]|\(I grade|\bI-Grade""", text):
        found.append("I")
    # A capital A inside a sentence is a grade. At the start it may be an article.
    found += re.findall(r"""(?:(?<=[a-z:] )|(?<=GRADE )|(?<=['"‘]))A\b(?![+-])""", text)
    found += re.findall(
        r"(?m)^A(?=\s*\||$)|\bA(?= (?:or better|or higher|in|is required|is the minimum)\b|['’]s\b)",
        text,
    )
    return found


def facts(text: str) -> set[str]:
    """The checkable details of a text, each written as kind:value. Each step takes out what it
    recognizes, so "March 19" can't count as the number 19 later on."""
    found = set()

    def take(kind: str, value):
        def replace(match: re.Match) -> str:
            found.add(f"{kind}:{value(match)}")
            return " "

        return replace

    def take_date(m: re.Match) -> str:
        day = int(re.sub(r"\D", "", m[2] or m[3]))
        date_found = f"date:{month_number(m[1] or m[4])}/{day}"
        found.add(date_found)
        if m[5]:
            found.add(f"{date_found}/{m[5]}")
        return " "

    def take_course(m: re.Match) -> str:
        subject = m[1].lower()
        # Only guess whether a word is prose ("requires 0447") for unknown
        # subjects. Known subjects such as "math" also occur in ordinary prose.
        if m.re is OTHER_CODE and (
            subject in NOT_SUBJECTS or (not m[1].isupper() and subject in vocabulary())
        ):
            return m[0]
        found.add(f"course:{subject}{m[2].zfill(4)}")
        return " "

    def take_repeats(m: re.Match) -> str:
        found.add(f"repeat:{number(m[2])}")
        return m[1]

    def take_quantity(m: re.Match) -> str:
        unit = re.sub(r"(?<=class)es$|(?<!s)s$", "", m[2].lower())
        found.add(f"{SAME_UNIT.get(unit, unit)}:{number(m[1])}")
        return " "

    def hour_24(m: re.Match) -> int:
        return int(m[1]) % 12 + (12 if m[3].lower() == "p" else 0)

    def nth(m: re.Match) -> str:
        return m[2] or str(ORDINALS.index(m[1].lower()) + 3)

    text = expand_terms(plain(text).translate(str.maketrans("–−", "--")))
    for sentence in re.split(r"(?<=[.;!?])\s", text):
        if not GAP.search(sentence):
            found.update(["cost:free"] if NO_COST.search(sentence) else [])
            found.update(["booking:required"] if MUST_BOOK.search(sentence) else [])
    text = EMAIL.sub(take("email", lambda m: m[0].lower()), text)
    text = LINK.sub(take("link", lambda m: m[0].lower().rstrip(".,;:!?)")), text)

    text = TERM.sub(take("term", lambda m: f"{m[1]} {m[2]}".lower()), text)
    text = WEEKDAY.sub(take("weekday", lambda m: m[1].title()), text)
    text = DATE.sub(take_date, spell_out_dates(text))
    text = LONE_MONTH.sub(take("date", lambda m: month_number(m[1])), text)
    text = re.sub(r"\bmidnight\b", "12am", text, flags=re.I)
    text = re.sub(r"\bnoon\b", "12pm", text, flags=re.I)
    text = CLOCK_12.sub(take("time", lambda m: f"{hour_24(m)}:{m[2] or '00'}"), text)
    text = CLOCK_24.sub(take("time", lambda m: f"{int(m[1])}:{m[2]}"), text)

    text = MONEY.sub(take("money", lambda m: number(m[1] or m[2])), text)
    text = PERCENT.sub(take("percent", lambda m: number(m[1])), text)
    text = OTHER_CODE.sub(take_course, COURSE.sub(take_course, spell_out_courses(text)))

    text = re.sub(
        r"\b([A-DF]|[b-df]|(?<=an )a)[ -]((?i:plus|minus))\b",
        lambda m: m[1].upper() + ("+" if m[2].lower() == "plus" else "-"),
        text,
    )
    found.update(f"grade:{grade.upper()}" for grade in letter_grades(text))

    text = spell_out_counts(text)
    text = GPA.sub(take("gpa", lambda m: number(m[1] or m[2] or m[3])), text)
    text = NTH.sub(take("nth", nth), text)
    text = QUANTITY.sub(take_quantity, REPEATS.sub(take_repeats, text))
    text = re.sub(r"\bCredits?: ?(\d+)\b", take("credit", lambda m: number(m[1])), text, flags=re.I)
    # Whatever is left has no unit, as in "up to 18".
    found.update(f"number:{number(n)}" for n in re.findall(r"\b\d+", text))
    return found


def implied(known: set[str]) -> set[str]:
    """What details also settle: a date's weekday, month and year, or the number in "18 credits"."""
    found = set()
    for fact in known:
        kind, value = fact.split(":", 1)
        if kind == "date":
            month, *rest = map(int, value.split("/"))
            found.add(f"date:{month}")
            if len(rest) == 2:
                found.add(f"number:{rest[1]}")
                # A question may name a day that doesn't exist, such as February 30.
                with suppress(ValueError):
                    found.add(f"weekday:{day_name[date(rest[1], month, rest[0]).weekday()]}")
        elif kind in {"term", "course"}:
            found.add(f"number:{number(value[-4:])}")
        elif kind not in {"gpa", "nth"} and value.isdigit():
            found.add(f"number:{value}")
        if kind == "attempt":
            found.add(f"nth:{value}")
    return found


# Naming the course or term a student asked about claims nothing about it.
CONTEXT = {"course", "term"}
# An address or link from a question is never safe to pass on.
NEVER_REPEATED = {"email", "link"}


def unsupported(claim: str, evidence: list[str], question: str) -> set[str]:
    """Details of a claim that neither the cited text nor the question accounts for."""
    # A page's "up to a month" is one month.
    counted = (
        re.sub(r"\ban?(?= (?:hour|day|week|month|year|term|semester)\b)", "1", text, flags=re.I)
        for text in evidence
    )
    known = set().union(*map(facts, counted))
    known |= implied(known)
    stated, asked = facts(claim), facts(question)
    # A student's own detail may be repeated beside the rule's detail of the same kind, as in
    # "3.249 is below 3.25". Alone, it would only agree with the student.
    repeatable = CONTEXT | {fact.split(":")[0] for fact in stated & known} - NEVER_REPEATED
    own = {fact for fact in asked | implied(asked) if fact.split(":")[0] in repeatable}
    return stated - known - own - implied(own)
