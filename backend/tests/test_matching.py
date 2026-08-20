from uuid import uuid4

from app.matching.engine import analyze_match
from app.schemas.job import JobProfile
from app.schemas.resume import Experience, ResumeProfile, Skills


def test_matching_recognizes_skill_evidence_with_descriptive_suffixes():
    resume = ResumeProfile(
        skills=Skills(
            languages=["Python"],
            llms_genai=["RAG Systems"],
        )
    )
    job = JobProfile(
        required_skills=["Python", "RAG"],
        preferred_skills=["Docker"],
    )

    result = analyze_match(resume, job, uuid4(), uuid4(), uuid4())

    assert result.matched_skills == ["Python", "RAG Systems"]
    assert result.missing_skills == ["Docker"]
    assert result.skill_score == 75.0
    assert result.score_evidence["skills"] == ["Matched 2 of 2 required skills."]
    assert "structured projects" in result.score_evidence["projects"][0]


def test_relevant_internship_contributes_to_experience_score():
    resume = ResumeProfile(
        experience=[
            Experience(
                job_title="AI Research Intern",
                company="Speech Lab",
                bullets=["Built Python and PyTorch NLP models for speech classification."],
            )
        ]
    )
    job = JobProfile(
        required_skills=["Python", "PyTorch", "NLP"],
        responsibilities=[],
    )

    result = analyze_match(resume, job, uuid4(), uuid4(), uuid4())

    assert result.experience_score > 0


def test_resume_evidence_matches_skills_from_summary_and_coursework():
    resume = ResumeProfile(
        summary="AI engineer focused on agentic AI, NLP, and LLMs.",
        education=[],
    )
    job = JobProfile(
        required_skills=["agentic ai", "nlp", "llm"],
    )

    result = analyze_match(resume, job, uuid4(), uuid4(), uuid4())

    assert result.matched_skills == ["agentic ai", "nlp", "llm"]
    assert result.missing_skills == []


def test_entry_level_role_recognizes_internship_experience():
    resume = ResumeProfile(
        experience=[Experience(job_title="AI Intern", bullets=["Built ML models."])],
    )
    job = JobProfile(entry_level=True, required_skills=["machine learning"])

    result = analyze_match(resume, job, uuid4(), uuid4(), uuid4())

    assert result.experience_score >= 60