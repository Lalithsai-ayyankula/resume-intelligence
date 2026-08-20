from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.job import MatchResult
from app.schemas.job import MatchResultResponse, RecommendationsResponse
from app.services.recommendation_service import generate_recommendations


router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.post("/{match_id}", response_model=RecommendationsResponse)
def recommendations(
    match_id: UUID,
    db: Session = Depends(get_db),
) -> RecommendationsResponse:
    """Generate recommendations from stored match evidence."""

    record = db.get(MatchResult, match_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Match result not found.")

    match = MatchResultResponse.model_validate(record.result_data)
    return RecommendationsResponse(
        match_id=match_id,
        recommendations=generate_recommendations(match),
    )