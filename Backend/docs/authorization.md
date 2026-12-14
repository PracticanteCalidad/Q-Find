# Authorization

## Overview

Authorization uses **Keycloak RBAC** with realm roles, client roles, and groups. Every endpoint declares its requirements declaratively via DRF permission classes or decorators.

## Permission Classes (CBV)

```python
from apps.permissions.permissions import RequireRole, RequirePermission, RequireGroup

class AdminOnlyView(APIView):
    permission_classes = [IsAuthenticated, RequireRole("admin")]

class ReportView(APIView):
    permission_classes = [IsAuthenticated, RequirePermission("reports.view")]

class FinanceView(APIView):
    permission_classes = [IsAuthenticated, RequireGroup("finance")]
```

## Decorators (FBV)

```python
from apps.permissions.decorators import require_role, require_permission

@api_view(["GET"])
@require_role("admin")
def admin_dashboard(request): ...

@api_view(["POST"])
@require_permission("users.write")
def create_user(request): ...
```

## Mixin (CBV)

```python
from apps.permissions.mixins import RoleRequiredMixin

class ManagerView(RoleRequiredMixin, APIView):
    required_roles = ["manager", "admin"]  # OR semantics
```

## Available Classes

| Class | Description |
|-------|-------------|
| `RequireRole(*roles)` | User must have at least one of the given realm roles |
| `RequireAllRoles(*roles)` | User must have ALL of the given realm roles |
| `RequireAnyRole(*roles)` | Alias for `RequireRole` |
| `RequireClientRole(client, *roles)` | User must have a role in a specific client |
| `RequirePermission(*perms)` | User must have a Django permission or Keycloak scope |
| `RequireGroup(*groups)` | User must belong to one of the given groups |

## Superuser Override

Django superusers bypass all RBAC checks. This is intentional for break-glass admin access.

## Role Hierarchy (Example)

```
Realm Roles
├── admin          — full access
├── manager        — read/write on managed resources
└── user           — read-only on own resources

Client Roles (django-backend)
├── reports.view   — access to reporting endpoints
└── reports.export — access to data export endpoints
```

## Adding a New Protected Endpoint

```python
# 1. Define the required roles in your view
class InvoiceView(APIView):
    permission_classes = [IsAuthenticated, RequireRole("finance", "admin")]

    def get(self, request):
        ...

# 2. Document it in the OpenAPI schema
@extend_schema(
    tags=["Finance"],
    description="Requires: Realm Role 'finance' or 'admin'",
)
```
