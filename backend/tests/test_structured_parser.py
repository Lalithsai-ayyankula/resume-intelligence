from app.parsers.contact_parser import extract_contact_info
from app.parsers.skills_parser import parse_skills
from app.parsers.structured_parser import (
    parse_certifications_and_achievements,
    parse_certifications,
    parse_education,
    parse_experience,
    parse_projects,
    parse_resume,
)
from app.parsers.service import clean_extracted_text


SAMPLE_RESUME = """
AYYANKULA LALITH SAI KUMAR
+91 9030306379 • saiayyankulaa@gmail.com • Kakinada, Andhra Pradesh

PROFESSIONAL SUMMARY
AI/ML Engineer with experience in LLMs, RAG and Speech AI.

TECHNICAL SKILLS
Languages: Python, SQL, Java
LLMs & GenAI: Prompt Engineering, RAG Systems, Fine-tuning
Computer Vision: OpenCV, YOLOv8, FaceNet, Image Analysis (HSV, Laplacian, Contrast)

KEY PROJECTS
Accent-Based Native Language Identification | HuBERT, PyTorch, Scikit-learn, Librosa Jan 2025 – Mar 2025
Speech classification system identifying Indian language accents.

INTERNSHIP EXPERIENCE
Research Intern — Speech Processing Jun 2026 – Present
Language Technologies Research Centre (LTRC), IIIT Hyderabad • On-site
Conducting research in speech processing.

EDUCATION
B.Tech in Computer Science Engineering (AI & ML) Expected Oct 2027
KIET Group of Institutions, JNTUK
CGPA: 7.50
Relevant Coursework: Data Structures & Algorithms, Machine Learning, Deep Learning
"""


def test_contact_parser():
    contact = extract_contact_info(SAMPLE_RESUME)

    assert contact.name == "AYYANKULA LALITH SAI KUMAR"
    assert contact.email == "saiayyankulaa@gmail.com"
    assert contact.phone == "+91 9030306379"
    assert contact.location == "Kakinada, Andhra Pradesh"
    assert contact.linkedin is None
    assert contact.github is None


def test_contact_parser_extracts_profiles_when_present():
    contact = extract_contact_info(
        "A Person\n"
        "+91 9876543210 • person@example.com • Hyderabad\n"
        "https://linkedin.com/in/a-person https://github.com/a-person"
    )

    assert contact.linkedin == "https://linkedin.com/in/a-person"
    assert contact.github == "https://github.com/a-person"


def test_skill_parser_preserves_parentheses():
    skills = parse_skills(
        """
        Computer Vision: OpenCV, YOLOv8, FaceNet, Image Analysis (HSV, Laplacian, Contrast)
        """
    )

    assert "OpenCV" in skills.computer_vision
    assert "YOLOv8" in skills.computer_vision
    assert "FaceNet" in skills.computer_vision

    assert (
        "Image Analysis (HSV, Laplacian, Contrast)"
        in skills.computer_vision
    )


def test_project_parser():
    resume = parse_resume(SAMPLE_RESUME)

    assert len(resume.projects) == 1

    project = resume.projects[0]

    assert (
        project.name
        == "Accent-Based Native Language Identification"
    )

    assert "HuBERT" in project.technologies
    assert "PyTorch" in project.technologies
    assert project.date is None or project.date != ""


def test_experience_parser():
    resume = parse_resume(SAMPLE_RESUME)

    assert len(resume.experience) == 1

    experience = resume.experience[0]

    assert (
        experience.job_title
        == "Research Intern — Speech Processing"
    )

    assert experience.start_date == "Jun 2026"
    assert experience.end_date == "Present"

    assert (
        experience.company
        is not None
    )


def test_education_parser():
    resume = parse_resume(SAMPLE_RESUME)

    assert len(resume.education) == 1

    education = resume.education[0]

    assert (
        education.degree
        == "B.Tech in Computer Science Engineering (AI & ML) Expected Oct 2027"
        or education.degree
        == "B.Tech in Computer Science Engineering (AI & ML)"
    )

    assert (
        education.institution
        == "KIET Group of Institutions, JNTUK"
    )

    assert education.grade == "7.50"
    assert education.expected_graduation == "Oct 2027"

    assert (
        "Machine Learning"
        in education.coursework
    )


def test_pdf_mojibake_is_normalized():
    cleaned = clean_extracted_text(
        "Skills ΓÇó Python ΓÇö AI ΓÇô ML ΓåÆ production"
    )

    assert cleaned == "Skills • Python — AI – ML → production"


def test_real_resume_heading_layouts():
    projects = parse_projects(
        "Accent-Based Native Language Identification | "
        "HuBERT, PyTorch, Librosa Jan 2025 – Mar 2025\n"
        "Speech classification system."
    )
    experience = parse_experience(
        "AI Intern (Summer of AI) — VISWAM.AI (Meta Swecha) "
        "May 2025 – Jul 2025\n"
        "Completed an AI program."
    )
    education = parse_education(
        "B.Tech in Computer Science Engineering (AI & ML) Expected Oct 2027\n"
        "KIET Group of Institutions, JNTUK — CGPA: 7.50"
    )

    assert projects[0].technologies == [
        "HuBERT",
        "PyTorch",
        "Librosa",
    ]
    assert projects[0].date == "Jan 2025 – Mar 2025"
    assert experience[0].company == "VISWAM.AI (Meta Swecha)"
    assert experience[0].location is None
    assert education[0].institution == "KIET Group of Institutions, JNTUK"
    assert education[0].grade == "7.50"
    assert education[0].expected_graduation == "Oct 2027"


def test_experience_location_is_separated_when_present():
    experience = parse_experience(
        "Research Intern — Speech Processing Jun 2026 – Present\n"
        "Language Technologies Research Centre (LTRC), IIIT Hyderabad\n"
        "Built speech models."
    )

    assert experience[0].company == "Language Technologies Research Centre (LTRC)"
    assert experience[0].location == "IIIT Hyderabad"


def test_certification_date_is_extracted():
    certifications = parse_certifications(
        "Google Cloud Skill Badge — Kubernetes Jun 2025"
    )

    assert certifications[0].name == "Kubernetes"
    assert certifications[0].date == "Jun 2025"


def test_certifications_achievements_and_leadership_are_separate():
    certifications, achievements = parse_certifications_and_achievements(
        "Google Cloud Skill Badge — Kubernetes\n"
        "Winner of a university hackathon"
    )
    resume = parse_resume(
        "NAME\n\n"
        "ACHIEVEMENTS\n"
        "• Winner of a university hackathon\n\n"
        "LEADERSHIP & EXTRACURRICULARS\n"
        "• Led the AI club workshop series"
    )

    assert certifications[0].name == "Kubernetes"
    assert achievements == ["Winner of a university hackathon"]
    assert resume.achievements == ["Winner of a university hackathon"]
    assert resume.leadership == ["Led the AI club workshop series"]