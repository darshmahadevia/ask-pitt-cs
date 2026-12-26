import re
from collections import Counter
from datetime import date
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter
from rank_bm25 import BM25Okapi

from .dates import expand_terms, matches_period, today
from .models import Passage
from .pointers import live_query

DATA = Path(__file__).resolve().parents[1] / "data"
COURSE = re.compile(r"\b(cs|cmpinf|math|infsci|stat|coe|ece|cist|biosc|engr)[ -]?(\d{3,4})\b", re.I)
MIN_SCORE = 2.0
RELATIVE_FLOOR = 0.28
# Everyday words the passages may not use, so they are never "corrected" into Pitt's words.
COMMON = set(
    """
anyone back best better cheap cost dining dorm dorms during easy enough every food free game good
hard here just keep know last late like live long lunch make many meal more most much never next
only open other over parking people really same seeing grads semester should some someone soon still such sure
tell than them then they think this time today together tonight very want week well while without
work worst write year
""".split()
)
STOP = set(
    """
a about after all am an and any are as at be before both by can class classes could course courses
did do does for from get got have help how i if in into is it me my need of on or please right should
so take that the there this to was what when where which who why will with would you your s t m
""".split()
)


def tidy(question: str) -> str:
    """Join the words students split in different ways and fix small typos."""
    question = re.sub(r"\b(pre|co)[ -]req", r"\1req", question, flags=re.I)
    question = re.sub(r"\bwait(?:ing)?[ -]list", "waitlist", question, flags=re.I)
    return spelled(question)


# What a phrase means to Pitt, when none of its words say so alone.
MEANS = [
    (
        r"\b(?:drop|withdraw|quit|leave)\w*\b.{0,20}\b(?:all|every|everything)\b"
        r"(?! (?:my )?credits)",
        "resign resignation",
    ),
    (r"\b(?:an s|s grade|grade of s|snc)\b", "satisfactory nc"),
    (r"\bget out of\b.*\badd.drop\b", "extended drop monitored withdrawal"),
    (
        r"\b(?:can|will|am|do) i\b.{0,20}\bgraduat(?:e|ing)\b.{0,12}\b(?:next|this|on time|early)\b",
        "advisement report progress",
    ),
]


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


def spelled(question: str) -> str:
    """Fix a typo when one of Pitt's words is a single slip away. The first letter has to match, and
    a four-letter word only counts when two letters are swapped."""
    known = vocabulary()

    def fix(match: re.Match) -> str:
        word = match[0].lower()
        if word in known:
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


def target_course(question: str) -> str | None:
    """The course a question wants to get into, when it names more than one."""
    text = normalize_codes(question).lower()
    code = r"((?:cs|cmpinf|math|infsci|stat|coe|ece|cist|biosc|engr)\d{4})"
    found = (
        re.search(rf"\b{code}\s+(?:prereq|coreq|require|need)", text)
        or re.search(rf"\b(?:before|for|into|enroll in)\s+{code}\b", text)
        or re.search(rf"\b(?:take|taking)\s+{code}\b", text)
        or re.search(rf"\b{code}\b", text)
    )
    return found[1] if found else None


def terms(text: str, enhanced: bool = True) -> list[str]:
    if enhanced:
        text = normalize_codes(text)
        text = re.sub(r"\benroll(?:ment)?\b", "enroll", text, flags=re.I)
    words = re.findall(r"[a-z]+\d{4}|\d+|[a-z]+", text.lower())
    return [word for word in words if word not in STOP]


