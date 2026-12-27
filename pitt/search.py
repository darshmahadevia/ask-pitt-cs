import re
from collections import Counter
from datetime import date
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter
from rank_bm25 import BM25Okapi

from .dates import TERM, expand_terms, in_scope, today
from .models import Passage
from .pointers import SUBJECTS, live_query
from .text import STEM, STOP, UNITS, plain

DATA = Path(__file__).resolve().parents[1] / "data"
COURSE = re.compile(rf"\b({SUBJECTS})[ -]?(\d{{3,4}})\b", re.I)
# "CS 0447, 0449 and 1501". Years and amounts, as in "CS 1501 and 12 credits", aren't courses.
LISTED = re.compile(
    rf"\b((?i:{SUBJECTS})|[A-Z]{{2,8}})([ -]?\d{{3,4}})"
    r"(\s*(?:,|/|&)\s*(?:(?i:and|or)\s+)?|\s+(?i:and|or)\s+)"
    rf"(?!20\d\d)(\d{{3,4}})\b(?![ -]+(?i:{UNITS}|level)\b)"
)
# A number before one of these is an amount, as in "120 credits", "CS 3 or 4 credits" and "CS 12-week".
AMOUNT = (
    r"(?:(?: ?- ?| (?:to|or) )\d+)?[ -]+(?:(?:more|extra|additional|upper)[ -]+)*"
    r"(?:(?:credit|unit|hour|day|week|month|year|semester|term|attempt)s?|times|classes|courses|electives|level)\b"
)
SHORT_CODE = re.compile(rf"\b(cs) ?(\d\d?)\b(?!{AMOUNT})", re.I)
BARE_CODE = re.compile(rf"(?:\b([a-z]+) )?(?<![\w$.,-])(\d{{3,4}})\b(?!{AMOUNT}|[%.,:-]\d)", re.I)
LIMIT = 5
MIN_SCORE = 2.0
# Passages far below the best match distract the model, so they are left out.
RELATIVE_FLOOR = 0.45
PHRASE_BONUS = 4
# A named term already filters the calendar. At full weight it would outrank the topic.
TERM_WEIGHT = 0.75
# Everyday words the passages may not use, so they are never "corrected" into Pitt's words.
COMMON = set(
    """
along anyone back began best better boring cause chance chances chart cheap chose cost death depend dining dorm dorms
during easy enough every expensive food free funding game good graders hard heard here intro just keep know last
late lawyer like live long lunch make many meal more most movie much never next older only open other over
parking people profs ranking really remote same scared seeing grads semester should some someone soon spend spots
still string such sure tell than thank them then they think this time today together tonight tough trips unable
very want week well while whole without work worst write year
""".split()
)


def repeat_subjects(text: str) -> str:
    """Write "CS 0447 and 0449" as "CS 0447 and CS 0449"."""
    while (longer := LISTED.sub(r"\1\2\3\1 \4", text)) != text:
        text = longer
    return text


def tidy(question: str) -> str:
    """One spelling for routing, search and the citation check: join the words students split in
    different ways, fix small typos and write course numbers in full."""
    question = re.sub(
        r"\b(pre|co)[ -]?req(?:uisite)?s?\b", r"\1requisite", plain(question), flags=re.I
    )
    question = re.sub(r"\bwait(?:ing)?[ -]?list", "waitlist", question, flags=re.I)
    question = re.sub(r"\bopen spot", "open seat", question, flags=re.I)
    return name_courses(repeat_subjects(spelled(question)))


def name_courses(question: str) -> str:
    """Write "CS 7" as "CS 0007" and "1501" as "CS 1501" when SCI lists that course."""

    def short(m: re.Match) -> str:
        return f"{m[1]} {m[2]:0>4}" if m[2].zfill(4) in listed_numbers() else m[0]

    def bare(m: re.Match) -> str:
        before = (m[1] or "").lower()
        # In "hist 1501" the word before is a subject this collection doesn't cover.
        other = before and (re.fullmatch(SUBJECTS, before) or STEM(before) not in known_stems())
        if other or m[2].zfill(4) not in listed_numbers():
            return m[0]
        return f"{m[1]} CS {m[2]}" if m[1] else f"CS {m[2]}"

    return BARE_CODE.sub(bare, SHORT_CODE.sub(short, question))


@lru_cache(maxsize=1)
def listed_numbers() -> set[str]:
    return {m[1] for p in load_passages() if (m := re.match(r"CS (\d{4})\b", p.title))}


def one_edit_apart(word: str, other: str) -> bool:
    """Whether one letter was added, dropped, changed or swapped with its neighbor. A different last
    letter is usually another form of the word, as in "grads" and "grade"."""
    if word[:-1] in (other, other[:-1]) or other[:-1] == word:
        return False
    if len(word) > len(other):
        word, other = other, word
    if len(other) - len(word) > 1:
        return False
    i = next((i for i, (a, b) in enumerate(zip(word, other, strict=False)) if a != b), len(word))
    if len(word) < len(other):
        return word[i:] == other[i + 1 :]
    swapped = word[i : i + 2] == other[i : i + 2][::-1] and word[i + 2 :] == other[i + 2 :]
    return swapped or word[i + 1 :] == other[i + 1 :]


