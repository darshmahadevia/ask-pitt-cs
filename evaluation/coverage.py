"""Check that the model is sent every passage a graded question needs."""

import json
from datetime import date
from pathlib import Path

from pitt.answer import within_budget
from pitt.search import get_index

ROOT = Path(__file__).parent
SNAPSHOT = date(2026, 12, 26)
# Reviewed misses. Any other miss fails the check.
KNOWN_MISSES = {"G047", "S17", "S48", "S50", "S73"}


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


def model_input(cases):
    """Which cases lose a needed passage, and how many of the passages sent were needed."""
    missed, sent, needed = {}, 0, 0
    for case in cases:
        hits = get_index().search(case["question"], as_of=SNAPSHOT)
        keys = {p.id for p in within_budget(case["question"], hits)}
        sent += len(keys)
        needed += len(keys & set(case["sources"]))
        if missing := set(case["sources"]) - keys:
            missed[case["id"]] = sorted(missing)
    return missed, sent, needed


def audit():
    unexpected = {}
    for name in ("graded-questions", "new-questions", "search-questions"):
        cases = questions(name)
        missed, sent, needed = model_input(cases)
        print(
            f"{name}: every needed passage sent for {len(cases) - len(missed)} of {len(cases)}, "
            f"{sent / len(cases):.1f} passages each, {needed / sent:.0%} needed"
        )
        unexpected |= {key: ids for key, ids in missed.items() if key not in KNOWN_MISSES}
    if unexpected:
        raise SystemExit(f"Missing from model input: {unexpected}")


if __name__ == "__main__":
    audit()
