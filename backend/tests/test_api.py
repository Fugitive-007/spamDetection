from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ARTIFACTS = Path(__file__).resolve().parents[1] / "app" / "ml" / "artifacts"


@pytest.mark.skipif(
    not (ARTIFACTS / "model.joblib").exists(),
    reason="Model artifacts not trained",
)
def test_health_check(client: TestClient):
    response = client.get("/api/v1/health/")
    assert response.status_code == 200
    assert response.json()["message"] == "API Working"


@pytest.mark.skipif(
    not (ARTIFACTS / "model.joblib").exists(),
    reason="Model artifacts not trained",
)
def test_predict_spam_sample(client: TestClient):
    response = client.post(
        "/api/v1/predict/",
        json={"text": "Congratulations! You won a free prize. Click now."},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["label"] in ("spam", "ham")
    assert "confidence" in data
    assert "id" in data


@pytest.mark.skipif(
    not (ARTIFACTS / "model.joblib").exists(),
    reason="Model artifacts not trained",
)
def test_predict_empty_text_returns_422(client: TestClient):
    response = client.post("/api/v1/predict/", json={"text": ""})
    assert response.status_code == 422


@pytest.mark.skipif(
    not (ARTIFACTS / "model.joblib").exists(),
    reason="Model artifacts not trained",
)
def test_predictions_history_and_analytics(client: TestClient):
    client.post("/api/v1/predict/", json={"text": "Meeting at 3pm tomorrow."})
    history = client.get("/api/v1/predictions/")
    assert history.status_code == 200
    assert history.json()["total"] >= 1

    stats = client.get("/api/v1/analytics/stats")
    assert stats.status_code == 200
    body = stats.json()
    assert "spam_count" in body
    assert "ham_count" in body
    assert "spam_rate" in body

    timeline = client.get("/api/v1/analytics/timeline")
    assert timeline.status_code == 200
    assert "points" in timeline.json()

    timeline_filtered = client.get("/api/v1/analytics/timeline", params={"days": 7})
    assert timeline_filtered.status_code == 200
    assert "points" in timeline_filtered.json()

    confidence = client.get("/api/v1/analytics/confidence")
    assert confidence.status_code == 200
    conf_body = confidence.json()
    assert "buckets" in conf_body
    assert len(conf_body["buckets"]) >= 1
    assert "avg_confidence" in conf_body

    assert "avg_confidence" in body
    assert "high_confidence_count" in body
