from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.models.resume import Resume, ResumeStatus
from app.parsers import extract_resume_text
from app.parsers.structured_parser import parse_resume
from app.schemas.resume import ResumeUploadResponse


class ResumeService:
    """Application service for resume processing and persistence."""

    def __init__(self, db: Session) -> None:
        self.db = db

    async def create_from_upload(self, file: UploadFile) -> ResumeUploadResponse:
        filename = file.filename or ""
        extension = Path(filename).suffix.lower()
        content = await file.read()

        temp_path: str | None = None
        try:
            with NamedTemporaryFile(suffix=extension, delete=False) as temp_file:
                temp_file.write(content)
                temp_path = temp_file.name

            extracted_text = extract_resume_text(temp_path)
            structured_resume = parse_resume(extracted_text)
            record = Resume(
                filename=filename,
                file_type=extension.lstrip("."),
                raw_text=extracted_text,
                structured_data=structured_resume.model_dump(mode="json"),
                status=ResumeStatus.COMPLETED,
            )
            self.db.add(record)
            self.db.commit()
            self.db.refresh(record)

            return ResumeUploadResponse(
                success=True,
                resume_id=record.id,
                filename=record.filename,
                file_type=record.file_type,
                character_count=len(extracted_text),
                text=extracted_text,
                structured_resume=structured_resume,
            )
        except Exception:
            self.db.rollback()
            raise
        finally:
            if temp_path:
                Path(temp_path).unlink(missing_ok=True)

    def get(self, resume_id: UUID) -> Resume | None:
        return self.db.get(Resume, resume_id)