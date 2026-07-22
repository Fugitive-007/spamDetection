from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.ml.predictor import get_predictor
from app.models.prediction import Prediction
from app.schemas.prediction import (
    PredictRequest,
    PredictResponse,
    PredictionHistoryItem,
    PredictionHistoryResponse,
)

router = APIRouter()


@router.post("/", response_model=PredictResponse)
def predict_email(payload: PredictRequest, db: Session = Depends(get_db)):
    try:
        result = get_predictor().predict(payload.text)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    record = Prediction(
        email_text=payload.text,
        label=result["label"],
        confidence=result["confidence"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return PredictResponse(
        id=record.id,
        label=record.label,
        confidence=record.confidence,
        probabilities=result["probabilities"],
        email_text=record.email_text,
        created_at=record.created_at,
    )


@router.get("/", response_model=PredictionHistoryResponse)
def list_predictions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    label: str | None = Query(None, pattern="^(spam|ham)$"),
    db: Session = Depends(get_db),
):
    query = db.query(Prediction)
    if label:
        query = query.filter(Prediction.label == label)

    total = query.count()
    items = (
        query.order_by(desc(Prediction.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return PredictionHistoryResponse(
        items=[PredictionHistoryItem.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )
