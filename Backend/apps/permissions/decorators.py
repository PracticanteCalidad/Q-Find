"""
Function-based view decorators for RBAC.

Usage::

    @api_view(["GET"])
    @require_role("admin")
    def admin_only(request): ...

    @api_view(["GET"])
    @require_permission("reports.view")
    def report_view(request): ...
"""

from __future__ import annotations

import functools
from collections.abc import Callable
from typing import Any

from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response


def _forbidden(message: str) -> Response:
    return Response(
        {"success": False, "error": {"code": "authorization_error", "message": message}},
        status=status.HTTP_403_FORBIDDEN,
    )


def require_role(*roles: str) -> Callable:
    """Deny access unless the user holds at least one of the given realm roles."""

    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(request: Request, *args: Any, **kwargs: Any) -> Response:
            if not request.user or not request.user.is_authenticated:
                return _forbidden("Authentication required.")
            if request.user.is_superuser:
                return func(request, *args, **kwargs)
            user_roles = set(getattr(request.user, "realm_roles", []))
            if not user_roles.intersection(roles):
                return _forbidden(
                    f"Required role(s): {', '.join(roles)}. "
                    "You do not have permission to perform this action."
                )
            return func(request, *args, **kwargs)

        return wrapper

    return decorator


def require_permission(*perms: str) -> Callable:
    """Deny access unless the user has at least one of the given permissions/scopes."""

    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(request: Request, *args: Any, **kwargs: Any) -> Response:
            if not request.user or not request.user.is_authenticated:
                return _forbidden("Authentication required.")
            if request.user.is_superuser:
                return func(request, *args, **kwargs)
            for perm in perms:
                if request.user.has_perm(perm):
                    return func(request, *args, **kwargs)
            user_scopes = set(getattr(request.user, "scopes", []))
            if user_scopes.intersection(perms):
                return func(request, *args, **kwargs)
            return _forbidden(
                f"Required permission(s): {', '.join(perms)}. "
                "You do not have permission to perform this action."
            )

        return wrapper

    return decorator


def require_group(*groups: str) -> Callable:
    """Deny access unless the user belongs to at least one of the given groups."""

    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(request: Request, *args: Any, **kwargs: Any) -> Response:
            if not request.user or not request.user.is_authenticated:
                return _forbidden("Authentication required.")
            if request.user.is_superuser:
                return func(request, *args, **kwargs)
            user_groups = set(getattr(request.user, "groups_list", []))
            if not user_groups.intersection(groups):
                return _forbidden(
                    f"Required group(s): {', '.join(groups)}. "
                    "You do not have permission to perform this action."
                )
            return func(request, *args, **kwargs)

        return wrapper

    return decorator
