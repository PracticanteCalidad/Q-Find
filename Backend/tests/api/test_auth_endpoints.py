"""API tests for /auth/me and /auth/verify endpoints."""

from __future__ import annotations

import pytest


@pytest.mark.api
class TestMeEndpoint:
    url = "/api/v1/auth/me/"

    def test_requires_authentication(self, api_client):
        response = api_client.get(self.url)
        assert response.status_code == 401

    def test_returns_user_identity(self, auth_api_client):
        response = auth_api_client.get(self.url)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["authenticated"] is True
        assert "user" in data["data"]
        assert "email" in data["data"]["user"]
        assert "realm_roles" in data["data"]["user"]
        assert "client_roles" in data["data"]["user"]
        assert "groups_list" in data["data"]["user"]
        assert "scopes" in data["data"]["user"]
        assert "token_claims" in data["data"]

    def test_invalid_token_returns_401(self, api_client):
        api_client.credentials(HTTP_AUTHORIZATION="Bearer invalid.token.here")
        response = api_client.get(self.url)
        assert response.status_code == 401

    def test_expired_token_returns_401(self, api_client, expired_jwt, rsa_public_key, mocker):
        from unittest.mock import MagicMock

        mock_key = MagicMock()
        mock_key.key = rsa_public_key
        mocker.patch(
            "apps.authentication.backends._get_jwks_manager",
            return_value=MagicMock(get_signing_key=lambda token: mock_key),
        )
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {expired_jwt}")
        response = api_client.get(self.url)
        assert response.status_code == 401
        assert "expired" in response.json()["error"]["message"].lower()


@pytest.mark.api
class TestTokenVerifyEndpoint:
    url = "/api/v1/auth/verify/"

    def test_valid_token_returns_200(self, auth_api_client):
        response = auth_api_client.post(self.url)
        assert response.status_code == 200
        assert response.json()["data"]["valid"] is True

    def test_no_token_returns_401(self, api_client):
        response = api_client.post(self.url)
        assert response.status_code == 401
