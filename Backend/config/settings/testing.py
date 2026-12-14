"""Testing settings — fast, isolated, no external dependencies."""

from .base import *  # noqa: F401, F403
from .base import env

DEBUG = False

# Use SQLite for speed
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
        "TEST": {"NAME": ":memory:"},
    }
}

# Bypass password hashing for speed
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]

# Use in-memory cache
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
    }
}

# Disable rate limiting in tests
REST_FRAMEWORK = {  # type: ignore[assignment]  # noqa: F405
    **REST_FRAMEWORK,  # type: ignore[name-defined]  # noqa: F405
    "DEFAULT_THROTTLE_CLASSES": [],
    "DEFAULT_THROTTLE_RATES": {},
}

# Use dummy email backend
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# Mock Keycloak — tests provide their own JWT fixtures
KEYCLOAK_URL = "http://keycloak.test"
KEYCLOAK_REALM = "test-realm"
KEYCLOAK_CLIENT_ID = "test-client"
KEYCLOAK_JWKS_URL = "http://keycloak.test/realms/test-realm/protocol/openid-connect/certs"
KEYCLOAK_ISSUER = "http://keycloak.test/realms/test-realm"
KEYCLOAK_AUDIENCE = "test-client"

# Suppress logging noise in tests
LOGGING = {
    "version": 1,
    "disable_existing_loggers": True,
    "handlers": {"null": {"class": "logging.NullHandler"}},
    "root": {"handlers": ["null"]},
}

# Disable Prometheus in tests to avoid metric collisions
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != "django_prometheus"]  # noqa: F405
MIDDLEWARE = [  # type: ignore[assignment]
    m
    for m in MIDDLEWARE  # noqa: F405
    if "prometheus" not in m.lower()
]
