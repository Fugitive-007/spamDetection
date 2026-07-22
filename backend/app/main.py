from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routes.analytics import router as analytics_router
from app.api.v1.routes.health import router as health_router
from app.api.v1.routes.predict import router as predict_router
from app.core.config import settings
from app.ml.predictor import get_predictor


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_predictor()
    yield


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api/v1/health", tags=["Health"])
app.include_router(predict_router, prefix="/api/v1/predict", tags=["Predict"])
app.include_router(predict_router, prefix="/api/v1/predictions", tags=["Predictions"])
app.include_router(analytics_router, prefix="/api/v1/analytics", tags=["Analytics"])
