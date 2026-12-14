"""Authentication views — /auth/me and supporting endpoints."""

from __future__ import annotations

from typing import Any

from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.responses import success_response
from apps.users.serializers import UserSerializer


class MeView(APIView):
    """
    GET /auth/me

    Returns the full identity of the authenticated caller:
    profile, Keycloak roles, client roles, groups, scopes, and raw token claims.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Current user identity",
        description=(
            "Returns the authenticated user's profile together with "
            "their Keycloak realm roles, client roles, groups, and scopes."
        ),
        responses={
            200: OpenApiResponse(description="Identity payload"),
            401: OpenApiResponse(description="Missing or invalid JWT"),
        },
        tags=["Authentication"],
    )
    def get(self, request: Request) -> Response:
        user = request.user
        token_payload: dict[str, Any] = request.auth or {}

        data = {
            "authenticated": True,
            "user": UserSerializer(user).data,
            "token_claims": {
                "sub": token_payload.get("sub"),
                "iss": token_payload.get("iss"),
                "aud": token_payload.get("aud"),
                "exp": token_payload.get("exp"),
                "iat": token_payload.get("iat"),
                "jti": token_payload.get("jti"),
                "scope": token_payload.get("scope"),
            },
        }
        return success_response(data)


class TokenVerifyView(APIView):
    """
    POST /auth/verify

    Validates a token and returns 200 OK if valid, 401 otherwise.
    Useful for gateway-level pre-auth checks.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Verify token",
        responses={
            200: OpenApiResponse(description="Token is valid"),
            401: OpenApiResponse(description="Token is invalid or expired"),
        },
        tags=["Authentication"],
    )
    def post(self, request: Request) -> Response:
        return success_response({"valid": True})
