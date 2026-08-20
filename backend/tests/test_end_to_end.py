from io import BytesIO

from docx import Document
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app


engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSession = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base.metadata.create_all(engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def make_resume_docx() -> bytes:
    document = Document()
    document.add_paragraph("A Person")
    document.add_paragraph("+91 9876543210 person@example.com Hyderabad")
    document.add_paragraph("PROFESSIONAL SUMMARY")
    document.add_paragraph("Python engineer building RAG systems.")
    document.add_paragraph("TECHNICAL SKILLS")
    document.add_paragraph("Languages: Python")
    document.add_paragraph("Backend & APIs: FastAPI")
    document.add_paragraph("KEY PROJECTS")
    document.add_paragraph("RAG API | Python, FastAPI 2025")
    document.add_paragraph("Built a retrieval API.")
    document.add_paragraph("INTERNSHIP EXPERIENCE")
    document.add_paragraph("Python Intern - Example Corp Jan 2025 – Present")
    document.add_paragraph("Built Python APIs.")
    document.add_paragraph("EDUCATION")
    document.add_paragraph("B.Tech in Computer Science")
    document.add_paragraph("Example University")
    return_buffer = BytesIO()
    document.save(return_buffer)
    return return_buffer.getvalue()


def test_resume_job_matching_workflow():
    upload = client.post(
        "/api/resume/upload",
        files={
            "file": (
                "resume.docx",
                make_resume_docx(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert upload.status_code == 200, upload.text
    resume_id = upload.json()["resume_id"]

    job = client.post(
        "/api/jobs",
        json={
            "title": "Python API Engineer",
            "company": "Example Co",
            "description": "Build Python and FastAPI services. Docker is preferred.",
        },
    )
    assert job.status_code == 201, job.text
    job_data = job.json()
    job_id = job_data["id"]
    assert "python" in job_data["structured_job"]["required_skills"]
    assert "docker" in job_data["structured_job"]["preferred_skills"]

    match = client.post(
        "/api/matching/analyze",
        json={"resume_id": resume_id, "job_id": job_id},
    )
    assert match.status_code == 201, match.text
    match_data = match.json()
    assert match_data["overall_score"] >= 0
    assert "Python" in match_data["matched_skills"]
    assert "docker" in match_data["missing_skills"]

    fetched_resume = client.get(f"/api/resume/{resume_id}")
    assert fetched_resume.status_code == 200
    assert fetched_resume.json()["structured_resume"]["contact"]["email"] == "person@example.com"

    recommendations = client.post(
        f"/api/recommendations/{match_data['id']}"
    )
    assert recommendations.status_code == 200
    assert recommendations.json()["recommendations"]


def test_upload_rejects_unsupported_file_type():
    response = client.post(
        "/api/resume/upload",
        files={"file": ("resume.txt", b"plain text", "text/plain")},
    )

    assert response.status_code == 415


def test_upload_rejects_empty_file():
    response = client.post(
        "/api/resume/upload",
        files={"file": ("resume.pdf", b"", "application/pdf")},
    )

    assert response.status_code == 400
