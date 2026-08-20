import re

from app.parsers.contact_parser import extract_contact_info
from app.parsers.section_parser import split_into_sections
from app.parsers.skills_parser import parse_skills, split_skills
from app.schemas.resume import (
    Certification,
    Education,
    Experience,
    Project,
    ResumeProfile,
)


DATE_PATTERN = re.compile(
    r"\b("
    r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    r"\s+\d{4}"
    r")"
    r"\s*[–—-]\s*"
    r"("
    r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    r"\s+\d{4}"
    r"|Present"
    r"|Current"
    r")",
    re.IGNORECASE,
)

YEAR_PATTERN = re.compile(r"\b(19|20)\d{2}\b")
LOCATION_HINTS = re.compile(
    r"\b(?:Hyderabad|Kakinada|Bengaluru|Bangalore|Chennai|Mumbai|"
    r"Delhi|Pune|Andhra Pradesh|Telangana|India)\b",
    re.IGNORECASE,
)


def clean_line(line: str) -> str:
    """Normalize whitespace in a resume line."""

    line = line.replace("\xa0", " ")
    return re.sub(r"\s+", " ", line).strip()


def remove_bullet(line: str) -> str:
    """Remove common resume bullet characters."""

    return re.sub(
        r"^[•●▪◦*-]\s*",
        "",
        line,
    ).strip()


def extract_bullets(text: str) -> list[str]:
    """Extract non-empty lines as bullet-style content."""

    bullets = []

    for line in text.splitlines():
        line = clean_line(line)

        if not line:
            continue

        line = remove_bullet(line)

        if line:
            bullets.append(line)

    return bullets


def extract_date_range(text: str) -> tuple[str | None, str | None]:
    """Extract start/end dates from a line."""

    match = DATE_PATTERN.search(text)

    if not match:
        return None, None

    return match.group(1), match.group(2)


def remove_date_range(text: str) -> str:
    """Remove a date range from text."""

    text = DATE_PATTERN.sub("", text)

    # Remove standalone year, such as project year 2024.
    text = re.sub(r"\s+\b(?:19|20)\d{2}\b\s*$", "", text)

    return clean_line(text).strip(" -–—")


def split_company_location(line: str) -> tuple[str, str | None]:
    """Separate an organization from a recognizable location suffix."""

    primary = clean_line(line.split("•", 1)[0])
    location_match = list(LOCATION_HINTS.finditer(primary))

    if not location_match:
        return primary, None

    match = location_match[-1]
    location_start = primary.rfind(",", 0, match.start())
    if location_start == -1:
        location_start = match.start()
    location = clean_line(primary[location_start:].strip(" ,|-"))
    company = clean_line(primary[:location_start].rstrip(" ,|-"))

    return company or primary, location or None


def parse_project_heading(line: str) -> Project | None:
    """
    Parse project heading.

    Expected format:

    Project Name | Tech1, Tech2, Tech3 2024
    """

    line = remove_bullet(clean_line(line))

    if "|" not in line:
        return None

    parts = [clean_line(part) for part in line.split("|")]
    name_part = parts[0]
    tech_part = parts[1] if len(parts) > 1 else ""
    explicit_date = parts[2] if len(parts) > 2 else None

    name = clean_line(name_part)
    tech_part = clean_line(tech_part)

    # Extract a complete project date range before splitting technologies.
    range_match = DATE_PATTERN.search(tech_part)

    date = explicit_date or None

    if range_match and date is None:
        date = range_match.group(0)
        tech_part = (
            tech_part[: range_match.start()]
            + tech_part[range_match.end() :]
        ).strip()

    # Extract a trailing year when no range is present.
    date_match = re.search(
        r"\b(?:19|20)\d{2}\b\s*$",
        tech_part,
    )

    if date_match and date is None:
        date = date_match.group(0)
        tech_part = tech_part[: date_match.start()].strip()

    technologies = split_skills(tech_part)

    if not name:
        return None

    return Project(
        name=name,
        technologies=technologies,
        date=date,
    )


