"""Class-based view mixins for declarative RBAC."""

from __future__ import annotations

from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response


class RoleRequiredMixin:
    """
    CBV mixin — override `required_roles` on the view class.

    Example::

        class AdminView(RoleRequiredMixin, APIView):
            required_roles = ["admin"]
    """

    required_roles: list[str] = []

    def check_permissions(self, request: Request) -> None:
        super().check_permissions(request)  # type: ignore[misc]
        if not self.required_roles:
            return
        if not request.user or not request.user.is_authenticated:
            self.permission_denied(request)
        if request.user.is_superuser:
            return
        user_roles = set(getattr(request.user, "realm_roles", []))
        if not user_roles.intersection(self.required_roles):
            self.permission_denied(
                request,
                message=f"Required role(s): {', '.join(self.required_roles)}.",
                code="authorization_error",
            )
