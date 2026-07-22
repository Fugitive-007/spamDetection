"""Train MultinomialNB spam classifier and save artifacts."""

import json
from pathlib import Path

import joblib
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB

from app.ml.preprocess import preprocess_text

BACKEND_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = BACKEND_ROOT / "data" / "spam.csv"
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
METRICS_PATH = Path(__file__).resolve().parent / "metrics.json"
CONFUSION_MATRIX_PATH = ARTIFACTS_DIR / "confusion_matrix.png"


def load_dataset() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH)
    if "message" not in df.columns or "label" not in df.columns:
        raise ValueError("Dataset must contain 'label' and 'message' columns")
    return df.dropna(subset=["message", "label"])


def train_model() -> dict:
    df = load_dataset()
    df["processed"] = df["message"].astype(str).apply(preprocess_text)

    x_train, x_test, y_train, y_test = train_test_split(
        df["processed"],
        df["label"],
        test_size=0.2,
        random_state=42,
        stratify=df["label"],
    )

    vectorizer = TfidfVectorizer(max_features=5000)
    x_train_vec = vectorizer.fit_transform(x_train)
    x_test_vec = vectorizer.transform(x_test)

    model = MultinomialNB()
    model.fit(x_train_vec, y_train)
    y_pred = model.predict(x_test_vec)

    metrics = {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "precision": float(precision_score(y_test, y_pred, pos_label="spam")),
        "recall": float(recall_score(y_test, y_pred, pos_label="spam")),
        "f1_score": float(f1_score(y_test, y_pred, pos_label="spam")),
        "train_samples": int(len(x_train)),
        "test_samples": int(len(x_test)),
        "classification_report": classification_report(y_test, y_pred, output_dict=True),
    }

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, ARTIFACTS_DIR / "model.joblib")
    joblib.dump(vectorizer, ARTIFACTS_DIR / "vectorizer.joblib")

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    cm = confusion_matrix(y_test, y_pred, labels=["ham", "spam"])
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_xticks([0, 1], labels=["ham", "spam"])
    ax.set_yticks([0, 1], labels=["ham", "spam"])
    ax.set_xlabel("Predicted")
    ax.set_ylabel("Actual")
    ax.set_title("Confusion Matrix")
    for i in range(2):
        for j in range(2):
            ax.text(j, i, cm[i, j], ha="center", va="center", color="black")
    fig.colorbar(im, ax=ax)
    fig.tight_layout()
    fig.savefig(CONFUSION_MATRIX_PATH, dpi=120)
    plt.close(fig)

    print("Training complete.")
    print(json.dumps({k: v for k, v in metrics.items() if k != "classification_report"}, indent=2))
    return metrics


if __name__ == "__main__":
    train_model()
