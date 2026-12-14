"""API tests for user endpoints."""

from __future__ import annotations

import pytest


@pytest.mark.api
class TestCurrentUserEndpoint:
    url = "/api/v1/users/me/"

    def test_requires_auth(self, api_client):
        response = api_client.get(self.url)
        assert response.status_code == 401

    def test_returns_current_user(self, auth_api_client):
        response = auth_api_client.get(self.url)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "email" in data["data"]


@pytest.mark.api
class TestErrorResponseFormat:
    """Ensure every error conforms to the standard error envelope."""

    def test_404_format(self, api_client):
        response = api_client.get("/api/v1/nonexistent-endpoint/")
        assert response.status_code == 404
        body = response.json()
        assert body["success"] is False
        assert "error" in body
        assert "code" in body["error"]
        assert "message" in body["error"]
        assert "details" in body["error"]

    def test_401_format(self, api_client):
        response = api_client.get("/api/v1/users/me/")
        body = response.json()
        assert body["success"] is False
        assert body["error"]["code"] == "authentication_error"
