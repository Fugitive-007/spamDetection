from pathlib import Path

import pytest

from app.ml.predictor import SpamPredictor

ARTIFACTS = Path(__file__).resolve().parents[1] / "app" / "ml" / "artifacts"


@pytest.mark.skipif(
    not (ARTIFACTS / "model.joblib").exists(),
    reason="Model artifacts not trained",
)
def test_predictor_returns_label_and_confidence():
    predictor = SpamPredictor()
    predictor.load()
    result = predictor.predict("Win free money now click here")
    assert result["label"] in ("spam", "ham")
    assert 0 <= result["confidence"] <= 1
    assert "spam" in result["probabilities"]
    assert "ham" in result["probabilities"]
