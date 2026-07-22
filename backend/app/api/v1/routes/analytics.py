from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.prediction import Prediction
from app.schemas.prediction import (
    AnalyticsStats,
    AnalyticsTimelineResponse,
    ConfidenceBucket,
    ConfidenceDistributionResponse,
    TimelinePoint,
)

router = APIRouter()

CONFIDENCE_BUCKETS = [
    ("0–50%", 0.0, 0.5),
    ("50–70%", 0.5, 0.7),
    ("70–85%", 0.7, 0.85),
    ("85–95%", 0.85, 0.95),
    ("95–100%", 0.95, 1.01),
]


def _avg_confidence(db: Session, label: str | None = None) -> float:
    query = db.query(func.avg(Prediction.confidence))
    if label:
        query = query.filter(Prediction.label == label)
    value = query.scalar()
    return round(float(value or 0.0), 4)


@router.get("/stats", response_model=AnalyticsStats)
def get_analytics_stats(db: Session = Depends(get_db)):
    spam_count = db.query(Prediction).filter(Prediction.label == "spam").count()
    ham_count = db.query(Prediction).filter(Prediction.label == "ham").count()
    total = spam_count + ham_count
    spam_rate = (spam_count / total * 100) if total else 0.0

    high_confidence_count = (
        db.query(Prediction).filter(Prediction.confidence >= 0.9).count()
    )
    low_confidence_count = (
        db.query(Prediction).filter(Prediction.confidence < 0.6).count()
    )

    return AnalyticsStats(
        spam_count=spam_count,
        ham_count=ham_count,
        total=total,
        spam_rate=round(spam_rate, 2),
        avg_confidence=_avg_confidence(db),
        avg_spam_confidence=_avg_confidence(db, "spam"),
        avg_ham_confidence=_avg_confidence(db, "ham"),
        high_confidence_count=high_confidence_count,
        low_confidence_count=low_confidence_count,
    )


@router.get("/timeline", response_model=AnalyticsTimelineResponse)
def get_analytics_timeline(
    days: int = Query(0, ge=0, le=365, description="Limit to last N days; 0 = all"),
    db: Session = Depends(get_db),
):
    day = func.date(Prediction.created_at)
    query = db.query(
        day.label("date"),
        Prediction.label,
        func.count(Prediction.id).label("count"),
    )

    if days > 0:
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        query = query.filter(Prediction.created_at >= cutoff)

    rows = query.group_by(day, Prediction.label).order_by(day).all()

    timeline: dict[str, dict[str, int]] = {}
    for row in rows:
        date_str = str(row.date)
        if date_str not in timeline:
            timeline[date_str] = {"spam_count": 0, "ham_count": 0}
        if row.label == "spam":
            timeline[date_str]["spam_count"] = row.count
        else:
            timeline[date_str]["ham_count"] = row.count

    points = [
        TimelinePoint(
            date=date,
            spam_count=counts["spam_count"],
            ham_count=counts["ham_count"],
            total=counts["spam_count"] + counts["ham_count"],
        )
        for date, counts in sorted(timeline.items())
    ]

    return AnalyticsTimelineResponse(points=points)


@router.get("/confidence", response_model=ConfidenceDistributionResponse)
def get_confidence_distribution(db: Session = Depends(get_db)):
    """Bucket prediction history by model confidence for chart analysis."""
    buckets: list[ConfidenceBucket] = []

    for label, low, high in CONFIDENCE_BUCKETS:
        spam_count = (
            db.query(Prediction)
            .filter(
                Prediction.label == "spam",
                Prediction.confidence >= low,
                Prediction.confidence < high,
            )
            .count()
        )
        ham_count = (
            db.query(Prediction)
            .filter(
                Prediction.label == "ham",
                Prediction.confidence >= low,
                Prediction.confidence < high,
            )
            .count()
        )
        buckets.append(
            ConfidenceBucket(
                range_label=label,
                spam_count=spam_count,
                ham_count=ham_count,
                total=spam_count + ham_count,
            )
        )

    return ConfidenceDistributionResponse(
        buckets=buckets,
        avg_confidence=_avg_confidence(db),
        avg_spam_confidence=_avg_confidence(db, "spam"),
        avg_ham_confidence=_avg_confidence(db, "ham"),
    )
