"""General-purpose helpers shared across the application."""

from __future__ import annotations

import re
import unicodedata
import uuid
from typing import Any


def generate_uuid() -> str:
    return str(uuid.uuid4())


def slugify(value: str, allow_unicode: bool = False) -> str:
    """Django-compatible slugify that doesn't import Django."""
    if allow_unicode:
        value = unicodedata.normalize("NFKC", value)
    else:
        value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^\w\s-]", "", value.lower())
    return re.sub(r"[-\s]+", "-", value).strip("-_")


def mask_sensitive(value: str, visible: int = 4) -> str:
    """Return a masked version of a sensitive string, e.g. API key."""
    if len(value) <= visible:
        return "****"
    return "*" * (len(value) - visible) + value[-visible:]


def deep_merge(base: dict[str, Any], override: dict[str, Any]) -> dict[str, Any]:
    """Recursively merge override into base (override wins on conflicts)."""
    result = dict(base)
    for key, value in override.items():
        if key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result


def extract_bearer_token(authorization_header: str) -> str | None:
    """Return the token from 'Bearer <token>' or None."""
    if authorization_header and authorization_header.startswith("Bearer "):
        token = authorization_header[7:].strip()
        return token if token else None
    return None
