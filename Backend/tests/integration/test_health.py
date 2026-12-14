"""Integration tests for health endpoints."""

import pytest


@pytest.mark.integration
class TestHealthEndpoints:
    def test_liveness_returns_200(self, client):
        response = client.get("/health/live/")
        assert response.status_code == 200
        assert response.json()["status"] == "alive"

    def test_readiness_with_sqlite(self, client):
        """SQLite is always reachable in tests."""
        response = client.get("/health/ready/")
        assert response.status_code == 200
        assert response.json()["status"] == "ready"

    def test_full_health_returns_status(self, client):
        response = client.get("/health/")
        assert response.status_code in (200, 503)
        data = response.json()
        assert "status" in data
        assert "checks" in data
        assert "database" in data["checks"]

    def test_health_requires_no_auth(self, api_client):
        """Health endpoints must be reachable without a token."""
        response = api_client.get("/health/live/")
        assert response.status_code == 200
