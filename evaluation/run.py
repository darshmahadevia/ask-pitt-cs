"""Score frozen retrieval cases locally, without a model."""

import argparse
import csv
import json
import re
from collections import Counter
from pathlib import Path

from rank_bm25 import BM25Okapi

from pitt.answer import within_budget
from pitt.models import Passage
from pitt.search import LIMIT, Index, load_passages
from pitt.text import STOP

HERE = Path(__file__).parent


class PlainIndex:
    """Unmodified BM25."""

    def __init__(self, passages: list[Passage]):
        self.passages = passages
        self.bm25 = BM25Okapi(
            [self.split(f"{p.title} {p.section} {p.text} {p.period or ''}") for p in passages]
        )

    @staticmethod
    def split(text: str) -> list[str]:
        return [w for w in re.findall(r"[a-z]+\d{4}|\d+|[a-z]+", text.lower()) if w not in STOP]

    def search(self, question: str) -> list[Passage]:
        scores = self.bm25.get_scores(list(dict.fromkeys(self.split(question))))
        ranked = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
        return [self.passages[i] for i in ranked[:LIMIT] if scores[i] > 0]


def cases(split: str):
    with (HERE / "questions.csv").open() as file:
        return [row for row in csv.DictReader(file) if row["split"] == split]


def score(rows, expected, indexes):
    for row, needed in zip(rows, expected, strict=True):
        question = row["question"]
        hits = {label: index.search(question) for label, index in indexes.items()}
        hits["budgeted"] = within_budget(question, hits["enhanced"])
        ids = {label: [p.id for p in group] for label, group in hits.items()}
        yield {
            **row,
            "required": needed,
            "retrieved": ids,
            "complete": {label: set(needed) <= set(found) for label, found in ids.items()}
            if needed
            else {},
        }


def require_complete(results):
    missing = [
        row["question"]
        for row in results
        if row["kind"] == "answer" and (not row["required"] or not row["complete"]["budgeted"])
    ]
    if missing:
        raise SystemExit(f"Missing required evidence: {missing}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--split", choices=["tune", "test"], default="test")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    passages = load_passages()
    expected = json.loads((HERE / "required.json").read_text())[args.split]
    unknown = {key for group in expected for key in group} - {p.id for p in passages}
    if unknown:
        raise ValueError(f"Missing evidence in the index: {unknown}")
    indexes = {"plain": PlainIndex(passages), "enhanced": Index(passages)}
    results = list(score(cases(args.split), expected, indexes))
    for row in results:
        marks = " ".join(f"{k}={'hit' if v else 'miss'}" for k, v in row["complete"].items())
        print(row["question"], marks, row["retrieved"]["enhanced"])
    answerable = [r for r in results if r["kind"] == "answer"]
    print("Complete top-five retrieval on", len(answerable), "answerable cases")
    for label in (*indexes, "budgeted"):
        print(label, sum(row["complete"][label] for row in answerable))
    print("Case mix", dict(Counter(r["kind"] for r in results)))
    if args.output:
        args.output.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n")
    require_complete(results)


if __name__ == "__main__":
    main()
