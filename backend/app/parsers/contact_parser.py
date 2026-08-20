import re

from app.schemas.resume import ContactInfo


EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
)

PHONE_PATTERN = re.compile(
    r"(?:\+91[\s-]?)?[6-9]\d{9}"
)

LINKEDIN_PATTERN = re.compile(
    r"(?:https?://)?(?:www\.)?linkedin\.com/[^\s•|]+",
    re.IGNORECASE,
)

GITHUB_PATTERN = re.compile(
    r"(?:https?://)?(?:www\.)?github\.com/[^\s•|]+",
    re.IGNORECASE,
)


def extract_contact_info(text: str) -> ContactInfo:
    """Extract contact information from the resume header."""

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    name = lines[0] if lines else None

    email_match = EMAIL_PATTERN.search(text)
    phone_match = PHONE_PATTERN.search(text)
    linkedin_match = LINKEDIN_PATTERN.search(text)
    github_match = GITHUB_PATTERN.search(text)

    location = None

    # Contact details belong to the header. Inspect only lines containing a
    # phone or email, then select a remaining separator-delimited value.
    for line in lines[:6]:
        if not (EMAIL_PATTERN.search(line) or PHONE_PATTERN.search(line)):
            continue

        parts = [part.strip() for part in re.split(r"[•|·]+", line)]
        candidates = []
        for part in parts:
            if not part or EMAIL_PATTERN.search(part) or PHONE_PATTERN.search(part):
                continue
            if LINKEDIN_PATTERN.search(part) or GITHUB_PATTERN.search(part):
                continue
            candidates.append(part)

        if candidates:
            location = candidates[-1]
            break

    return ContactInfo(
        name=name,
        email=(
            email_match.group(0)
            if email_match
            else None
        ),
        phone=(
            phone_match.group(0)
            if phone_match
            else None
        ),
        location=location,
        linkedin=(
            linkedin_match.group(0)
            if linkedin_match
            else None
        ),
        github=(
            github_match.group(0)
            if github_match
            else None
        ),
    )