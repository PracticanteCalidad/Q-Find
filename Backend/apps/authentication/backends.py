"""Keycloak JWT authentication for Django REST Framework and Django admin."""

from __future__ import annotations

from typing import Any

import jwt
from django.conf import settings
from jwt import ExpiredSignatureError, InvalidTokenError, PyJWKClientError
from rest_framework import exceptions
from rest_framework.authentication import BaseAuthentication
from rest_framework.request import Request

from apps.users.models import User
from core.utils.helpers import extract_bearer_token
from infrastructure.integrations.keycloak.jwks import JWKSManager

# Module-level JWKS manager — shared across all requests
_jwks_manager: JWKSManager | None = None


def _get_jwks_manager() -> JWKSManager:
    global _jwks_manager  # noqa: PLW0603
    if _jwks_manager is None:
        _jwks_manager = JWKSManager(
            jwks_url=settings.KEYCLOAK_JWKS_URL,
            cache_ttl=settings.KEYCLOAK_JWKS_CACHE_TTL,
        )
    return _jwks_manager


class JWTAuthentication(BaseAuthentication):
    """
    DRF authentication class that validates Keycloak-issued JWT tokens.

    On success returns (user, token_payload). The payload is attached to
    request.auth for downstream use (permissions, logging, etc.).
    """

    def authenticate(self, request: Request) -> tuple[User, dict[str, Any]] | None:
        auth_header = request.META.get("HTTP_AUTHORIZATION", "")
        token = extract_bearer_token(auth_header)
        if not token:
            return None  # No credentials — let other backends or Anonymous handle it

        try:
            payload = self._decode(token)
        except ExpiredSignatureError:
            raise exceptions.AuthenticationFailed("Token has expired.")
        except InvalidTokenError as exc:
            raise exceptions.AuthenticationFailed(f"Invalid token: {exc}")
        except PyJWKClientError:
            raise exceptions.AuthenticationFailed("Unable to verify token signature.")

        user = self._get_or_create_user(payload)
        return user, payload

    def authenticate_header(self, request: Request) -> str:
        return f'Bearer realm="{settings.KEYCLOAK_REALM}"'

    # ── Internal helpers ──────────────────────────────────────────────────────

    def _decode(self, token: str) -> dict[str, Any]:
        manager = _get_jwks_manager()
        signing_key = manager.get_signing_key(token)

        audience = settings.KEYCLOAK_AUDIENCE or settings.KEYCLOAK_CLIENT_ID
        options = {
            "verify_exp": True,
            "verify_aud": bool(audience),
            "verify_iss": True,
        }
        kwargs: dict[str, Any] = {
            "algorithms": [settings.KEYCLOAK_ALGORITHM],
            "issuer": settings.KEYCLOAK_ISSUER,
            "options": options,
        }
        if audience:
            kwargs["audience"] = audience

        return jwt.decode(token, signing_key.key, **kwargs)

    @staticmethod
    def _get_or_create_user(payload: dict[str, Any]) -> User:
        user, _ = User.objects.get_or_create_from_claims(payload)
        return user


class KeycloakAuthBackend:
    """
    Django authentication backend used by the admin login form.
    Validates the token and returns the matching User, or None.
    """

    def authenticate(
        self,
        request: Any,
        token: str | None = None,
        **kwargs: Any,
    ) -> User | None:
        if not token:
            return None
        try:
            payload = JWTAuthentication()._decode(token)
            user, _ = User.objects.get_or_create_from_claims(payload)
            return user if user.is_active else None
        except Exception:
            return None

    def get_user(self, user_id: int) -> User | None:
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None
