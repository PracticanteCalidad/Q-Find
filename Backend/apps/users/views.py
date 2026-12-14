"""User API views."""

from __future__ import annotations

from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.responses import success_response
from apps.permissions.permissions import RequireRole

from .serializers import UserSerializer, UserUpdateSerializer


class CurrentUserView(APIView):
    """Return the authenticated user's full profile."""

    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Get current user",
        description=(
            "Returns the full profile of the authenticated user, "
            "including Keycloak roles, groups, and scopes."
        ),
        responses={200: UserSerializer},
        tags=["Users"],
    )
    def get(self, request: Request) -> Response:
        serializer = UserSerializer(request.user)
        return success_response(serializer.data)


class UserProfileView(RetrieveUpdateAPIView):
    """Retrieve or update the current user's own profile."""

    permission_classes = [IsAuthenticated]
    serializer_class = UserUpdateSerializer
    http_method_names = ["get", "patch"]

    def get_object(self) -> object:
        return self.request.user

    def get_serializer_class(self):  # type: ignore[override]
        if self.request.method == "GET":
            return UserSerializer
        return UserUpdateSerializer

    @extend_schema(tags=["Users"], summary="Get user profile")
    def get(self, request: Request, *args: object, **kwargs: object) -> Response:
        return super().get(request, *args, **kwargs)

    @extend_schema(tags=["Users"], summary="Update user profile")
    def patch(self, request: Request, *args: object, **kwargs: object) -> Response:
        return super().partial_update(request, *args, **kwargs)
