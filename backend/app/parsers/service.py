import re
from pathlib import Path

from app.parsers.docx_parser import extract_text_from_docx
from app.parsers.pdf_parser import extract_text_from_pdf


SUPPORTED_EXTENSIONS = {
    ".pdf",
    ".docx",
}


class UnsupportedFileTypeError(Exception):
    """Raised when an unsupported resume file is uploaded."""


class EmptyResumeError(Exception):
    """Raised when no text can be extracted from a resume."""


def clean_extracted_text(text: str) -> str:
    """
    Normalize extracted resume text.

    Operations:
    - Normalize line endings
    - Remove excessive whitespace
    - Remove excessive blank lines
    - Preserve meaningful line structure
    """

    # Repair common mojibake emitted by PDF font encodings.
    text = (
        text.replace("ΓÇó", "•")
        .replace("ΓÇö", "—")
        .replace("ΓÇô", "–")
        .replace("ΓåÆ", "→")
        .replace("ΓÇÖ", "'")
    )

    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    # Normalize spaces/tabs
    text = re.sub(r"[ \t]+", " ", text)

    # Remove spaces around newlines
    text = re.sub(r" *\n *", "\n", text)

    # Collapse excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()


def extract_resume_text(file_path: str | Path) -> str:
    """
    Extract and clean text from a supported resume file.
    """

    path = Path(file_path)

    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise UnsupportedFileTypeError(
            f"Unsupported file type: {extension}"
        )

    if extension == ".pdf":
        text = extract_text_from_pdf(path)

    elif extension == ".docx":
        text = extract_text_from_docx(path)

    else:
        # Defensive check
        raise UnsupportedFileTypeError(
            f"Unsupported file type: {extension}"
        )

    cleaned_text = clean_extracted_text(text)

    if not cleaned_text:
        raise EmptyResumeError(
            "No readable text could be extracted from the resume."
        )

    return cleaned_text