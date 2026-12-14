"""Staging settings — mirrors production but with Swagger UI exposed for QA."""

from .production import *  # noqa: F401, F403
from .production import env

# Allow staging CORS origins
CORS_ALLOWED_ORIGINS = env.list(
    "CORS_ALLOWED_ORIGINS",
    default=["https://staging.example.com"],
)

# Expose Swagger UI in staging for QA
SPECTACULAR_SETTINGS = {  # type: ignore[assignment]  # noqa: F405
    **SPECTACULAR_SETTINGS,  # noqa: F405
    "SERVE_INCLUDE_SCHEMA": True,
}
