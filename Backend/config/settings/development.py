"""Development settings — debug-friendly, relaxed security."""

from .base import *  # noqa: F401, F403
from .base import INSTALLED_APPS, MIDDLEWARE, env

DEBUG = True
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

# Allow all hosts locally
ALLOWED_HOSTS = ["*"]

# Relaxed CORS for local frontend development
CORS_ALLOW_ALL_ORIGINS = True

# SQLite by default in development
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",  # type: ignore[name-defined]  # noqa: F405
    }
}

# Dev apps
INSTALLED_APPS += [
    "debug_toolbar",
    "django_extensions",
]

MIDDLEWARE = [
    "debug_toolbar.middleware.DebugToolbarMiddleware",
] + MIDDLEWARE

INTERNAL_IPS = ["127.0.0.1", "::1"]

# Email — print to console
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
