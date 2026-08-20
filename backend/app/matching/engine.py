import re

from app.matching.similarity import cosine_similarity
from app.schemas.job import JobProfile, MatchResultResponse
from app.schemas.resume import ResumeProfile
from app.scoring.config import ScoreWeights


def _resume_skill_map(resume: ResumeProfile) -> dict[str, str]:
    values: dict[str, str] = {}
    for category in resume.skills.model_dump().values():
        for skill in category:
            values[skill.lower()] = skill
    return values


def _resume_evidence_text(resume: ResumeProfile) -> str:
    """Collect searchable evidence from every structured resume section."""

    values: list[str] = [resume.summary or ""]
    values.extend(skill for skills in resume.skills.model_dump().values() for skill in skills)
    values.extend(
        f"{project.name} {' '.join(project.technologies)} "
        f"{project.description or ''} {' '.join(project.bullets)}"
        for project in resume.projects
    )
    values.extend(
        f"{item.job_title} {item.company or ''} {item.location or ''} "
        f"{item.description or ''} {' '.join(item.bullets)}"
        for item in resume.experience
    )
    values.extend(
        f"{item.degree} {item.institution or ''} {' '.join(item.coursework)}"
        for item in resume.education
    )
    values.extend(cert.name for cert in resume.certifications)
    values.extend(resume.achievements)
    values.extend(resume.leadership)
    return " ".join(values)


def _normalize_skill(value: str) -> str:
    """Normalize a skill for deterministic equivalence checks."""

    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def _match_skill(
    job_skill: str,
    resume_skills: dict[str, str],
    resume_evidence: str,
) -> str | None:
    """Find exact or contained resume evidence for a job skill."""

    normalized_job_skill = _normalize_skill(job_skill)
    if not normalized_job_skill:
        return None

    for normalized_resume_skill, display_skill in resume_skills.items():
        if (
            normalized_job_skill == normalized_resume_skill
            or normalized_job_skill in normalized_resume_skill.split()
            or normalized_resume_skill in normalized_job_skill.split()
        ):
            return display_skill

    evidence = _normalize_skill(resume_evidence)
    evidence_patterns = [normalized_job_skill]
    if not normalized_job_skill.endswith("s"):
        evidence_patterns.append(f"{normalized_job_skill}s")
    if any(
        re.search(rf"(?<!\w){re.escape(pattern)}(?!\w)", evidence)
        for pattern in evidence_patterns
    ):
        return job_skill

    return None


def _ratio(matched: int, total: int) -> float:
    return 100.0 if total == 0 else round((matched / total) * 100, 2)


def analyze_match(
    resume: ResumeProfile,
    job: JobProfile,
    result_id,
    resume_id,
    job_id,
    weights: ScoreWeights | None = None,
) -> MatchResultResponse:
    weights = weights or ScoreWeights()
    skill_map = _resume_skill_map(resume)
    resume_evidence = _resume_evidence_text(resume)
    resume_text = " ".join(
        [resume.summary or ""]
        + list(skill_map.values())
        + [item.job_title for item in resume.experience]
        + [item.description or "" for item in resume.projects]
    )
    required = job.required_skills
    preferred = job.preferred_skills
    matched_required = [
        matched
        for skill in required
        if (matched := _match_skill(skill, skill_map, resume_evidence)) is not None
    ]
    matched_preferred = [
        matched
        for skill in preferred
        if (matched := _match_skill(skill, skill_map, resume_evidence)) is not None
    ]
    matched = matched_required + matched_preferred
    missing = [
        skill
        for skill in required + preferred
        if _match_skill(skill, skill_map, resume_evidence) is None
    ]
    required_score = _ratio(len(matched_required), len(required))
    preferred_score = _ratio(len(matched_preferred), len(preferred)) if preferred else 0.0
    skill_score = (
        required_score
        if not preferred
        else round(required_score * 0.75 + preferred_score * 0.25, 2)
    )
    experience_text = " ".join(
        f"{item.job_title} {item.company or ''} {item.location or ''} "
        f"{item.description or ''} {' '.join(item.bullets)}"
        for item in resume.experience
    )
    experience_target = " ".join(
        job.responsibilities
        + job.experience_requirements
        + job.required_skills
        + job.preferred_skills
        + job.domain_knowledge
    )
    project_text = " ".join(
        f"{item.name} {' '.join(item.technologies)} {item.description or ''}"
        for item in resume.projects
    )
    experience_score = round(
        cosine_similarity(experience_text, experience_target) * 100,
        2,
    )
    if job.entry_level and resume.experience:
        # Entry-level roles value demonstrated internship exposure even when
        # the candidate has not accumulated full-time years of experience.
        experience_score = max(
            experience_score,
            round(60 + (experience_score * 0.4), 2),
        )
    project_score = round(cosine_similarity(project_text, " ".join(job.keywords + job.domain_knowledge)) * 100, 2)
    education_score = 100.0 if not job.education_requirements else round(
        cosine_similarity(
            " ".join([resume.education[0].degree if resume.education else ""]),
            " ".join(job.education_requirements),
        ) * 100,
        2,
    )
    keyword_score = round(
        cosine_similarity(resume_evidence, " ".join(job.keywords)) * 100,
        2,
    )
    overall = round(
        skill_score * weights.skills
        + experience_score * weights.experience
        + project_score * weights.projects
        + education_score * weights.education
        + keyword_score * weights.keywords,
        2,
    )
    strengths = []
    if matched:
        strengths.append(f"Matched skills: {', '.join(matched[:5])}.")
    if project_score >= 50:
        strengths.append("Projects show relevant technical alignment.")
    weaknesses = []
    if missing:
        weaknesses.append(f"Missing required or preferred skills: {', '.join(missing)}.")
    if experience_score < 40:
        weaknesses.append("Experience evidence has limited textual overlap with the job.")

    score_evidence = {
        "skills": [
            f"Matched {len(matched_required)} of {len(required)} required skills."
            if required
            else "The job description contains no required skills."
        ],
        "experience": [
            f"Compared {len(resume.experience)} structured experience entries with the role responsibilities and experience requirements."
        ],
        "projects": [
            f"Compared {len(resume.projects)} structured projects with the role keywords and domain terms."
        ],
        "education": [
            f"Compared {len(resume.education)} education entries with the stated education requirements."
        ],
        "keywords": [
            f"Compared extracted resume evidence with {len(job.keywords)} job keywords."
        ],
    }

    return MatchResultResponse(
        id=result_id,
        resume_id=resume_id,
        job_id=job_id,
        overall_score=overall,
        skill_score=skill_score,
        experience_score=experience_score,
        project_score=project_score,
        education_score=education_score,
        keyword_score=keyword_score,
        matched_skills=matched,
        missing_skills=missing,
        strengths=strengths,
        weaknesses=weaknesses,
        score_evidence=score_evidence,
    )