"""Validation for images attached to a turn (diagrams / whiteboard photos)."""

from __future__ import annotations

import base64
import binascii

from .schemas import Attachment

MAX_IMAGE_BYTES = int(2.5 * 1024 * 1024)
ATTACHED_SUFFIX = " [diagram attached]"

_MAGIC = {
    "image/png": lambda b: b.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/jpeg": lambda b: b.startswith(b"\xff\xd8\xff"),
    "image/webp": lambda b: b[:4] == b"RIFF" and b[8:12] == b"WEBP",
}


class AttachmentError(ValueError):
    pass


def decode(att: Attachment) -> bytes:
    try:
        data = base64.b64decode(att.data_base64, validate=True)
    except (binascii.Error, ValueError) as e:
        raise AttachmentError("Attachment isn't valid base64.") from e
    if len(data) > MAX_IMAGE_BYTES:
        raise AttachmentError("Images must be 2.5 MB or smaller.")
    if not _MAGIC[att.media_type](data):
        raise AttachmentError(f"The file doesn't look like a {att.media_type.split('/')[1].upper()} image.")
    return data


def to_images(attachments: list[Attachment] | None) -> list[dict]:
    """Validated provider-neutral image dicts: [{"media_type", "data"}] (data stays base64)."""
    out = []
    for att in attachments or []:
        decode(att)
        out.append({"media_type": att.media_type, "data": att.data_base64})
    return out