class Index:
    def __init__(self, passages: list[Passage], *, enhanced: bool = True):
        self.passages = passages
        self.enhanced = enhanced
        corpus = []
        self.by_course: dict[str, list[int]] = {}
        for i, passage in enumerate(passages):
            fields = [passage.title, passage.section, passage.text, passage.period or ""]
            if enhanced:
                fields.extend(passage.keywords)
            corpus.append(terms(" ".join(fields), enhanced))
            match = COURSE.match(passage.title)
            if match:
                self.by_course.setdefault(normalize_codes(match[0]), []).append(i)
        self.course_rows = {i for rows in self.by_course.values() for i in rows}
        self.keywords = [set(terms(" ".join(p.keywords))) for p in passages]
        self.phrases = [
            {tuple(words) for k in p.keywords if len(words := terms(k)) == 2} for p in passages
        ]
        self.corpus = list(map(set, corpus))
        self.bm25 = BM25Okapi(corpus)

    def search(self, question: str, *, as_of: date | None = None) -> list[Passage]:
        target = None
        if self.enhanced:
            question = tidy(expand_terms(question))
            question = re.sub(
                r"\b(pre|co)req(?:uisite)?s?\b", r"\1requisites", question, flags=re.I
            )
            target = target_course(question)
            meant = [extra for phrase, extra in MEANS if re.search(phrase, question, re.I)]
            if COURSE.search(question) and re.search(
                r"\b(?:can i (?:enroll|apply|take)|who can take|gpa|eligib\w*|needed|requirements?)\b",
                question,
                re.I,
            ):
                meant.append("prerequisites")
            question = " ".join([question, *meant])
        tokens = list(dict.fromkeys(terms(question, self.enhanced)))
        if not tokens:
            return []
        scores = self.bm25.get_scores(tokens)
        if self.enhanced:
            # Prefer an indexed phrase over incidental occurrences of individual words.
            sequence = terms(question)
            pairs = set(zip(sequence, sequence[1:], strict=False))
            for i, phrases in enumerate(self.phrases):
                if phrases & pairs:
                    scores[i] += 4
        ranked = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
        if not self.enhanced:
            return [self.passages[i] for i in ranked[:5] if scores[i] > 0]

        if live_query(question) or re.search(
            r"\bwhat(?: is|’s|'s) my (?:current )?gpa\b", question, re.I
        ):
            return []
        codes = [token for token in tokens if re.fullmatch(r"[a-z]+\d{4}", token)]
        if target:
            codes.sort(key=lambda code: code != target)
        direct = [i for code in codes for i in self.by_course.get(code, [])]
        words = set(tokens).difference(codes)
        if (
            not codes
            and len(words) >= 3
            and all(len(words & doc) < 2 for doc in self.corpus)
            and not (words & {"pass", "waitlist"})
        ):
            return []
        if direct and not words:
            return [self.passages[i] for i in direct[:5]]

        # Keep general policies alongside dated events, but exclude other terms.
        as_of = as_of or today()
        resignation = bool(words & {"resign", "resignation"})
        event_words = words - {
            "whens",
            "whats",
            "does",
            "end",
            "ends",
            "begin",
            "begins",
            "due",
            "day",
            "deadline",
            "last",
            "date",
            "term",
            "semester",
            "full",
            "spring",
            "fall",
            "summer",
            "cs",
            "sci",
            "pitt",
            "form",
            "time",
            "my",
            "next",
        }
        event_words = {w for w in event_words if not w.isdecimal()}

        def fits(i: int) -> bool:
            p = self.passages[i]
            if not matches_period(p.period, question, p.text, as_of):
                return False
            if p.id.startswith("calendar-"):
                if resignation and not words & {"compare", "difference"}:
                    return False
                if event_words and not event_words & self.corpus[i]:
                    return False
            if (
                p.id.startswith("resign-")
                and words & {"withdraw", "withdrawal"}
                and not resignation
            ):
                return False
            return True

        topics = words - {
            *("cs", "sci", "pitt", "student", "students"),
            *("term", "full", "spring", "fall", "summer"),
        }
        topics = {t for t in topics if not t.isdecimal()}
        # A generic field like "credits" only matters on pages naming the course.
        fields = {
            "a",
            "b",
            "c",
            "d",
            "f",
            "credit",
            "credits",
            "value",
            "cover",
            "covers",
            "many",
            "eligible",
            "meet",
            "gpa",
            "eligibility",
            "prerequisites",
            "corequisites",
        }
        named = set(codes)
        if codes:
            # Policies may be the only pages mentioning a course outside the CS listings.
            relevant = (topics - fields) | (named - self.by_course.keys())
        else:
            relevant = topics or words
        if words & {"withdraw", "withdrawal"}:
            relevant -= {"semester", "next", "last", "day", "deadline", "date", "time"}
        if resignation:
            relevant -= {"deadline", "date", "last", "day", "withdraw", "withdrawal"}
        candidates = [
            i
            for i in ranked
            if scores[i] >= MIN_SCORE
            and (not codes or i not in self.course_rows)
            and (
                relevant & self.corpus[i] or (named & self.keywords[i] and topics & self.corpus[i])
            )
            and fits(i)
        ]
        if not candidates:
            return [self.passages[i] for i in direct[:5]]
        floor = scores[candidates[0]] * RELATIVE_FLOOR
        chosen = [i for i in candidates if scores[i] >= floor]
        # Student Success appointments and tutoring use different booking workflows.
        if self.passages[chosen[0]].id == "success-cs-peer-tutoring":
            chosen = [i for i in chosen if "tutoring" in self.corpus[i]]
        elif self.passages[chosen[0]].id == "standing-dismissal":
            # SCI's reinstatement page covers leaving and suspension. Dismissal is final.
            chosen = [i for i in chosen if self.passages[i].id != "sci-reinstatement"]
        if direct:
            # A specific policy match should open before an incidental course
            # description. Keep the listings beside it for cross-checking.
            policy = relevant & self.keywords[chosen[0]]
            if policy and len(direct) == 1 and not policy & self.corpus[direct[0]]:
                chosen = [chosen[0], *direct, *chosen[1:]]
            else:
                chosen = [*direct, *chosen]
        return [self.passages[i] for i in chosen[:5]]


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
