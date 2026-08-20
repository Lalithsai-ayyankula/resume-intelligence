from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

settings = get_settings()

engine_options = {
    "pool_pre_ping": True,
    "pool_timeout": 2,
}

if settings.database_url.startswith("postgresql"):
    engine_options["connect_args"] = {"connect_timeout": 2}

engine = create_engine(settings.database_url, **engine_options)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
)


def get_db() -> Generator[Session, None, None]:
    """Provide a database session to FastAPI endpoints."""

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()