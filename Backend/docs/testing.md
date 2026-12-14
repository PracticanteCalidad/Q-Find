# Testing

## Running Tests

```bash
# All tests
make test

# With coverage report (opens htmlcov/index.html)
make test-cov

# Only unit tests (fast, no I/O)
make test-unit

# Only API tests
make test-api
```

## Test Structure

```
tests/
├── conftest.py          # Global fixtures (JWT helpers, API clients)
├── factories/
│   └── user_factory.py  # Factory Boy factories
├── unit/                # pytest.mark.unit  — no DB, no network
├── integration/         # pytest.mark.integration — DB required
└── api/                 # pytest.mark.api   — full HTTP stack
```

## JWT Test Fixtures

Tests never require a running Keycloak. The `conftest.py` generates a fresh RSA key pair for each test session and provides fixtures:

```python
def test_me_endpoint(auth_api_client):
    response = auth_api_client.get("/api/v1/auth/me/")
    assert response.status_code == 200

def test_admin_only(admin_api_client):
    # admin_api_client carries realm_roles=["admin"]
    response = admin_api_client.get("/api/v1/some/admin/endpoint/")
    assert response.status_code == 200

def test_expired_token(api_client, expired_jwt, mocker, rsa_public_key):
    # Mock JWKS to use test key, then verify expired tokens are rejected
    ...
```

## Coverage Requirement

Minimum coverage is **90%**. CI fails below this threshold.

```bash
pytest --cov --cov-fail-under=90
```

Excluded from coverage:
- `*/migrations/*`
- `manage.py`
- `*/conftest.py`
- Lines with `pragma: no cover`
- `if TYPE_CHECKING:` blocks

## Writing New Tests

1. Place in the appropriate directory by type (`unit/`, `integration/`, `api/`).
2. Mark with `@pytest.mark.unit` / `@pytest.mark.integration` / `@pytest.mark.api`.
3. Use `UserFactory` (and add new factories as needed) instead of `User.objects.create()`.
4. For protected endpoints, use `auth_api_client` or `admin_api_client` fixtures.
5. Keep unit tests dependency-free — mock anything that touches I/O.
