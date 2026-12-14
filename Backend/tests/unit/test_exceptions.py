"""Unit tests for domain exception classes."""

import pytest

from core.exceptions.exceptions import (
    AppException,
    AuthenticationError,
    AuthorizationError,
    BusinessRuleViolation,
    NotFoundError,
    TokenExpiredError,
    TokenInvalidError,
    ValidationError,
)


@pytest.mark.unit
class TestDomainExceptions:
    def test_app_exception_defaults(self):
        exc = AppException()
        assert exc.code == "error"
        assert exc.details == []

    def test_custom_message_and_code(self):
        exc = ValidationError(message="Bad input", code="custom_code")
        assert exc.message == "Bad input"
        assert exc.code == "custom_code"

    def test_with_details(self):
        details = [{"field": "email", "message": "Invalid email"}]
        exc = ValidationError(details=details)
        assert exc.details == details

    def test_inheritance(self):
        assert issubclass(TokenExpiredError, AuthenticationError)
        assert issubclass(TokenInvalidError, AuthenticationError)
        assert issubclass(AuthorizationError, AppException)
        assert issubclass(NotFoundError, AppException)
        assert issubclass(BusinessRuleViolation, AppException)
