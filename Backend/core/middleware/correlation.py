"""Injects and propagates a correlation ID and request ID for every request."""

from __future__ import annotations

import uuid
from collections.abc import Callable

from django.http import HttpRequest, HttpResponse

CORRELATION_ID_HEADER = "HTTP_X_CORRELATION_ID"
REQUEST_ID_HEADER = "HTTP_X_REQUEST_ID"
CORRELATION_ID_RESPONSE_HEADER = "X-Correlation-ID"
REQUEST_ID_RESPONSE_HEADER = "X-Request-ID"

_correlation_id: str = ""
_request_id: str = ""


def get_correlation_id() -> str:
    return _correlation_id


def get_request_id() -> str:
    return _request_id


class CorrelationIdMiddleware:
    """Reads or generates correlation/request IDs and attaches them to the request."""

    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        global _correlation_id, _request_id  # noqa: PLW0603

        correlation_id = request.META.get(CORRELATION_ID_HEADER) or str(uuid.uuid4())
        request_id = request.META.get(REQUEST_ID_HEADER) or str(uuid.uuid4())

        _correlation_id = correlation_id
        _request_id = request_id

        request.correlation_id = correlation_id  # type: ignore[attr-defined]
        request.request_id = request_id  # type: ignore[attr-defined]

        response = self.get_response(request)

        response[CORRELATION_ID_RESPONSE_HEADER] = correlation_id
        response[REQUEST_ID_RESPONSE_HEADER] = request_id

        return response
