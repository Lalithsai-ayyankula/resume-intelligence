import re

from app.schemas.job import JobProfile


KNOWN_SKILLS = (
    "python", "sql", "java", "pytorch", "tensorflow", "fastapi", "flask",
    "docker", "kubernetes", "postgresql", "mysql", "mongodb", "rest apis",
    "rag", "llm", "agentic ai", "machine learning", "deep learning",
    "nlp", "speech ai", "opencv", "scikit-learn", "pandas", "numpy",
    "hugging face", "transformers", "git", "aws", "azure", "gcp",
)


def _unique(values: list[str]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for value in values:
        normalized = value.lower()
        if normalized not in seen:
            seen.add(normalized)
            result.append(value)
    return result


def parse_job_description(description: str) -> JobProfile:
    lowered = description.lower()
    entry_level = bool(
        re.search(
            r"fresh graduate|recent graduate|entry[- ]level|internship|0\s*[-–]\s*\d+\s+years?",
            lowered,
        )
    )
    found = [skill for skill in KNOWN_SKILLS if skill in lowered]
    preferred_marker = re.search(
        r"preferred|nice to have|good to have|bonus|desired",
        lowered,
    )
    required_skills = found
    preferred_skills: list[str] = []

    if preferred_marker:
        preferred_text = lowered[preferred_marker.start() :]
        for skill in found:
            skill_is_preferred = skill in preferred_text
            skill_is_marked = bool(
                re.search(
                    rf"\b{re.escape(skill)}\b\s+(?:is\s+)?"
                    r"(?:preferred|nice to have|good to have|a bonus|desired)",
                    lowered,
                )
            )
            if skill_is_preferred or skill_is_marked:
                preferred_skills.append(skill)
        required_skills = [skill for skill in found if skill not in preferred_skills]

    languages = [skill for skill in found if skill in {"python", "sql", "java"}]
    frameworks = [
        skill for skill in found
        if skill in {"pytorch", "tensorflow", "fastapi", "flask", "hugging face", "transformers"}
    ]
    experience_requirements = [
        match.group(0)
        for match in re.finditer(r"\b\d+\+?\s+years?[^.\n]*", description, re.I)
    ]
    education_requirements = [
        line.strip()
        for line in description.splitlines()
        if re.search(r"bachelor|master|degree|education|b\.tech|m\.tech", line, re.I)
    ]
    responsibilities = [
        line.strip(" •-*\t")
        for line in description.splitlines()
        if line.strip().startswith(("-", "*", "•"))
    ]
    keywords = _unique(found + languages + frameworks)

    return JobProfile(
        entry_level=entry_level,
        required_skills=required_skills,
        preferred_skills=preferred_skills,
        programming_languages=languages,
        frameworks=frameworks,
        experience_requirements=experience_requirements,
        education_requirements=education_requirements,
        domain_knowledge=[skill for skill in found if skill in {"rag", "llm", "agentic ai", "nlp", "speech ai"}],
        responsibilities=responsibilities,
        keywords=keywords,
    )