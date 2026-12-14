"""
Global pytest fixtures.

JWT helpers generate a real RS256 signed token using a freshly generated
in-memory key pair so tests never need a running Keycloak instance.
"""

from __future__ import annotations

import time
import uuid
from typing import Any

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from django.test import Client
from rest_framework.test import APIClient

from tests.factories.user_factory import UserFactory


# ── RSA key pair for JWT fixtures ─────────────────────────────────────────────

@pytest.fixture(scope="session")
def rsa_private_key():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


@pytest.fixture(scope="session")
def rsa_public_key(rsa_private_key):
    return rsa_private_key.public_key()


@pytest.fixture(scope="session")
def private_key_pem(rsa_private_key):
    return rsa_private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.TraditionalOpenSSL,
        encryption_algorithm=serialization.NoEncryption(),
    )


# ── JWT token factory ─────────────────────────────────────────────────────────

@pytest.fixture
def make_jwt(rsa_private_key, settings):
    """
    Returns a callable that generates a signed JWT.

    Usage::

        token = make_jwt(email="admin@test.com", realm_roles=["admin"])
    """
    import jwt

    def _make(
        sub: str | None = None,
        email: str = "test@example.com",
        preferred_username: str = "testuser",
        given_name: str = "Test",
        family_name: str = "User",
        realm_roles: list[str] | None = None,
        client_roles: dict[str, list[str]] | None = None,
        groups: list[str] | None = None,
        scope: str = "openid profile email",
        exp_offset: int = 3600,
        **extra: Any,
    ) -> str:
        now = int(time.time())
        payload: dict[str, Any] = {
            "sub": sub or str(uuid.uuid4()),
            "email": email,
            "preferred_username": preferred_username,
            "given_name": given_name,
            "family_name": family_name,
            "iss": settings.KEYCLOAK_ISSUER,
            "aud": settings.KEYCLOAK_AUDIENCE or settings.KEYCLOAK_CLIENT_ID,
            "iat": now,
            "exp": now + exp_offset,
            "jti": str(uuid.uuid4()),
            "scope": scope,
            "realm_access": {"roles": realm_roles or ["default-roles-test"]},
            "resource_access": {
                settings.KEYCLOAK_CLIENT_ID: {
                    "roles": (client_roles or {}).get(settings.KEYCLOAK_CLIENT_ID, [])
                }
            },
            "groups": groups or [],
            **extra,
        }
        return jwt.encode(payload, rsa_private_key, algorithm="RS256")

    return _make


@pytest.fixture
def expired_jwt(make_jwt):
    return make_jwt(exp_offset=-1)


# ── API client fixtures ───────────────────────────────────────────────────────

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def auth_api_client(api_client, make_jwt, rsa_public_key, mocker):
    """
    APIClient pre-authenticated with a valid JWT.
    The JWKS endpoint is mocked so no Keycloak needed.
    """
    _mock_jwks(mocker, rsa_public_key)
    token = make_jwt()
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return api_client


@pytest.fixture
def admin_api_client(api_client, make_jwt, rsa_public_key, mocker):
    _mock_jwks(mocker, rsa_public_key)
    token = make_jwt(realm_roles=["admin", "default-roles-test"])
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return api_client


def _mock_jwks(mocker, public_key):
    """Patch PyJWKClient so it returns the test public key without network calls."""
    from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
    from unittest.mock import MagicMock

    mock_key = MagicMock()
    mock_key.key = public_key

    mocker.patch(
        "apps.authentication.backends._get_jwks_manager",
        return_value=MagicMock(get_signing_key=lambda token: mock_key),
    )


# ── DB fixtures ───────────────────────────────────────────────────────────────

@pytest.fixture
def user(db):
    return UserFactory()


@pytest.fixture
def admin_user(db):
    return UserFactory(realm_roles=["admin", "default-roles-test"])
