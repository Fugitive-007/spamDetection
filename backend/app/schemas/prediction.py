from datetime import datetime

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)


class PredictResponse(BaseModel):
    id: int
    label: str
    confidence: float
    probabilities: dict[str, float]
    email_text: str
    created_at: datetime

    model_config = {"from_attributes": True}


class PredictionHistoryItem(BaseModel):
    id: int
    email_text: str
    label: str
    confidence: float
    created_at: datetime

    model_config = {"from_attributes": True}


class PredictionHistoryResponse(BaseModel):
    items: list[PredictionHistoryItem]
    total: int
    page: int
    page_size: int


class AnalyticsStats(BaseModel):
    spam_count: int
    ham_count: int
    total: int
    spam_rate: float
    avg_confidence: float = 0.0
    avg_spam_confidence: float = 0.0
    avg_ham_confidence: float = 0.0
    high_confidence_count: int = 0
    low_confidence_count: int = 0


class TimelinePoint(BaseModel):
    date: str
    spam_count: int
    ham_count: int
    total: int


class AnalyticsTimelineResponse(BaseModel):
    points: list[TimelinePoint]


class ConfidenceBucket(BaseModel):
    range_label: str
    spam_count: int
    ham_count: int
    total: int


class ConfidenceDistributionResponse(BaseModel):
    buckets: list[ConfidenceBucket]
    avg_confidence: float
    avg_spam_confidence: float
    avg_ham_confidence: float
