# Architecture

## Overview

The template follows **Clean Architecture** principles, organizing code into four distinct layers with strict dependency rules: outer layers depend on inner ones, never the reverse.

```
┌─────────────────────────────────────────────────────┐
│              Presentation Layer (DRF Views)          │
│         apps/*/views.py · apps/*/serializers.py      │
├─────────────────────────────────────────────────────┤
│              Application Layer (Services)            │
│         apps/*/services.py · apps/*/repositories.py │
├─────────────────────────────────────────────────────┤
│              Domain Layer (Business Logic)           │
│         apps/*/models.py · core/exceptions/          │
├─────────────────────────────────────────────────────┤
│           Infrastructure Layer (Adapters)            │
│  infrastructure/ · apps/authentication/backends.py   │
└─────────────────────────────────────────────────────┘
```

## Directory Structure

```
.
├── config/                  # Django project: settings, URLs, WSGI/ASGI
│   └── settings/
│       ├── base.py          # Shared settings (all environments)
│       ├── development.py
│       ├── testing.py
│       ├── staging.py
│       └── production.py
│
├── apps/                    # Django applications (business domains)
│   ├── common/              # Shared base models, serializers, pagination
│   ├── users/               # User model & profile API
│   ├── authentication/      # Keycloak JWT authentication
│   ├── health/              # /health, /health/live, /health/ready
│   ├── audit/               # Audit log model + middleware
│   ├── permissions/         # RBAC classes, decorators, mixins
│   └── notifications/       # Email notification service
│
├── core/                    # Framework extensions (no business logic)
│   ├── exceptions/          # Domain exceptions + global DRF handler
│   ├── middleware/          # Correlation IDs, request logging, security headers
│   ├── logging/             # JSON formatter
│   ├── security/            # CSP and header constants
│   └── utils/               # Pure utility functions
│
├── infrastructure/          # External system adapters
│   ├── cache/               # Cache service abstraction
│   ├── email/               # Email backend wrappers
│   ├── storage/             # File storage backends
│   └── integrations/
│       └── keycloak/        # JWKS manager + admin client
│
└── tests/                   # Test suite
    ├── conftest.py          # Global fixtures + JWT helpers
    ├── factories/           # Factory Boy test data factories
    ├── unit/                # Fast, I/O-free unit tests
    ├── integration/         # Tests that hit the database
    └── api/                 # Full-stack API tests
```

## Key Design Decisions

### Custom User Model
`apps/users/User` stores a cached snapshot of the Keycloak identity. It is created/updated on every successful JWT validation so the rest of the application can query user identity from the local DB without a Keycloak round-trip.

### Authentication Flow
1. Frontend sends `Authorization: Bearer <keycloak_jwt>`.
2. `JWTAuthentication.authenticate()` calls the JWKS endpoint (cached) to fetch the signing key.
3. The token is validated: signature, expiry, issuer, audience.
4. `User.objects.get_or_create_from_claims()` upserts the local user record.
5. `request.user` and `request.auth` (the raw payload) are set for downstream use.

### Error Envelope
Every error response follows the same structure, regardless of origin:
```json
{
  "success": false,
  "error": {
    "code": "validation_error",
    "message": "One or more fields failed validation.",
    "details": [{"field": "email", "message": "Enter a valid email."}]
  }
}
```

### Extending to Microservices
Each `apps/*` module is self-contained. To extract a module into its own service:
1. Move `apps/<module>/` to a new repository.
2. Copy the shared `core/` and `infrastructure/` utilities.
3. Point to the same Keycloak realm — authentication is identical.
