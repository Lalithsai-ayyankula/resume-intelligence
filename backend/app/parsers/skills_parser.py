import re

from app.schemas.resume import Skills


SKILL_CATEGORY_MAP = {
    "languages": "languages",
    "llms & genai": "llms_genai",
    "llms and genai": "llms_genai",
    "ml & deep learning": "ml_deep_learning",
    "ml and deep learning": "ml_deep_learning",
    "speech & nlp": "speech_nlp",
    "speech and nlp": "speech_nlp",
    "computer vision": "computer_vision",
    "backend & apis": "backend_apis",
    "backend and apis": "backend_apis",
    "frameworks & tools": "frameworks_tools",
    "frameworks and tools": "frameworks_tools",
    "cloud & infra": "cloud_infrastructure",
    "cloud and infra": "cloud_infrastructure",
}


def split_skills(value: str) -> list[str]:
    """
    Split skills while preserving commas inside parentheses.

    Example:
        Image Analysis (HSV, Laplacian, Contrast)

    remains one skill.
    """

    skills: list[str] = []
    current: list[str] = []
    depth = 0

    for char in value:
        if char == "(":
            depth += 1
            current.append(char)

        elif char == ")":
            depth = max(0, depth - 1)
            current.append(char)

        elif char == "," and depth == 0:
            skill = "".join(current).strip()

            if skill:
                skills.append(skill)

            current = []

        else:
            current.append(char)

    final_skill = "".join(current).strip()

    if final_skill:
        skills.append(final_skill)

    return skills


def parse_skills(section_text: str) -> Skills:
    """Parse categorized technical skills."""

    result = Skills()
    current_field: str | None = None

    for line in section_text.splitlines():
        line = line.strip()

        if not line:
            continue

        if ":" not in line:
            if current_field:
                existing = getattr(result, current_field)
                existing.extend(split_skills(line))
            continue

        category, values = line.split(":", 1)

        category = category.strip().lower()
        values = values.strip()

        field_name = SKILL_CATEGORY_MAP.get(category)

        if not field_name:
            current_field = None
            continue

        current_field = field_name
        getattr(result, field_name).extend(split_skills(values))

    return result