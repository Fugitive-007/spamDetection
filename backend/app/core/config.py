from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    DATABASE_URL: str
    APP_NAME: str
    DEBUG: bool = False
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"
    MODEL_PATH: str = str(BACKEND_ROOT / "app" / "ml" / "artifacts" / "model.joblib")
    VECTORIZER_PATH: str = str(BACKEND_ROOT / "app" / "ml" / "artifacts" / "vectorizer.joblib")
    DATA_PATH: str = str(BACKEND_ROOT / "data" / "spam.csv")

    model_config = SettingsConfigDict(env_file=".env")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()