import re
from collections import Counter
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter
from rank_bm25 import BM25Okapi

from .models import Passage

DATA = Path(__file__).resolve().parents[1] / "data"
COURSE = re.compile(r"\b(cs|cmpinf|math|inf[s]?ci|stat|coe)[ -]?(\d{3,4})\b", re.I)
STOP = set(
    """
a about after all am an and any are as at be before both by can class classes could course courses
did do does for from get got have help how i if in into is it me my need of on or please right should
so take that the there this to was what when where which who why will with would you your s t m
""".split()
)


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
        self.corpus = list(map(set, corpus))
        self.bm25 = BM25Okapi(corpus)

    def search(self, question: str) -> list[Passage]:
        tokens = list(dict.fromkeys(terms(question, self.enhanced)))
        if not tokens:
            return []
        scores = self.bm25.get_scores(tokens)
        ranked = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
        if not self.enhanced:
            return [self.passages[i] for i in ranked[:5] if scores[i] > 0]

        # A course mentioned as a prerequisite in another listing isn't evidence about it.
        codes = [token for token in tokens if re.fullmatch(r"[a-z]+\d{4}", token)]
        direct = [i for code in codes for i in self.by_course.get(code, [])]
        words = set(tokens).difference(codes)
        if direct and (
            not words
            or words
            & {"prerequisite", "prerequisites", "prereqs", "prereq", "credits", "cover", "covers"}
        ):
            return [self.passages[i] for i in direct[:5]]

        # A request for live information can match a real course, but never its availability.
        if re.search(r"\b(seats?|waitlist|open spots?|enrollment counts?)\b", question, re.I):
            return []
        candidates = []
        for i in ranked:
            if scores[i] <= 0:
                break
            if codes and i in direct:
                continue
            if codes and i in self.course_rows:
                continue
            if words & self.corpus[i] and scores[i] >= 2.0:
                candidates.append(i)
        if direct and not candidates:
            return [self.passages[i] for i in direct[:5]]
        if not candidates:
            return []
        best = scores[candidates[0]]
        chosen = [i for i in candidates if scores[i] >= best * 0.28][:5]
        if direct and words & {"grade", "required", "eligible", "qualify", "c", "transfer"}:
            chosen = direct + chosen
        return [self.passages[i] for i in chosen[:5]]

    @property
    def course_rows(self) -> set[int]:
        return {i for rows in self.by_course.values() for i in rows}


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
