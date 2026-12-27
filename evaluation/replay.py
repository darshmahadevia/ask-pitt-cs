"""Replay saved drafts through the current validator without model requests."""

import json
import sys
from pathlib import Path

from pitt.answer import checked_result
from pitt.models import Generated
from pitt.search import get_index


def replay(run: Path) -> None:
    passages = {p.id: p for p in get_index().passages}
    grades = {g["id"]: g for g in json.loads((run / "grades.json").read_text())}
    checked = changed = 0
    for row in json.loads((run / "responses.json").read_text()):
        rejected = row.get("rejected")
        if not rejected and not row["claims"]:
            continue
        evidence = [passages[key] for key in row["sent"]]
        checked += 1
        try:
            # Saved answers carry other fields. A rejected draft is what the model wrote, as it is.
            draft = (
                Generated.model_validate_json(rejected)
                if rejected
                else Generated(mode=row["mode"], claims=row["claims"])
            )
            result = checked_result(draft, evidence, row["question"])
            if not result.claims:
                raise ValueError("No cited claims")
        except ValueError as error:
            if rejected:
                continue
            outcome = f"newly blocked ({error})"
        else:
            if not rejected:
                continue
            outcome = "newly accepted"
        grade = grades[row["id"]]
        if rejected:
            grade = grade.get("rejected_draft", grade)
        print(row["id"], outcome, grade["grade"], grade["citations"])
        changed += 1
    print(f"{changed} decisions changed across {checked} written drafts")


if __name__ == "__main__":
    replay(Path(__file__).parent / (sys.argv[1] if len(sys.argv) > 1 else "local-2026-12-26"))
