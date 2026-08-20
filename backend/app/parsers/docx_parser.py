from pathlib import Path

from docx import Document


def extract_text_from_docx(file_path: str | Path) -> str:
    """
    Extract text from paragraphs and tables in a DOCX document.

    Args:
        file_path: Path to the DOCX file.

    Returns:
        Extracted text as a single string.
    """

    document = Document(str(file_path))

    sections: list[str] = []

    # Extract normal paragraphs
    for paragraph in document.paragraphs:
        text = paragraph.text.strip()

        if text:
            sections.append(text)

    # Extract table contents
    for table in document.tables:
        for row in table.rows:
            cells = [
                cell.text.strip()
                for cell in row.cells
                if cell.text.strip()
            ]

            if cells:
                sections.append(" | ".join(cells))

    return "\n".join(sections)