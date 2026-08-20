from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    app_name: str = "Resume Intelligence Engine"
    app_version: str = "0.1.0"
    environment: str = "development"

    api_prefix: str = "/api"

    debug: bool = False

    database_url: str = Field(
        default="postgresql+psycopg://postgres:postgres@localhost:5432/resume_intelligence"
    )

    llm_api_key: str | None = None
    llm_model: str = "default"

    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"

    vector_db_url: str | None = None

    max_upload_size_mb: int = 10

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        """Convert comma-separated CORS origins into a list."""
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    """Return a cached application settings instance."""
    return Settings()