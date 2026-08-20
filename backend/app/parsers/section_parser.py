import re


SECTION_ALIASES = {
    "summary": {
        "professional summary",
        "summary",
        "profile",
        "professional profile",
        "objective",
    },
    "skills": {
        "technical skills",
        "skills",
        "technical expertise",
        "core skills",
    },
    "projects": {
        "key projects",
        "projects",
        "personal projects",
        "academic projects",
    },
    "experience": {
        "internship experience",
        "work experience",
        "professional experience",
        "experience",
    },
    "education": {
        "education",
        "academic background",
    },
    "certifications": {
        "certifications",
        "certifications & achievements",
        "certifications and achievements",
    },
    "achievements": {
        "achievements",
        "awards",
        "honors & achievements",
        "honors and achievements",
    },
    "leadership": {
        "leadership & extracurriculars",
        "leadership and extracurriculars",
        "leadership",
        "extracurriculars",
    },
}


def normalize_heading(line: str) -> str:
    """Normalize a possible section heading."""

    line = line.strip().lower()
    line = re.sub(r"[:\-–—]+$", "", line)
    line = re.sub(r"\s+", " ", line)

    return line


def detect_section_heading(line: str) -> str | None:
    """Return the canonical section name if the line is a known heading."""

    normalized = normalize_heading(line)

    for section, aliases in SECTION_ALIASES.items():
        if normalized in aliases:
            return section

    return None


def split_into_sections(text: str) -> dict[str, str]:
    """
    Split resume text into named sections.

    Unknown content before the first recognized heading is ignored.
    """

    sections: dict[str, list[str]] = {}

    current_section: str | None = None

    for line in text.splitlines():
        heading = detect_section_heading(line)

        if heading:
            current_section = heading
            sections.setdefault(current_section, [])
            continue

        if current_section:
            sections[current_section].append(line)

    return {
        section: "\n".join(lines).strip()
        for section, lines in sections.items()
    }