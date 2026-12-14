"""Keycloak Admin / token-exchange HTTP client."""

from __future__ import annotations

import httpx
from django.conf import settings

class KeycloakClient:
    """Minimal Keycloak REST client for token introspection and user info."""

    def __init__(self) -> None:
        self._base = settings.KEYCLOAK_URL
        self._realm = settings.KEYCLOAK_REALM
        self._client_id = settings.KEYCLOAK_CLIENT_ID
        self._client_secret = settings.KEYCLOAK_CLIENT_SECRET

    # ── Token Introspection ───────────────────────────────────────────────────

    def introspect(self, token: str) -> dict[str, object]:
        """Call the Keycloak token introspection endpoint."""
        with httpx.Client(timeout=5.0) as client:
            response = client.post(
                settings.KEYCLOAK_INTROSPECT_URL,
                data={
                    "token": token,
                    "client_id": self._client_id,
                    "client_secret": self._client_secret,
                },
            )
        response.raise_for_status()
        return response.json()

    # ── UserInfo ──────────────────────────────────────────────────────────────

    def userinfo(self, access_token: str) -> dict[str, object]:
        """Fetch user claims from the Keycloak userinfo endpoint."""
        with httpx.Client(timeout=5.0) as client:
            response = client.get(
                settings.KEYCLOAK_USERINFO_URL,
                headers={"Authorization": f"Bearer {access_token}"},
            )
        response.raise_for_status()
        return response.json()

    # ── Health ────────────────────────────────────────────────────────────────

    def is_reachable(self) -> bool:
        try:
            url = f"{self._base}/realms/{self._realm}/.well-known/openid-configuration"
            with httpx.Client(timeout=3.0) as client:
                return client.get(url).status_code == 200
        except Exception:
            return False
