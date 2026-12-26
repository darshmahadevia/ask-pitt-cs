import re
from collections import Counter
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter
from rank_bm25 import BM25Okapi

from .models import Passage
from .pointers import LIVE

DATA = Path(__file__).resolve().parents[1] / "data"
COURSE = re.compile(r"\b(cs|cmpinf|math|infsci|stat|coe)[ -]?(\d{3,4})\b", re.I)
TOGETHER = re.compile(
    r"\b(?:together|concurrent(?:ly)?|(?:at )?the same (?:time|term|semester))\b", re.I
)
MIN_SCORE = 2.0
RELATIVE_FLOOR = 0.28
STOP = set(
    """
a about after all am an and any are as at be before both by can class classes could course courses
did do does for from get got have help how i if in into is it me my need of on or please right should
so take that the there this to was what when where which who why will with would you your s t m
""".split()
)


def tidy(question: str) -> str:
    """Join the words students split in different ways."""
    question = re.sub(r"\b(pre|co)[ -]req", r"\1req", question, flags=re.I)
    return re.sub(r"\bwait(?:ing)?[ -]list", "waitlist", question, flags=re.I)


def normalize_codes(text: str) -> str:
    return COURSE.sub(lambda m: m[1].lower() + m[2].zfill(4), text)


def terms(text: str, enhanced: bool = True) -> list[str]:
    if enhanced:
        text = normalize_codes(text)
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
        self.corpus = list(map(set, corpus))
        self.bm25 = BM25Okapi(corpus)

    def search(self, question: str) -> list[Passage]:
        if self.enhanced:
            question = tidy(question)
        tokens = list(dict.fromkeys(terms(question, self.enhanced)))
        if not tokens:
            return []
        scores = self.bm25.get_scores(tokens)
        ranked = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
        if not self.enhanced:
            return [self.passages[i] for i in ranked[:5] if scores[i] > 0]

        if LIVE.search(question) or re.search(
            r"\bwhat(?: is|’s|'s) my (?:current )?gpa\b", question, re.I
        ):
            return []
        codes = [token for token in tokens if re.fullmatch(r"[a-z]+\d{4}", token)]
        # Prefer the course whose prerequisites are being checked.
        target = re.search(r"\b([a-z]+\d{4})\s+prereq", normalize_codes(question), re.I)
        if target:
            codes.sort(key=lambda code: code != target[1])
        direct = [i for code in codes for i in self.by_course.get(code, [])]
        words = set(tokens).difference(codes)
        lookup = words & {
            "prerequisite",
            "prerequisites",
            "prereqs",
            "prereq",
            "coreq",
            "coreqs",
            "corequisite",
            "corequisites",
            "credits",
            "credit",
            "cover",
            "covers",
            "eligible",
            "transfer",
        }
        if not codes and len(words) >= 3 and all(len(words & doc) < 2 for doc in self.corpus):
            return []
        # "Do AP credits count for CMPINF 0401?" is about the exam, not the course.
        if words & {"ap", "clep"}:
            lookup = set()
        if codes and (not words or lookup or (len(direct) > 1 and TOGETHER.search(question))):
            return [self.passages[i] for i in direct[:5]]

        # A term match should select the right event, not crowd out the form or policy.
        term = re.search(r"\b(fall|spring|summer)\s+20\d\d\b", question, re.I)
        topics = words - {
            *("cs", "sci", "pitt", "student", "students"),
            *("term", "full", "spring", "fall", "summer"),
        }
        topics = {t for t in topics if not t.isdecimal()}
        candidates = [
            i
            for i in ranked
            if scores[i] >= MIN_SCORE
            and (not codes or i not in self.course_rows)
            and (topics or words) & self.corpus[i]
            and not (
                term
                and self.passages[i].id.startswith("calendar-")
                and term[0].lower() != (self.passages[i].period or "").lower()
            )
        ]
        if not candidates:
            return [self.passages[i] for i in direct[:5]]
        floor = scores[candidates[0]] * RELATIVE_FLOOR
        chosen = [i for i in candidates if scores[i] >= floor]
        # Student Success appointments and tutoring use different booking workflows.
        if self.passages[chosen[0]].id == "success-cs-peer-tutoring":
            chosen = [i for i in chosen if "tutoring" in self.corpus[i]]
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
