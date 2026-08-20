from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.config import get_settings
from app.models.resume import Resume
from app.parsers import EmptyResumeError, UnsupportedFileTypeError
from app.schemas.resume import ResumeDetailResponse, ResumeUploadResponse
from app.services.resume_service import ResumeService


router = APIRouter(prefix="/resume", tags=["Resume"])

ALLOWED_EXTENSIONS = {".pdf", ".docx"}
MAX_FILE_SIZE = get_settings().max_upload_size_mb * 1024 * 1024


@router.post(
    "/upload",
    response_model=ResumeUploadResponse,
    status_code=status.HTTP_200_OK,
    summary="Upload and parse a resume",
)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> ResumeUploadResponse:
    """Extract, structure, and persist a PDF or DOCX resume."""

    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF and DOCX files are supported.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File exceeds the maximum size of 10 MB.",
        )

    await file.seek(0)
    try:
        return await ResumeService(db).create_from_upload(file)
    except UnsupportedFileTypeError as exc:
        raise HTTPException(status_code=415, detail=str(exc)) from exc
    except EmptyResumeError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except OperationalError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "DATABASE_UNAVAILABLE",
                "message": (
                    "Resume upload is temporarily unavailable because "
                    "the database cannot be reached. Start PostgreSQL and retry."
                ),
            },
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Resume processing failed.",
        ) from exc


@router.get(
    "/{resume_id}",
    response_model=ResumeDetailResponse,
    summary="Get a persisted resume",
)
def get_resume(
    resume_id: UUID,
    db: Session = Depends(get_db),
) -> ResumeDetailResponse:
    """Return the extracted text and structured profile for a resume."""

    record = db.get(Resume, resume_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Resume not found.")

    from app.schemas.resume import ResumeProfile

    structured_resume = (
        ResumeProfile.model_validate(record.structured_data)
        if record.structured_data
        else None
    )

    return ResumeDetailResponse(
        success=True,
        resume_id=record.id,
        filename=record.filename,
        file_type=record.file_type,
        character_count=len(record.raw_text or ""),
        text=record.raw_text or "",
        structured_resume=structured_resume,
        created_at=record.created_at.isoformat(),
    )
