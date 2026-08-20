from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.matching.engine import analyze_match
from app.models.job import JobDescription, MatchResult
from app.models.resume import Resume
from app.schemas.job import (
    JobProfile,
    MatchRequest,
    MatchResultResponse,
    RecommendationsResponse,
)
from app.schemas.resume import ResumeProfile
from app.services.recommendation_service import generate_recommendations


router = APIRouter(prefix="/matching", tags=["Matching"])


def _load_match(record: MatchResult) -> MatchResultResponse:
    return MatchResultResponse.model_validate(record.result_data)


@router.post("/analyze", response_model=MatchResultResponse, status_code=status.HTTP_201_CREATED)
def analyze_resume_match(
    payload: MatchRequest,
    db: Session = Depends(get_db),
) -> MatchResultResponse:
    resume = db.get(Resume, payload.resume_id)
    job = db.get(JobDescription, payload.job_id)
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found.")
    if job is None:
        raise HTTPException(status_code=404, detail="Job description not found.")
    if not resume.structured_data:
        raise HTTPException(status_code=422, detail="Resume has no structured data.")

    result = analyze_match(
        ResumeProfile.model_validate(resume.structured_data),
        JobProfile.model_validate(job.structured_data),
        uuid4(),
        resume.id,
        job.id,
    )
    record = MatchResult(
        id=result.id,
        resume_id=resume.id,
        job_id=job.id,
        result_data=result.model_dump(mode="json"),
    )
    db.add(record)
    db.commit()
    return result


@router.get("/{match_id}", response_model=MatchResultResponse)
def get_match(match_id: UUID, db: Session = Depends(get_db)) -> MatchResultResponse:
    record = db.get(MatchResult, match_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Match result not found.")
    return _load_match(record)


@router.post("/recommendations/{match_id}", response_model=RecommendationsResponse)
def get_recommendations(
    match_id: UUID,
    db: Session = Depends(get_db),
) -> RecommendationsResponse:
    record = db.get(MatchResult, match_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Match result not found.")
    match = _load_match(record)
    return RecommendationsResponse(
        match_id=match_id,
        recommendations=generate_recommendations(match),
    )