"""
Enterprise RBAC permission classes for DRF.

Usage (declarative, on a view):

    class MyView(APIView):
        permission_classes = [IsAuthenticated, RequireRole("admin")]

    class MyView(APIView):
        permission_classes = [IsAuthenticated, RequirePermission("users.read")]

    class MyView(APIView):
        permission_classes = [IsAuthenticated, RequireAnyRole("admin", "manager")]
"""

from __future__ import annotations

from django.conf import settings
from rest_framework import permissions
from rest_framework.request import Request
from rest_framework.views import APIView


class RequireRole(permissions.BasePermission):
    """
    Allow access only to users who hold the specified Keycloak realm role.

    Example::

        permission_classes = [IsAuthenticated, RequireRole("admin")]
    """

    def __init__(self, *roles: str) -> None:
        self.required_roles = set(roles)

    def has_permission(self, request: Request, view: APIView) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        user_roles = set(getattr(request.user, "realm_roles", []))
        if request.user.is_superuser:
            return True
        return bool(self.required_roles & user_roles)

    def __call__(self) -> "RequireRole":
        return self


class RequireAnyRole(RequireRole):
    """Alias for RequireRole (already implements OR semantics)."""


class RequireAllRoles(permissions.BasePermission):
    """Allow access only if the user holds ALL of the specified roles."""

    def __init__(self, *roles: str) -> None:
        self.required_roles = set(roles)

    def has_permission(self, request: Request, view: APIView) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        user_roles = set(getattr(request.user, "realm_roles", []))
        return self.required_roles.issubset(user_roles)

    def __call__(self) -> "RequireAllRoles":
        return self


class RequireClientRole(permissions.BasePermission):
    """Allow access if the user holds a given role for a specific Keycloak client."""

    def __init__(self, client_id: str, *roles: str) -> None:
        self.client_id = client_id
        self.required_roles = set(roles)

    def has_permission(self, request: Request, view: APIView) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        client_roles = getattr(request.user, "client_roles", {})
        user_client_roles = set(client_roles.get(self.client_id, []))
        return bool(self.required_roles & user_client_roles)

    def __call__(self) -> "RequireClientRole":
        return self


class RequirePermission(permissions.BasePermission):
    """
    Allow access if the user has a DRF/Django permission OR carries a
    matching Keycloak scope in their token.

    Example::

        permission_classes = [IsAuthenticated, RequirePermission("users.read")]
    """

    def __init__(self, *perms: str) -> None:
        self.required_perms = set(perms)

    def has_permission(self, request: Request, view: APIView) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        # Check Django model permissions
        for perm in self.required_perms:
            if request.user.has_perm(perm):
                return True
        # Check Keycloak scopes
        user_scopes = set(getattr(request.user, "scopes", []))
        return bool(self.required_perms & user_scopes)

    def __call__(self) -> "RequirePermission":
        return self


class RequireGroup(permissions.BasePermission):
    """Allow access only if the user belongs to the specified Keycloak group."""

    def __init__(self, *groups: str) -> None:
        self.required_groups = set(groups)

    def has_permission(self, request: Request, view: APIView) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        user_groups = set(getattr(request.user, "groups_list", []))
        return bool(self.required_groups & user_groups)

    def __call__(self) -> "RequireGroup":
        return self
