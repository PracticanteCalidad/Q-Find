# Security

## OWASP Top 10 Coverage

| Threat | Protection |
|--------|-----------|
| A01 Broken Access Control | RBAC via Keycloak roles + DRF permission classes |
| A02 Cryptographic Failures | JWT RS256, HTTPS-only in production, no secret hardcoding |
| A03 Injection | Django ORM (parameterized queries only), DRF serializer validation |
| A04 Insecure Design | Clean Architecture, input validation at boundaries |
| A05 Security Misconfiguration | Layered settings, hardened production config |
| A06 Vulnerable Components | pip-audit + Safety checks in CI |
| A07 Auth & Session Failures | Stateless JWT, expiry/audience/issuer validation |
| A08 Software Integrity | Pre-commit hooks, Bandit static analysis |
| A09 Logging Failures | Structured logs, audit trail, correlation IDs |
| A10 SSRF | No user-controlled URL fetching; httpx used only for known endpoints |

## Security Headers

All responses include:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; ...
Permissions-Policy: geolocation=(), microphone=(), camera=()
Cross-Origin-Opener-Policy: same-origin
```

Production additionally enforces:
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

## Rate Limiting

Default throttle rates (configurable via env):

| Client type | Rate |
|-------------|------|
| Anonymous | 100/minute |
| Authenticated | 1000/minute |

Backed by Redis when `REDIS_URL` is set, otherwise falls back to in-memory.

## Input Validation

- All input passes through DRF serializers before reaching business logic.
- UUID fields are validated on deserialization.
- `DATA_UPLOAD_MAX_MEMORY_SIZE` limits request body to 10 MB.
- File upload type and size validation must be added per-endpoint.

## CORS

- `CORS_ALLOW_ALL_ORIGINS = False` always — origins must be explicitly listed.
- `CORS_ALLOWED_ORIGINS` configured via environment variable.
- Credentials are allowed; CSRF tokens are not required for JWT-authenticated APIs.

## Secrets Management

Never commit secrets. The template supports:

- `.env` file (development)
- Docker secrets (`/run/secrets/`)
- Kubernetes Secrets (via `secretKeyRef` in deployment manifests)
- Environment variables injected by CI/CD pipelines

## Running Security Scans Locally

```bash
make security-check
# Runs: bandit, safety, pip-audit
```
