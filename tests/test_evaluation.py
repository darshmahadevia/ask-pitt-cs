import json

import pytest

from evaluation.coverage import ROOT, historical, questions
from evaluation.run import require_complete


@pytest.mark.parametrize(
    ("version", "expected"), [("before", (59, 58, 60)), ("after", (77, 68, 79))]
)
def test_historical_retrieval_excludes_navigation_and_separates_citations(version, expected):
    rows = json.loads((ROOT / f"{version}-qwen3.5-4b.json").read_text())
    cases = questions("graded-questions")
    assert len(cases) == 82
    assert historical(cases, rows) == expected


def test_missing_model_evidence_fails_the_evaluation():
    with pytest.raises(SystemExit, match="Missing required"):
        require_complete(
            [
                {
                    "kind": "answer",
                    "question": "When?",
                    "required": ["date"],
                    "complete": {"budgeted": False},
                }
            ]
        )
