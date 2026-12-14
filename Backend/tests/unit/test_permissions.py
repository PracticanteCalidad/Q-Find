"""Unit tests for RBAC permission classes and decorators."""

from __future__ import annotations

import pytest
from unittest.mock import MagicMock

from apps.permissions.permissions import (
    RequireAllRoles,
    RequireAnyRole,
    RequireClientRole,
    RequireGroup,
    RequirePermission,
    RequireRole,
)


def _make_request(
    realm_roles: list[str] | None = None,
    client_roles: dict | None = None,
    groups: list[str] | None = None,
    scopes: list[str] | None = None,
    is_authenticated: bool = True,
    is_superuser: bool = False,
) -> MagicMock:
    user = MagicMock()
    user.is_authenticated = is_authenticated
    user.is_superuser = is_superuser
    user.realm_roles = realm_roles or []
    user.client_roles = client_roles or {}
    user.groups_list = groups or []
    user.scopes = scopes or []
    user.has_perm = lambda p: p in (scopes or [])

    request = MagicMock()
    request.user = user
    return request


@pytest.mark.unit
class TestRequireRole:
    def test_allows_user_with_role(self):
        perm = RequireRole("admin")
        request = _make_request(realm_roles=["admin", "user"])
        assert perm.has_permission(request, MagicMock()) is True

    def test_denies_user_without_role(self):
        perm = RequireRole("admin")
        request = _make_request(realm_roles=["user"])
        assert perm.has_permission(request, MagicMock()) is False

    def test_allows_superuser_always(self):
        perm = RequireRole("admin")
        request = _make_request(realm_roles=[], is_superuser=True)
        assert perm.has_permission(request, MagicMock()) is True

    def test_denies_unauthenticated(self):
        perm = RequireRole("admin")
        request = _make_request(is_authenticated=False)
        assert perm.has_permission(request, MagicMock()) is False

    def test_or_semantics_multiple_roles(self):
        perm = RequireAnyRole("admin", "manager")
        request = _make_request(realm_roles=["manager"])
        assert perm.has_permission(request, MagicMock()) is True


@pytest.mark.unit
class TestRequireAllRoles:
    def test_denies_when_missing_one_role(self):
        perm = RequireAllRoles("admin", "manager")
        request = _make_request(realm_roles=["admin"])
        assert perm.has_permission(request, MagicMock()) is False

    def test_allows_when_all_roles_present(self):
        perm = RequireAllRoles("admin", "manager")
        request = _make_request(realm_roles=["admin", "manager", "user"])
        assert perm.has_permission(request, MagicMock()) is True


@pytest.mark.unit
class TestRequireClientRole:
    def test_allows_with_client_role(self):
        perm = RequireClientRole("my-client", "read")
        request = _make_request(client_roles={"my-client": ["read", "write"]})
        assert perm.has_permission(request, MagicMock()) is True

    def test_denies_wrong_client(self):
        perm = RequireClientRole("other-client", "read")
        request = _make_request(client_roles={"my-client": ["read"]})
        assert perm.has_permission(request, MagicMock()) is False


@pytest.mark.unit
class TestRequirePermission:
    def test_allows_via_scope(self):
        perm = RequirePermission("users.read")
        request = _make_request(scopes=["users.read", "users.write"])
        assert perm.has_permission(request, MagicMock()) is True

    def test_denies_without_scope(self):
        perm = RequirePermission("users.admin")
        request = _make_request(scopes=["users.read"])
        assert perm.has_permission(request, MagicMock()) is False


@pytest.mark.unit
class TestRequireGroup:
    def test_allows_group_member(self):
        perm = RequireGroup("finance")
        request = _make_request(groups=["finance", "staff"])
        assert perm.has_permission(request, MagicMock()) is True

    def test_denies_non_member(self):
        perm = RequireGroup("finance")
        request = _make_request(groups=["staff"])
        assert perm.has_permission(request, MagicMock()) is False
