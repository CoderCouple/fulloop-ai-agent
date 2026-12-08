"""Resume text extraction (in memory; nothing is written to disk)."""

from __future__ import annotations

import io
import re

from pypdf import PdfReader
from pypdf.errors import PdfReadError

ALLOWED = {".pdf", ".txt", ".md"}


class IngestError(ValueError):
    pass


def extract_text(filename: str, data: bytes, max_chars: int) -> tuple[str, bool]:
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED:
        raise IngestError("Upload a PDF, TXT or MD file.")
    if ext == ".pdf":
        if not data.startswith(b"%PDF"):
            raise IngestError("That file isn't a valid PDF.")
        try:
            reader = PdfReader(io.BytesIO(data))
            text = "\n".join(page.extract_text() or "" for page in reader.pages[:20])
        except PdfReadError as e:
            raise IngestError("Couldn't read that PDF.") from e
    else:
        text = data.decode("utf-8", errors="replace")
    text = clean(text)
    if not text:
        raise IngestError("No text found in the file (scanned PDFs aren't supported yet).")
    return text[:max_chars], len(text) > max_chars


def clean(text: str) -> str:
    text = text.replace("\x00", "")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()
