import pytest

from evaluation.run import require_complete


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
