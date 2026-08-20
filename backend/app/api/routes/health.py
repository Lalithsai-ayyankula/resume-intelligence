from fastapi import APIRouter
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from app.db.session import engine

router = APIRouter()


@router.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Return the health status for the application."""
    return {
        "status": "healthy",
        "application": "Resume Intelligence Engine",
    }


@router.get("/ready", tags=["Health"])
def readiness_check() -> dict[str, str]:
    """Report whether the API and its database are ready for uploads."""

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except OperationalError as exc:
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "message": "PostgreSQL is not reachable.",
            },
        ) from exc

    return {"status": "ready", "database": "connected"}
