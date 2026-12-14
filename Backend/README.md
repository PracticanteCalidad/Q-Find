# Enterprise Django Backend Template

A production-ready, enterprise-grade Django 5.x backend template with Keycloak authentication, RBAC, structured logging, SQL Server support, and comprehensive test coverage.

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Folder Structure](#folder-structure)
5. [Quick Start](#quick-start)
6. [Docker Setup](#docker-setup)
7. [Environment Variables](#environment-variables)
8. [Keycloak Configuration](#keycloak-configuration)
9. [SQL Server Setup](#sql-server-setup)
10. [Authentication Flow](#authentication-flow)
11. [Authorization](#authorization)
12. [API Documentation](#api-documentation)
13. [Running Tests](#running-tests)
14. [Code Quality](#code-quality)
15. [Deployment](#deployment)
16. [Extending the Template](#extending-the-template)
17. [Troubleshooting](#troubleshooting)

---

## Overview

This template is designed to be the foundation for large-scale enterprise applications. It enforces:

- **Clean Architecture** — strict layer separation, low coupling, high cohesion
- **Security by default** — Keycloak JWT, OWASP Top 10 mitigations, hardened headers
- **Scalability** — async-ready ASGI, Redis caching, Prometheus metrics
- **Maintainability** — type-checked, linted, 90%+ test coverage enforced by CI

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Django 5.x + Django REST Framework |
| Authentication | Keycloak (OIDC / JWT RS256) |
| Database | SQLite (dev) / Microsoft SQL Server (prod) |
| Cache | Redis via django-redis |
| Async serving | uvicorn (ASGI) |
| Sync serving | gunicorn (WSGI) |
| API Docs | drf-spectacular (OpenAPI 3.1) |
| Metrics | django-prometheus |
| Logging | structlog + JSON formatter |
| Testing | pytest + Factory Boy |
| Linting | Black + Ruff + isort + mypy |
| Security scan | Bandit + pip-audit |
| CI/CD | GitHub Actions |

---

## Architecture

See [docs/architecture.md](docs/architecture.md) for a detailed breakdown.

```
Presentation   →   apps/*/views.py, serializers.py
Application    →   apps/*/services.py, repositories.py
Domain         →   apps/*/models.py, core/exceptions/
Infrastructure →   infrastructure/, apps/authentication/
```

---

## Folder Structure

```
.
├── config/            # Django project config (settings, urls, wsgi, asgi)
├── apps/              # Business domain modules
│   ├── common/        # Shared base models, pagination, serializers
│   ├── users/         # User model & profile endpoints
│   ├── authentication/# Keycloak JWT authentication
│   ├── health/        # /health, /health/live, /health/ready
│   ├── audit/         # Audit log + middleware
│   ├── permissions/   # RBAC classes, decorators, mixins
│   └── notifications/ # Email service
├── core/              # Framework extensions (no business logic)
├── infrastructure/    # External adapters (Keycloak, cache, email)
├── tests/             # Test suite (unit, integration, api)
├── docs/              # Extended documentation
├── docker/            # Docker helper configs (prometheus.yml)
├── .github/workflows/ # CI pipeline
├── Dockerfile
├── docker-compose.yml
├── pyproject.toml     # Linting & testing config
├── Makefile           # Developer shortcuts
└── requirements/      # Layered requirements files
```

---

## Quick Start

```bash
# 1. Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # Linux/macOS
.\.venv\Scripts\Activate.ps1     # Windows

# 2. Install development dependencies
pip install -r requirements/development.txt

# 3. Install pre-commit hooks
pre-commit install

# 4. Configure environment
cp .env.example .env
# Edit .env — set SECRET_KEY at minimum

# 5. Apply database migrations
python manage.py migrate

# 6. Start the development server
python manage.py runserver
```

Open:
- API: `http://localhost:8000/api/v1/`
- Swagger UI: `http://localhost:8000/api/v1/docs/`
- Admin: `http://localhost:8000/admin/`
- Health: `http://localhost:8000/health/`

---

## Docker — Build Image

Docker Compose is not used; images are built and pushed to a registry for Kubernetes to pull.

```bash
# Build the production image
docker build -t myregistry.example.com/enterprise-django-backend:<TAG> .

# Push to your registry
docker push myregistry.example.com/enterprise-django-backend:<TAG>
```

---

## Environment Variables

See [`.env.example`](.env.example) for the full reference.

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SECRET_KEY` | Yes | — | Django secret key |
| `DEBUG` | No | `False` | Debug mode |
| `DATABASE_URL` | No | `sqlite:///db.sqlite3` | Database connection URL |
| `KEYCLOAK_URL` | Yes | `http://localhost:8080` | Keycloak server URL |
| `KEYCLOAK_REALM` | Yes | `master` | Keycloak realm |
| `KEYCLOAK_CLIENT_ID` | Yes | `django-backend` | Client ID |
| `KEYCLOAK_CLIENT_SECRET` | Yes (prod) | — | Client secret |
| `REDIS_URL` | No | — | Redis URL (enables Redis cache) |
| `CORS_ALLOWED_ORIGINS` | Yes (prod) | — | Allowed CORS origins |

---

## Keycloak Configuration

1. Create a realm (e.g., `enterprise`).
2. Create a **Confidential** client named `django-backend`.
3. Enable **Standard Flow** and **Service Accounts**.
4. Under **Mappers**, add:
   - Type: `Group Membership`, Token Claim Name: `groups`
5. Under **Roles**, create your realm roles (e.g., `admin`, `manager`).
6. Copy the **Client Secret** to your `.env` as `KEYCLOAK_CLIENT_SECRET`.

See [docs/authentication.md](docs/authentication.md) for the full flow.

---

## SQL Server Setup

Development uses SQLite — no setup required.

For production:

```env
DATABASE_URL=mssql://USER:PASSWORD@HOST:1433/DBNAME?driver=ODBC+Driver+18+for+SQL+Server
```

Install the production requirements:
```bash
pip install -r requirements/production.txt
```

See [docs/database.md](docs/database.md) for details.

---

## Authentication Flow

```
Client → Authorization: Bearer <keycloak_jwt>
Django → validate JWT (JWKS, exp, iss, aud)
       → upsert local User record from claims
       → attach user + payload to request
```

See [docs/authentication.md](docs/authentication.md).

---

## Authorization

```python
# Class-based views
from apps.permissions.permissions import RequireRole, RequirePermission

class AdminView(APIView):
    permission_classes = [IsAuthenticated, RequireRole("admin")]

# Function-based views
from apps.permissions.decorators import require_role

@api_view(["GET"])
@require_role("admin")
def admin_view(request): ...
```

See [docs/authorization.md](docs/authorization.md).

---

## API Documentation

| URL | Interface |
|-----|-----------|
| `/api/v1/docs/` | Swagger UI |
| `/api/v1/redoc/` | ReDoc |
| `/api/v1/schema/` | OpenAPI 3.1 JSON |

---

## Running Tests

```bash
# All tests
make test

# With HTML coverage report
make test-cov

# Unit tests only (fastest)
make test-unit

# API tests only
make test-api
```

Tests use in-memory SQLite and a mock RSA key pair — no external services needed.

Coverage minimum: **90%**

See [docs/testing.md](docs/testing.md).

---

## Code Quality

```bash
make format        # Black + isort + ruff --fix
make lint          # Check only (no modifications)
make typecheck     # mypy
make security-check  # bandit + pip-audit
```

Pre-commit hooks enforce all of the above automatically on every commit.

---

## Deployment (Kubernetes)

Deployment targets Kubernetes exclusively using **Kustomize** overlays:

```
k8s/
├── base/            # namespace, configmap, secret template, deployment,
│                    # service, ingress, hpa, pdb
└── overlays/
    ├── staging/     # 1 replica, staging hostname, DEBUG logging
    └── production/  # 3+ replicas, production HPA (max 20), larger resources
```

```bash
# Deploy to staging
cd k8s/overlays/staging
kustomize edit set image enterprise-django-backend=myregistry.example.com/backend:<TAG>
kustomize build . | kubectl apply -f -

# Deploy to production
cd k8s/overlays/production
kustomize edit set image enterprise-django-backend=myregistry.example.com/backend:<TAG>
kustomize build . | kubectl apply -f -
```

Key features baked in:
- **Zero-downtime deploys** — `maxUnavailable: 0` rolling update
- **Init container** runs `migrate` before any pod serves traffic
- **HPA** scales on CPU (70%) + memory (80%), up to 20 pods in production
- **PDB** keeps ≥1 pod alive during voluntary disruptions
- **Spread constraints** distribute pods across nodes
- **Hardened security context** — non-root, read-only root filesystem, no privilege escalation

For secrets, use Sealed Secrets, External Secrets Operator, or Vault Agent Injector — see [docs/deployment.md](docs/deployment.md).

---

## Extending the Template

## Q-Find

Q-Find is exposed as a read-only API backed by the configured Excel workbook.
Set `QFIND_EXCEL_PATH` to a path accessible to the backend process (or mount it
at that location in a container). The workbook is never sent to the browser.
Set `QFIND_BOT_EXCEL_PATH` to the workbook updated by Bot-Qfind. Its `Equipo`
keys are normalized and joined with the indicators before cards and KPIs are
calculated. The default Bot-Qfind criterion is applied to the API response.

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/assets/dashboard/` | Equipment and validation KPIs |
| `GET /api/v1/assets/?search=&qualification=&validation=&page=` | Paginated equipment search |

Allowed filters are `qualified`, `current`, and `not_qualified` for
`qualification`; and `validated`, `current`, and `not_validated` for
`validation`. These Q-Find consultation endpoints are public; other API
endpoints retain the standard Keycloak authentication.

### Adding a New Domain Module

```bash
python manage.py startapp my_feature apps/my_feature
```

Then:
1. Add `AppConfig` to `apps/my_feature/apps.py`
2. Register in `config/settings/base.py` → `LOCAL_APPS`
3. Add URLs to `config/urls.py`
4. Write tests under `tests/api/test_my_feature.py`

### Future Extension Points

| Feature | Approach |
|---------|----------|
| Async tasks | Add Celery + Redis broker |
| Event messaging | Add pika (RabbitMQ) or aiokafka |
| Object storage | Add boto3 (S3) or azure-storage-blob |
| Multi-tenancy | Add `django-tenant-schemas` or schema-based routing |
| WebSockets | Add Django Channels + channel layers |

---

## Troubleshooting

**`JWT decode error: Token is expired`**
- The token from Keycloak has expired. Request a new one.

**`Unable to verify token signature`**
- Keycloak JWKS endpoint is unreachable. Check `KEYCLOAK_URL` and network access.

**`django.db.OperationalError: no such table`**
- Run `python manage.py migrate`.

**`CORS error in browser`**
- Add your frontend origin to `CORS_ALLOWED_ORIGINS` in `.env`.

**Swagger UI shows 401 on every request**
- Click "Authorize" and paste your Bearer token (without the `Bearer` prefix).

---

## Best Practices

- Never hardcode secrets — use `.env` or Kubernetes Secrets.
- Keep business logic in `services.py`, not in views.
- Add `select_related()` / `prefetch_related()` to every queryset that traverses relations.
- Mark tests with `@pytest.mark.unit`, `@pytest.mark.integration`, or `@pytest.mark.api`.
- Document every endpoint with `@extend_schema` including required roles.
- Run `make security-check` before every release.