def parse_projects(section_text: str) -> list[Project]:
    """Parse the projects section."""

    lines = [
        clean_line(line)
        for line in section_text.splitlines()
        if clean_line(line)
    ]

    projects: list[Project] = []
    current: Project | None = None

    for line in lines:
        project = parse_project_heading(line)

        if project:
            if current:
                current.description = (
                    " ".join(current.bullets[:1])
                    if current.bullets
                    else None
                )

                projects.append(current)

            current = project
            continue

        if current:
            current.bullets.append(remove_bullet(line))

    if current:
        current.description = (
            " ".join(current.bullets[:1])
            if current.bullets
            else None
        )

        projects.append(current)

    return projects


def parse_experience_heading(
    line: str,
) -> tuple[str, str | None, str | None, str | None] | None:
    """
    Parse experience heading.

    Example:

    Research Intern — Speech Processing Jun 2026 – Present

    Returns:

    title
    company
    start_date
    end_date
    """

    line = clean_line(line)

    start_date, end_date = extract_date_range(line)

    line_without_dates = remove_date_range(line)

    if " - " in line_without_dates:
        title, company = line_without_dates.split(" - ", 1)

        return (
            clean_line(title),
            clean_line(company),
            start_date,
            end_date,
        )

    if "—" in line_without_dates:
        title, possible_company = line_without_dates.split("—", 1)

        if any(
            marker in possible_company
            for marker in (
                "VISWAM.AI",
                "EduSkills",
                "Edunet",
                "Foundation",
            )
        ):
            return (
                clean_line(title),
                clean_line(possible_company),
                start_date,
                end_date,
            )

    return (
        line_without_dates,
        None,
        start_date,
        end_date,
    )


def parse_experience(section_text: str) -> list[Experience]:
    """Parse internship/work experience."""

    lines = [
        clean_line(line)
        for line in section_text.splitlines()
        if clean_line(line)
    ]

    experiences: list[Experience] = []
    current: Experience | None = None
    pending_title: str | None = None

    for line in lines:
        line_without_bullet = remove_bullet(line)
        has_date = bool(DATE_PATTERN.search(line_without_bullet))

        if has_date:
            if current:
                experiences.append(current)

            (
                job_title,
                company,
                start_date,
                end_date,
            ) = parse_experience_heading(line_without_bullet)

            current = Experience(
                job_title=pending_title or job_title,
                company=company,
                start_date=start_date,
                end_date=end_date,
            )
            pending_title = None

            continue

        if current is None:
            pending_title = line_without_bullet
            continue

        if current.company is None:
            current.company, current.location = split_company_location(
                line_without_bullet
            )
        else:
            current.bullets.append(line_without_bullet)

    if current:
        experiences.append(current)

    return experiences


def parse_education(section_text: str) -> list[Education]:
    """Parse education information."""

    lines = [
        clean_line(line)
        for line in section_text.splitlines()
        if clean_line(line)
    ]

    education: list[Education] = []

    current: Education | None = None

    for line in lines:
        # Degree line
        if re.match(
            r"^(B\.Tech|M\.Tech|B\.E\.|M\.E\.|"
            r"Bachelor|Master|Ph\.D)",
            line,
            re.IGNORECASE,
        ):
            if current:
                education.append(current)

            start_date, end_date = extract_date_range(line)

            # Handle "Expected Oct 2027" before removing standalone years.
            expected_match = re.search(
                r"Expected\s+"
                r"((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
                r"\s+\d{4})",
                line,
                re.IGNORECASE,
            )

            degree = remove_date_range(line)

            current = Education(
                degree=degree,
                start_date=start_date,
                end_date=end_date,
            )

            if expected_match:
                current.expected_graduation = expected_match.group(1)
                current.degree = re.sub(
                    r"\s+Expected\s+"
                    r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
                    r"(?:\s+\d{4})?$",
                    "",
                    current.degree,
                    flags=re.IGNORECASE,
                ).strip()

            continue

        if not current:
            continue

        cgpa_match = re.search(
            r"(?:CGPA|GPA)\s*:\s*([0-9.]+)",
            line,
            re.IGNORECASE,
        )

        # Institution and grade may share one extracted PDF line.
        if current.institution is None:
            if cgpa_match:
                current.institution = line[: cgpa_match.start()].rstrip(
                    " -—:"
                )
                current.grade = cgpa_match.group(1)
            else:
                current.institution = line
            continue

        # Grade
        if cgpa_match:
            current.grade = cgpa_match.group(1)
            continue

        # Coursework
        if "Relevant Coursework:" in line:
            coursework = line.split(":", 1)[1]

            current.coursework = [
                item.strip()
                for item in coursework.split(",")
                if item.strip()
            ]

    if current:
        education.append(current)

    return education


