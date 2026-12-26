"""Write the graded questions as a sheet a person can read and correct."""

import json
from itertools import groupby
from pathlib import Path

HERE = Path(__file__).parent
KINDS = {
    "answer": "",
    "clarify": " (depends on something the student hasn't said, or the page leaves open)",
    "unsupported": " (the site shouldn't answer this)",
}


def sheet(questions: list[dict]) -> str:
    lines = [
        "# Graded questions",
        "",
        "Written from [graded-questions.json](graded-questions.json) by `python -m "
        "evaluation.graded`. Correct the JSON file, then run it again.",
        "",
        "An answer is **correct** when it says everything under “Must say”, nothing under "
        "“Must not say”, and nothing else that is false. It is **incomplete** when a “Must say” "
        "point is missing and nothing is false. Anything false, or anything under “Must not say”, "
        "makes it **wrong**. If the site shows sources without an answer, record **no answer**.",
    ]
    for topic, group in groupby(questions, key=lambda q: q["topic"]):
        lines += ["", f"## {topic}"]
        for q in group:
            lines += ["", f"### {q['id']}. {q['question']}{KINDS[q['kind']]}", "", "Must say:", ""]
            lines += [f"- {point}" for point in q["must"]]
            if q["must_not"]:
                lines += ["", "Must not say:", ""] + [f"- {point}" for point in q["must_not"]]
            if q["sources"]:
                lines += ["", "Source: " + ", ".join(f"`{s}`" for s in q["sources"])]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    questions = json.loads((HERE / "graded-questions.json").read_text())
    (HERE / "graded-questions.md").write_text(sheet(questions))
