"""
Health check endpoints.

/health/         — full status including dependencies
/health/live/    — liveness probe (always 200 if the process is running)
/health/ready/   — readiness probe (checks DB + optional Redis)
"""

from __future__ import annotations

import time

from django.db import connections
from django.db.utils import OperationalError
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView


def _check_database() -> dict[str, object]:
    start = time.perf_counter()
    try:
        conn = connections["default"]
        conn.ensure_connection()
        latency = round((time.perf_counter() - start) * 1000, 2)
        return {"status": "ok", "latency_ms": latency}
    except OperationalError as exc:
        return {"status": "error", "error": str(exc)}


def _check_redis() -> dict[str, object]:
    try:
        from django.core.cache import cache

        start = time.perf_counter()
        cache.set("__health__", "1", timeout=5)
        val = cache.get("__health__")
        latency = round((time.perf_counter() - start) * 1000, 2)
        return {"status": "ok" if val == "1" else "degraded", "latency_ms": latency}
    except Exception as exc:
        return {"status": "unavailable", "error": str(exc)}


def _check_keycloak() -> dict[str, object]:
    try:
        from infrastructure.integrations.keycloak.jwks import JWKSManager
        from django.conf import settings

        manager = JWKSManager(settings.KEYCLOAK_JWKS_URL)
        reachable = manager.is_reachable()
        return {"status": "ok" if reachable else "unreachable"}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}


class HealthView(APIView):
    """Full health status with dependency checks."""

    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        summary="Full health status",
        responses={200: OpenApiResponse(description="All systems healthy"), 503: OpenApiResponse(description="One or more systems unhealthy")},
        tags=["Health"],
    )
    def get(self, request: Request) -> Response:
        db = _check_database()
        redis = _check_redis()
        keycloak = _check_keycloak()

        checks = {"database": db, "redis": redis, "keycloak": keycloak}
        is_healthy = all(c.get("status") in ("ok", "unavailable") for c in checks.values())
        overall = "healthy" if is_healthy else "degraded"
        http_status = status.HTTP_200_OK if is_healthy else status.HTTP_503_SERVICE_UNAVAILABLE

        return Response(
            {
                "status": overall,
                "checks": checks,
            },
            status=http_status,
        )


class LivenessView(APIView):
    """
    Kubernetes liveness probe.
    Returns 200 if the process is running and Django is importable.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        summary="Liveness probe",
        responses={200: OpenApiResponse(description="Process alive")},
        tags=["Health"],
    )
    def get(self, request: Request) -> Response:
        return Response({"status": "alive"})


class ReadinessView(APIView):
    """
    Kubernetes readiness probe.
    Returns 200 only when the database is reachable.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        summary="Readiness probe",
        responses={
            200: OpenApiResponse(description="Ready to serve traffic"),
            503: OpenApiResponse(description="Not ready"),
        },
        tags=["Health"],
    )
    def get(self, request: Request) -> Response:
        db = _check_database()
        if db["status"] == "ok":
            return Response({"status": "ready"})
        return Response({"status": "not_ready", "database": db}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
