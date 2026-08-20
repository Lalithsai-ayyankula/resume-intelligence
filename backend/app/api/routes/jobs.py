from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.job import JobDescription
from app.schemas.job import JobCreateRequest, JobProfile, JobResponse
from app.services.job_service import parse_job_description


router = APIRouter(prefix="/jobs", tags=["Jobs"])


def _response(record: JobDescription) -> JobResponse:
    return JobResponse(
        id=record.id,
        title=record.title,
        company=record.company,
        description=record.description,
        structured_job=JobProfile.model_validate(record.structured_data),
    )


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreateRequest, db: Session = Depends(get_db)) -> JobResponse:
    structured = parse_job_description(payload.description)
    record = JobDescription(
        title=payload.title,
        company=payload.company,
        description=payload.description,
        structured_data=structured.model_dump(mode="json"),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return _response(record)


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: UUID, db: Session = Depends(get_db)) -> JobResponse:
    record = db.get(JobDescription, job_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Job description not found.")
    return _response(record)