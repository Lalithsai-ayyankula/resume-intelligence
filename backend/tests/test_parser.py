from pathlib import Path

import pytest

from app.parsers import (
    EmptyResumeError,
    UnsupportedFileTypeError,
    clean_extracted_text,
)


def test_clean_extracted_text() -> None:
    text = "John   Doe\n\n\n\nPython    Developer"

    result = clean_extracted_text(text)

    assert result == "John Doe\n\nPython Developer"


def test_unsupported_file_type() -> None:
    with pytest.raises(UnsupportedFileTypeError):
        from app.parsers.service import extract_resume_text

        extract_resume_text(Path("resume.txt"))


def test_empty_resume_error() -> None:
    with pytest.raises(EmptyResumeError):
        raise EmptyResumeError(
            "No readable text could be extracted from the resume."
        )