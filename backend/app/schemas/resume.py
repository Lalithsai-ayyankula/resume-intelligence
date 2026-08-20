from uuid import UUID

from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin: str | None = None
    github: str | None = None


class Skills(BaseModel):
    languages: list[str] = Field(default_factory=list)
    llms_genai: list[str] = Field(default_factory=list)
    ml_deep_learning: list[str] = Field(default_factory=list)
    speech_nlp: list[str] = Field(default_factory=list)
    computer_vision: list[str] = Field(default_factory=list)
    backend_apis: list[str] = Field(default_factory=list)
    frameworks_tools: list[str] = Field(default_factory=list)
    cloud_infrastructure: list[str] = Field(default_factory=list)


class Project(BaseModel):
    name: str
    technologies: list[str] = Field(default_factory=list)
    date: str | None = None
    description: str | None = None
    bullets: list[str] = Field(default_factory=list)


class Experience(BaseModel):
    job_title: str
    company: str | None = None
    location: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    description: str | None = None
    bullets: list[str] = Field(default_factory=list)


class Education(BaseModel):
    degree: str
    institution: str | None = None
    location: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    expected_graduation: str | None = None
    grade: str | None = None
    coursework: list[str] = Field(default_factory=list)


class Certification(BaseModel):
    name: str
    issuer: str | None = None
    date: str | None = None


class ResumeProfile(BaseModel):
    contact: ContactInfo = Field(default_factory=ContactInfo)
    summary: str | None = None
    skills: Skills = Field(default_factory=Skills)
    projects: list[Project] = Field(default_factory=list)
    experience: list[Experience] = Field(default_factory=list)
    education: list[Education] = Field(default_factory=list)
    certifications: list[Certification] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)
    leadership: list[str] = Field(default_factory=list)


class ResumeUploadResponse(BaseModel):
    success: bool = True
    resume_id: UUID
    filename: str
    file_type: str
    character_count: int = Field(ge=0)
    text: str
    structured_resume: ResumeProfile | None = None


class ResumeDetailResponse(ResumeUploadResponse):
    created_at: str | None = None


class ResumeErrorResponse(BaseModel):
    success: bool = False
    error: str