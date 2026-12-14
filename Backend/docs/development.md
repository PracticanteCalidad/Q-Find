# Development Guide

## Prerequisites

- Python 3.13+
- Git
- (Optional) Docker Desktop

## Quick Start

```bash
# 1. Clone / use this template
git clone <repo> my-project && cd my-project

# 2. Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # Linux/macOS
.\.venv\Scripts\Activate.ps1     # Windows PowerShell

# 3. Install development dependencies
pip install -r requirements/development.txt

# 4. Install pre-commit hooks
pre-commit install

# 5. Configure environment
cp .env.example .env
# Edit .env — at minimum set SECRET_KEY

# 6. Apply migrations
python manage.py migrate

# 7. Start the dev server
python manage.py runserver
```

Server runs at `http://localhost:8000`.

## API Documentation

| URL | Description |
|-----|-------------|
| `http://localhost:8000/api/v1/docs/` | Swagger UI |
| `http://localhost:8000/api/v1/redoc/` | ReDoc |
| `http://localhost:8000/api/v1/schema/` | OpenAPI 3.1 JSON |

## Adding a New App

```bash
# 1. Create the app
python manage.py startapp my_feature apps/my_feature

# 2. Add AppConfig to apps/my_feature/apps.py
# 3. Register in config/settings/base.py LOCAL_APPS
# 4. Create urls.py and register in config/urls.py
# 5. Write tests in tests/api/test_my_feature.py
```

## Code Quality Commands

```bash
make format        # auto-format with Black + isort + ruff --fix
make lint          # check without modifying
make typecheck     # mypy type checking
make security-check  # bandit + safety + pip-audit
```

## Debug Toolbar

When `DEBUG=True`, Django Debug Toolbar is available at `/__debug__/` and is injected automatically into HTML responses.

## Generating Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

After changing a model that other apps depend on, always run `makemigrations` with the app name:

```bash
python manage.py makemigrations users
```
