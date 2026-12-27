import json

import pytest

from evaluation.replay import replay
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


DRAFT = {"mode": "answer", "claims": [{"text": "It is 3 credits.", "source_ids": ["cs-1501"]}]}


@pytest.mark.parametrize(
    ("rejected", "accepted"),
    [(json.dumps(DRAFT), 1), ("[]", 0), ("{", 0), (json.dumps(DRAFT | {"extra": 1}), 0)],
    ids=["valid", "not an object", "cut off", "extra field"],
)
def test_replay_judges_a_rejected_draft_as_the_site_would(tmp_path, capsys, rejected, accepted):
    row = {"id": "Q", "question": "?", "sent": ["cs-1501"], "claims": [], "rejected": rejected}
    (tmp_path / "responses.json").write_text(json.dumps([row]))
    grade = {"id": "Q", "grade": "correct", "citations": "supported"}
    (tmp_path / "grades.json").write_text(json.dumps([grade]))
    replay(tmp_path)
    assert f"{accepted} decisions changed across 1 written drafts" in capsys.readouterr().out
