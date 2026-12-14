"""Global DRF exception handler — standardises every error response."""

from __future__ import annotations

from typing import Any

from django.core.exceptions import ObjectDoesNotExist, PermissionDenied, ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    NotAuthenticated,
    NotFound,
    PermissionDenied as DRFPermissionDenied,
    Throttled,
    ValidationError as DRFValidationError,
)
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler

from core.exceptions.exceptions import (
    AppException,
    AuthenticationError,
    AuthorizationError,
    BusinessRuleViolation,
    ConflictError,
    NotFoundError,
    RateLimitExceeded,
    ServiceUnavailableError,
    TokenExpiredError,
    TokenInvalidError,
    ValidationError,
)

_APP_EXCEPTION_STATUS: dict[type[AppException], int] = {
    ValidationError: status.HTTP_422_UNPROCESSABLE_ENTITY,
    NotFoundError: status.HTTP_404_NOT_FOUND,
    AuthenticationError: status.HTTP_401_UNAUTHORIZED,
    TokenExpiredError: status.HTTP_401_UNAUTHORIZED,
    TokenInvalidError: status.HTTP_401_UNAUTHORIZED,
    AuthorizationError: status.HTTP_403_FORBIDDEN,
    BusinessRuleViolation: status.HTTP_409_CONFLICT,
    ConflictError: status.HTTP_409_CONFLICT,
    ServiceUnavailableError: status.HTTP_503_SERVICE_UNAVAILABLE,
    RateLimitExceeded: status.HTTP_429_TOO_MANY_REQUESTS,
}


def _error_response(
    code: str,
    message: str,
    details: list[Any] | None = None,
    http_status: int = status.HTTP_400_BAD_REQUEST,
) -> Response:
    return Response(
        {
            "success": False,
            "error": {
                "code": code,
                "message": message,
                "details": details or [],
            },
        },
        status=http_status,
    )


def custom_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    """Catch all exceptions and return a uniform error envelope."""
    request = context.get("request")

    # ── 1. Domain exceptions ─────────────────────────────────────────────────
    if isinstance(exc, AppException):
        http_status = status.HTTP_400_BAD_REQUEST
        for exc_type, mapped_status in _APP_EXCEPTION_STATUS.items():
            if isinstance(exc, exc_type):
                http_status = mapped_status
                break
        return _error_response(exc.code, exc.message, exc.details, http_status)

    # ── 2. Django ORM exceptions ──────────────────────────────────────────────
    if isinstance(exc, Http404):
        exc = NotFound()
    elif isinstance(exc, PermissionDenied):
        exc = DRFPermissionDenied()
    elif isinstance(exc, ObjectDoesNotExist):
        exc = NotFound()
    elif isinstance(exc, DjangoValidationError):
        exc = DRFValidationError(detail=exc.message_dict if hasattr(exc, "message_dict") else exc.messages)

    # ── 3. DRF exceptions ─────────────────────────────────────────────────────
    response = drf_exception_handler(exc, context)
    if response is not None:
        if isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
            code, message = "authentication_error", "Authentication credentials were not provided or are invalid."
        elif isinstance(exc, DRFPermissionDenied):
            code, message = "authorization_error", "You do not have permission to perform this action."
        elif isinstance(exc, NotFound):
            code, message = "not_found", "The requested resource was not found."
        elif isinstance(exc, Throttled):
            wait = exc.wait
            code = "rate_limit_exceeded"
            message = f"Too many requests. Retry after {int(wait or 0)} seconds." if wait else "Too many requests."
        elif isinstance(exc, DRFValidationError):
            code, message = "validation_error", "One or more fields failed validation."
        elif isinstance(exc, APIException):
            code = exc.default_code
            message = str(exc.detail) if hasattr(exc, "detail") else str(exc)
        else:
            code, message = "error", "An unexpected error occurred."

        details = _flatten_drf_errors(exc) if isinstance(exc, DRFValidationError) else []
        return _error_response(code, message, details, response.status_code)

    # ── 4. Unhandled exceptions ────────────────────────────────────────────────
    return _error_response(
        "internal_server_error",
        "An internal server error occurred.",
        http_status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )


def _flatten_drf_errors(exc: DRFValidationError) -> list[dict[str, str]]:
    """Convert DRF validation error detail into a flat list."""
    result: list[dict[str, str]] = []
    detail = exc.detail

    def _recurse(data: Any, prefix: str = "") -> None:
        if isinstance(data, list):
            for item in data:
                _recurse(item, prefix)
        elif isinstance(data, dict):
            for field, errors in data.items():
                _recurse(errors, f"{prefix}.{field}" if prefix else field)
        else:
            result.append({"field": prefix or "non_field_errors", "message": str(data)})

    _recurse(detail)
    return result
