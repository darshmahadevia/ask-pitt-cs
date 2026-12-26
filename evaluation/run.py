"""Score frozen retrieval cases locally. Use --live only for an explicit model audit."""

import argparse
import asyncio
import csv
import json
import os
import time
from collections import Counter
from pathlib import Path

from pitt.answer import answer, within_budget
from pitt.search import Index, PlainIndex, load_passages

ROOT = Path(__file__).parent


def cases(split: str):
    with (ROOT / "questions.csv").open() as file:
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
            "complete": {k: set(needed) <= set(hits) for k, hits in ids.items()} if needed else {},
        }


async def audit(results, index):
    if not os.getenv("GROQ_API_KEY"):
        raise SystemExit("Set GROQ_API_KEY to audit live answers.")
    for n, row in enumerate(results):
        if n:
            await asyncio.sleep(15)
        question = row["question"]
        start = time.perf_counter()
        result = await answer(question, index.search(question))
        row["seconds"] = round(time.perf_counter() - start, 3)
        row["response"] = result.model_dump(exclude={"sources"})
        print(n + 1, result.mode, row["seconds"], flush=True)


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
    parser.add_argument("--live", action="store_true", help="Send benchmark questions to Groq")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    passages = load_passages()
    expected = json.loads((ROOT / "required.json").read_text())[args.split]
    unknown = {key for group in expected for key in group} - {p.id for p in passages}
    if unknown:
        raise ValueError(f"Missing evidence in the index: {unknown}")
    indexes = {"plain": PlainIndex(passages), "enhanced": Index(passages)}
    results = list(score(cases(args.split), expected, indexes))
    if args.live:
        asyncio.run(audit(results, indexes["enhanced"]))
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
