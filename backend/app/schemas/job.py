from uuid import UUID

from pydantic import BaseModel, Field


class JobProfile(BaseModel):
    entry_level: bool = False
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    programming_languages: list[str] = Field(default_factory=list)
    frameworks: list[str] = Field(default_factory=list)
    experience_requirements: list[str] = Field(default_factory=list)
    education_requirements: list[str] = Field(default_factory=list)
    domain_knowledge: list[str] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
    keywords: list[str] = Field(default_factory=list)


class JobCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    company: str | None = Field(default=None, max_length=255)
    description: str = Field(min_length=20)


class JobResponse(JobCreateRequest):
    id: UUID
    structured_job: JobProfile


class MatchRequest(BaseModel):
    resume_id: UUID
    job_id: UUID


class MatchResultResponse(BaseModel):
    id: UUID
    resume_id: UUID
    job_id: UUID
    overall_score: float
    skill_score: float
    experience_score: float
    project_score: float
    education_score: float
    keyword_score: float
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    score_evidence: dict[str, list[str]] = Field(default_factory=dict)


class Recommendation(BaseModel):
    priority: str
    recommendation: str
    reason: str
    evidence: list[str] = Field(default_factory=list)


class RecommendationsResponse(BaseModel):
    match_id: UUID
    recommendations: list[Recommendation] = Field(default_factory=list)