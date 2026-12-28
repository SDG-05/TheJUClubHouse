"""Reusable input, URL, and image upload validators for club endpoints."""

from pathlib import Path
import re
from urllib.parse import urlparse

from PIL import Image, UnidentifiedImageError
from rest_framework import serializers


MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024  # 2 MB
ALLOWED_LOGO_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_LOGO_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_URL_SCHEMES = {"http", "https"}

_CONTROL_CHARS_SINGLE_LINE = re.compile(r"[\x00-\x1f\x7f]")
_CONTROL_CHARS_MULTILINE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def sanitize_plain_text(value: str, *, allow_newlines: bool = False) -> str:
    """Strip control characters (including null bytes) and surrounding whitespace."""
    if not isinstance(value, str):
        raise serializers.ValidationError("Expected a text value.")
    pattern = _CONTROL_CHARS_MULTILINE if allow_newlines else _CONTROL_CHARS_SINGLE_LINE
    cleaned = pattern.sub("", value).strip()
    return cleaned


def validate_safe_url(value: str) -> str:
    """Allow only http/https URLs with a valid network location."""
    if value in ("", None):
        return ""
    cleaned = sanitize_plain_text(value)
    if not cleaned:
        return ""
    if len(cleaned) > 500:
        raise serializers.ValidationError("URL must be 500 characters or fewer.")
    parsed = urlparse(cleaned)
    if parsed.scheme.lower() not in ALLOWED_URL_SCHEMES or not parsed.netloc:
        raise serializers.ValidationError(
            "URL must use http:// or https:// and include a valid host."
        )
    if any(ch.isspace() for ch in cleaned):
        raise serializers.ValidationError("URL must not contain whitespace.")
    return cleaned


def validate_logo_image(file_obj):
    """Validate uploaded club logo extension, content type, size, and image integrity."""
    if file_obj is None:
        return file_obj

    ext = Path(getattr(file_obj, "name", "")).suffix.lower()
    if ext not in ALLOWED_LOGO_EXTENSIONS:
        raise serializers.ValidationError(
            "Unsupported image extension. Allowed formats: JPG, JPEG, PNG, WebP."
        )

    content_type = getattr(file_obj, "content_type", "")
    if content_type and content_type.lower() not in ALLOWED_LOGO_CONTENT_TYPES:
        raise serializers.ValidationError(
            "Unsupported image content type. Allowed types: image/jpeg, image/png, image/webp."
        )

    size = getattr(file_obj, "size", 0)
    if size > MAX_LOGO_SIZE_BYTES:
        raise serializers.ValidationError("Logo file size must not exceed 2 MB.")

    try:
        position = file_obj.tell()
    except (AttributeError, OSError):
        position = 0

    try:
        with Image.open(file_obj) as img:
            img_format = (img.format or "").upper()
            if img_format not in ALLOWED_PIL_FORMATS:
                raise serializers.ValidationError(
                    "Uploaded file is not a valid JPEG, PNG, or WebP image."
                )
            img.verify()
    except (UnidentifiedImageError, OSError, ValueError):
        raise serializers.ValidationError("Uploaded file is not a valid image.")
    finally:
        try:
            file_obj.seek(position)
        except (AttributeError, OSError):
            pass

    return file_obj
