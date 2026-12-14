"""Domain-level exceptions — decoupled from HTTP layer."""

from __future__ import annotations

from typing import Any


class AppException(Exception):
    """Base exception for all application errors."""

    default_code: str = "error"
    default_message: str = "An unexpected error occurred."

    def __init__(
        self,
        message: str | None = None,
        code: str | None = None,
        details: list[dict[str, Any]] | None = None,
    ) -> None:
        self.message = message or self.default_message
        self.code = code or self.default_code
        self.details = details or []
        super().__init__(self.message)


class ValidationError(AppException):
    default_code = "validation_error"
    default_message = "One or more fields failed validation."


class NotFoundError(AppException):
    default_code = "not_found"
    default_message = "The requested resource was not found."


class AuthenticationError(AppException):
    default_code = "authentication_error"
    default_message = "Authentication failed."


class AuthorizationError(AppException):
    default_code = "authorization_error"
    default_message = "You do not have permission to perform this action."


class BusinessRuleViolation(AppException):
    default_code = "business_rule_violation"
    default_message = "This operation violates a business rule."


class ConflictError(AppException):
    default_code = "conflict"
    default_message = "A conflict occurred with the current state of the resource."


class ServiceUnavailableError(AppException):
    default_code = "service_unavailable"
    default_message = "A required service is currently unavailable."


class RateLimitExceeded(AppException):
    default_code = "rate_limit_exceeded"
    default_message = "Too many requests. Please slow down."


class TokenExpiredError(AuthenticationError):
    default_code = "token_expired"
    default_message = "The authentication token has expired."


class TokenInvalidError(AuthenticationError):
    default_code = "token_invalid"
    default_message = "The authentication token is invalid."
