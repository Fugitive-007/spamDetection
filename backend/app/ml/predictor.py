from pathlib import Path

import joblib

from app.ml.preprocess import preprocess_text

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"


class SpamPredictor:
    def __init__(self, model_path: Path | None = None, vectorizer_path: Path | None = None):
        self.model_path = model_path or ARTIFACTS_DIR / "model.joblib"
        self.vectorizer_path = vectorizer_path or ARTIFACTS_DIR / "vectorizer.joblib"
        self.model = None
        self.vectorizer = None

    def load(self) -> None:
        if not self.model_path.exists() or not self.vectorizer_path.exists():
            raise FileNotFoundError(
                "Model artifacts not found. Run: cd backend && python -m app.ml.train"
            )
        self.model = joblib.load(self.model_path)
        self.vectorizer = joblib.load(self.vectorizer_path)

    def predict(self, text: str) -> dict:
        if self.model is None or self.vectorizer is None:
            self.load()

        processed = preprocess_text(text)
        features = self.vectorizer.transform([processed])
        label = self.model.predict(features)[0]
        probabilities = self.model.predict_proba(features)[0]
        classes = list(self.model.classes_)
        prob_map = {cls: float(prob) for cls, prob in zip(classes, probabilities)}
        confidence = float(max(probabilities))

        return {
            "label": str(label),
            "confidence": confidence,
            "probabilities": prob_map,
        }


_predictor: SpamPredictor | None = None


def get_predictor() -> SpamPredictor:
    global _predictor
    if _predictor is None:
        _predictor = SpamPredictor()
        _predictor.load()
    return _predictor
