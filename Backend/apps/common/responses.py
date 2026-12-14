"""Helpers for building consistent JSON responses."""

from __future__ import annotations

from typing import Any

from rest_framework import status
from rest_framework.response import Response


def success_response(
    data: Any = None,
    message: str | None = None,
    http_status: int = status.HTTP_200_OK,
) -> Response:
    body: dict[str, Any] = {"success": True}
    if message:
        body["message"] = message
    if data is not None:
        body["data"] = data
    return Response(body, status=http_status)


def created_response(data: Any = None, message: str = "Resource created.") -> Response:
    return success_response(data, message, status.HTTP_201_CREATED)


def no_content_response() -> Response:
    return Response(status=status.HTTP_204_NO_CONTENT)
