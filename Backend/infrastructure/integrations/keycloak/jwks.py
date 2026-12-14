"""JWKS fetching with in-memory caching and automatic key rotation support."""

from __future__ import annotations

from typing import Any

import httpx
from jwt import PyJWKClient, PyJWKClientError

_CACHE: dict[str, Any] = {}


class JWKSManager:
    """Thread-safe wrapper around PyJWKClient with TTL-based key caching."""

    def __init__(self, jwks_url: str, cache_ttl: int = 3600) -> None:
        self._jwks_url = jwks_url
        self._cache_ttl = cache_ttl
        self._client = PyJWKClient(jwks_url, cache_keys=True, lifespan=cache_ttl)

    def get_signing_key(self, token: str) -> Any:
        """Return the signing key matching the JWT kid claim."""
        return self._client.get_signing_key_from_jwt(token)

    def refresh(self) -> None:
        """Force refresh the JWKS cache."""
        self._client = PyJWKClient(
            self._jwks_url, cache_keys=True, lifespan=self._cache_ttl
        )

    def is_reachable(self) -> bool:
        """Liveness probe — checks whether the JWKS endpoint responds."""
        try:
            with httpx.Client(timeout=3.0) as client:
                response = client.get(self._jwks_url)
                return response.status_code == 200
        except Exception:
            return False