@lru_cache(maxsize=1)
def vocabulary() -> Counter:
    words = Counter(
        word
        for p in load_passages()
        for word in re.findall(
            r"[a-z]{4,}", " ".join([p.title, p.section, p.text, *p.keywords]).lower()
        )
    )
    return words + Counter(STOP | COMMON)


@lru_cache(maxsize=1)
def known_stems() -> set[str]:
    return set(map(STEM, vocabulary()))


def spelled(question: str) -> str:
    """Fix a typo when one of Pitt's words is a single slip away. The first letter has to match, and
    a four-letter word only counts when two letters are swapped."""
    known = vocabulary()

    def fix(match: re.Match) -> str:
        word = match[0].lower()
        if STEM(word) in known_stems():
            return match[0]
        near = [
            other
            for other in known
            if other[0] == word[0]
            and (len(word) > 4 or sorted(word) == sorted(other))
            and one_edit_apart(word, other)
        ]
        return max(near, key=known.__getitem__) if near else match[0]

    return re.sub(r"[A-Za-z]{4,}", fix, question)


def normalize_codes(text: str) -> str:
    return COURSE.sub(lambda m: m[1].lower() + m[2].zfill(4), text)


# Words nearly every passage is about, so sharing them says little.
SUBJECT = {"cs", "pitt", "sci", "student"}


def words(text: str) -> list[str]:
    text = re.sub(r"['’](?:s|t|m|re|ve|d|ll)\b", "", normalize_codes(text).lower())
    return re.findall(r"[a-z]+\d{4}|\d+|[a-z]+", text)


def terms(text: str) -> list[str]:
    """Reduce words to their stems, so "withdrawal" matches "withdraw"."""
    return [STEM(word) for word in words(text) if word not in STOP]


def term_words(question: str) -> set[str]:
    return set(terms(" ".join(match[0] for match in TERM.finditer(question))))


class Index:
    def __init__(self, passages: list[Passage]):
        self.passages = passages
        corpus = [
            terms(" ".join([p.title, p.section, p.text, p.period or "", *p.keywords]))
            for p in passages
        ]
        self.corpus = list(map(set, corpus))
        self.bm25 = BM25Okapi(corpus)
        self.phrases = [
            {tuple(pair) for k in p.keywords if len(pair := terms(k)) == 2} for p in passages
        ]
        self.listings = {
            normalize_codes(match[0]).lower(): i
            for i, p in enumerate(passages)
            if (match := COURSE.match(p.title))
        }

    def score(self, question: str) -> list[float]:
        dated = term_words(question)
        sequence = terms(question)
        topic = list(dict.fromkeys(w for w in sequence if w not in dated))
        scores = self.bm25.get_scores(topic) + TERM_WEIGHT * self.bm25.get_scores(list(dated))
        # Prefer an indexed phrase over its words appearing apart.
        pairs = {p for p in zip(sequence, sequence[1:], strict=False) if not dated & set(p)}
        return [
            score + PHRASE_BONUS * bool(phrases & pairs)
            for score, phrases in zip(scores, self.phrases, strict=True)
        ]

    def search(self, question: str, *, as_of: date | None = None) -> list[Passage]:
        """Listings of the courses a question names, then the policies that match it best."""
        question = tidy(question)
        if live_query(question):
            return []
        question = expand_terms(question)
        asked = {word: None for word in terms(question) if word not in SUBJECT}
        topic = asked.keys() - term_words(question) or asked.keys()
        codes = [word for word in asked if re.fullmatch(r"[a-z]+\d{4}", word)]
        named = [self.listings[code] for code in codes if code in self.listings]
        if codes:
            known = any(code in document for code in codes for document in self.corpus)
        else:
            # One shared word in a longer question is a coincidence, not a match.
            known = len(topic) < 4 or any(len(topic & d) > 1 for d in self.corpus)
        if not known:
            return []
        scores = self.score(question)
        as_of = as_of or today()
        skipped = set(self.listings.values()) if codes else set()
        ranked = [
            i
            for i in sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
            if i not in skipped and topic & self.corpus[i] and scores[i] >= MIN_SCORE
        ]
        scoped = {i: in_scope(self.passages[i], question, as_of) for i in ranked}
        ranked = [i for i in ranked if scoped[i]]
        best = max((scores[i] for i in [*named, *ranked]), default=0)
        close = [scoped[i] for i in ranked if scores[i] >= RELATIVE_FLOOR * best]
        return [*(self.passages[i] for i in named), *close][:LIMIT]


def load_passages() -> list[Passage]:
    adapter = TypeAdapter(list[Passage])
    passages = [
        record
        for name in ("policies", "courses")
        for record in adapter.validate_json((DATA / f"{name}.json").read_bytes())
    ]
    if duplicate := [key for key, n in Counter(p.id for p in passages).items() if n > 1]:
        raise ValueError(f"Duplicate source IDs: {duplicate}")
    return passages


@lru_cache(maxsize=1)
def get_index() -> Index:
    return Index(load_passages())
