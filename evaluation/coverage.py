"""Recompute retrieval, returned sources and their union from the archived runs."""

import json
from datetime import date
from pathlib import Path

from pitt.answer import within_budget
from pitt.search import get_index

ROOT = Path(__file__).parent
SNAPSHOT = date(2026, 12, 26)


def questions(name):
    rows = json.loads((ROOT / f"{name}.json").read_text())
    # Navigation targets (e.g. @pitt-cs-wiki) aren't searchable Pitt passages.
    return [
        q
        for q in rows
        if q["kind"] == "answer"
        and q["sources"]
        and not any(key.startswith("@") for key in q["sources"])
    ]


def historical(cases, results):
    by_id = {r["id"]: r for r in results}
    if len(by_id) != len(results):
        raise ValueError("Duplicate evaluation ID")
    found = cited = combined = 0
    for case in cases:
        row = by_id[case["id"]]
        if row["question"] != case["question"]:
            raise ValueError(f"Question changed: {case['id']}")
        needed = set(case["sources"])
        hits, sources = set(row["found"]), set(row["cited"])
        found += needed <= hits
        cited += needed <= sources
        combined += needed <= hits | sources
    return found, cited, combined


def audit():
    for name in ("graded-questions", "new-questions"):
        cases = questions(name)
        print(name, len(cases), "answerable cases with indexed sources")
        for version in ("before", "after"):
            results = json.loads((ROOT / f"{version}-qwen3.5-4b.json").read_text())
            print(version, "found, cited, union:", *historical(cases, results))
        missed = []
        for case in cases:
            q = case["question"]
            hits = get_index().search(q, as_of=SNAPSHOT)
            if missing := set(case["sources"]) - {p.id for p in within_budget(q, hits)}:
                missed.append(f"{case['id']}: {sorted(missing)}")
        print("Current complete model input:", len(cases) - len(missed), "/", len(cases))
        if missed:
            raise SystemExit("Missing from model input: " + ", ".join(missed))


if __name__ == "__main__":
    audit()