def parse_certifications(section_text: str) -> list[Certification]:
    """
    Parse certification lines.

    Example:

    Google Cloud Skill Badge — Implement CI/CD Pipelines on Google Cloud
    """

    certifications: list[Certification] = []

    for line in extract_bullets(section_text):
        date_match = re.search(
            r"\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+)?"
            r"(?:19|20)\d{2}\b",
            line,
            re.IGNORECASE,
        )
        date = date_match.group(0) if date_match else None
        if date_match:
            line = clean_line(line[: date_match.start()] + line[date_match.end() :])

        if "—" in line:
            issuer, name = line.split("—", 1)

            issuer = issuer.strip()
            name = name.strip()

            certifications.append(
                Certification(
                    name=name,
                    issuer=issuer,
                    date=date,
                )
            )
        else:
            certifications.append(
                Certification(
                    name=line,
                    date=date,
                )
            )

    return certifications


def parse_certifications_and_achievements(
    section_text: str,
) -> tuple[list[Certification], list[str]]:
    """
    Separate certification-like entries from achievements.
    """

    certifications: list[Certification] = []
    achievements: list[str] = []

    certification_keywords = (
        "certification",
        "skill badge",
        "internship certification",
        "credential",
    )

    for line in extract_bullets(section_text):
        lowered = line.lower()

        is_achievement = any(
            keyword in lowered
            for keyword in ("winner", "award", "honor", "hackathon", "ranked")
        )

        if not is_achievement and any(
            keyword in lowered
            for keyword in certification_keywords
        ):
            date_match = re.search(
                r"\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+)?"
                r"(?:19|20)\d{2}\b",
                line,
                re.IGNORECASE,
            )
            date = date_match.group(0) if date_match else None
            if date_match:
                line = clean_line(
                    line[: date_match.start()] + line[date_match.end() :]
                )

            if "—" in line:
                issuer, name = line.split("—", 1)

                certifications.append(
                    Certification(
                        name=name.strip(),
                        issuer=issuer.strip(),
                        date=date,
                    )
                )
            else:
                    certifications.append(Certification(name=line, date=date))

        else:
            achievements.append(line)

    return certifications, achievements


def parse_leadership(section_text: str) -> list[str]:
    """Parse leadership and extracurricular entries."""

    return extract_bullets(section_text)


def parse_resume(text: str) -> ResumeProfile:
    """
    Convert raw resume text into a structured ResumeProfile.
    """

    sections = split_into_sections(text)

    certifications, achievements = (
        parse_certifications_and_achievements(
            sections.get("certifications", "")
        )
    )

    achievements.extend(
        parse_leadership(sections.get("achievements", ""))
    )

    return ResumeProfile(
        contact=extract_contact_info(text),

        summary=sections.get("summary"),

        skills=parse_skills(
            sections.get("skills", "")
        ),

        projects=parse_projects(
            sections.get("projects", "")
        ),

        experience=parse_experience(
            sections.get("experience", "")
        ),

        education=parse_education(
            sections.get("education", "")
        ),

        certifications=certifications,

        achievements=achievements,

        leadership=parse_leadership(
            sections.get("leadership", "")
        ),
    )