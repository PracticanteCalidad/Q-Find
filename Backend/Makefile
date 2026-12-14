.PHONY: help install install-dev install-test run run-prod shell migrate migrations \
        test test-cov lint format typecheck security-check clean docker-up docker-down \
        docker-logs createsuperuser collectstatic

# ── Settings ──────────────────────────────────────────────────────────────────
PYTHON        := python
PIP           := pip
MANAGE        := $(PYTHON) manage.py
SETTINGS_DEV  := config.settings.development
SETTINGS_TEST := config.settings.testing
SETTINGS_PROD := config.settings.production

help:  ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ── Installation ──────────────────────────────────────────────────────────────
install:  ## Install base dependencies
	$(PIP) install -r requirements/base.txt

install-dev:  ## Install development dependencies
	$(PIP) install -r requirements/development.txt
	pre-commit install

install-test:  ## Install testing dependencies
	$(PIP) install -r requirements/testing.txt

# ── Running ───────────────────────────────────────────────────────────────────
run:  ## Start development server
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) runserver 0.0.0.0:8000

run-prod:  ## Start production server (gunicorn)
	DJANGO_SETTINGS_MODULE=$(SETTINGS_PROD) gunicorn config.wsgi:application \
		--bind 0.0.0.0:8000 --workers 4 --threads 4 --timeout 120

shell:  ## Open Django shell
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) shell_plus

# ── Database ──────────────────────────────────────────────────────────────────
migrate:  ## Apply migrations
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) migrate

migrations:  ## Create new migrations
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) makemigrations

# ── Testing ───────────────────────────────────────────────────────────────────
test:  ## Run all tests
	DJANGO_SETTINGS_MODULE=$(SETTINGS_TEST) pytest

test-cov:  ## Run tests with coverage report
	DJANGO_SETTINGS_MODULE=$(SETTINGS_TEST) pytest --cov --cov-report=html --cov-report=term

test-unit:  ## Run unit tests only
	DJANGO_SETTINGS_MODULE=$(SETTINGS_TEST) pytest -m unit

test-api:  ## Run API tests only
	DJANGO_SETTINGS_MODULE=$(SETTINGS_TEST) pytest -m api

# ── Code Quality ─────────────────────────────────────────────────────────────
lint:  ## Run linters
	ruff check .
	black --check .
	isort --check-only .

format:  ## Auto-format code
	black .
	isort .
	ruff check --fix .

typecheck:  ## Run mypy type checker
	mypy .

security-check:  ## Run security scans
	bandit -r apps core infrastructure -c pyproject.toml
	safety check -r requirements/base.txt
	pip-audit -r requirements/base.txt

# ── Docker ────────────────────────────────────────────────────────────────────
docker-up:  ## Start all Docker services
	docker-compose up -d

docker-down:  ## Stop all Docker services
	docker-compose down

docker-logs:  ## Tail Docker logs
	docker-compose logs -f backend

docker-build:  ## Rebuild Docker image
	docker-compose build backend

# ── Utilities ─────────────────────────────────────────────────────────────────
createsuperuser:  ## Create a Django superuser
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) createsuperuser

collectstatic:  ## Collect static files
	DJANGO_SETTINGS_MODULE=$(SETTINGS_DEV) $(MANAGE) collectstatic --no-input

clean:  ## Remove compiled files and cache
	find . -type f -name "*.pyc" -delete
	find . -type d -name "__pycache__" -delete
	find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "htmlcov" -exec rm -rf {} + 2>/dev/null || true
	rm -f .coverage coverage.xml
