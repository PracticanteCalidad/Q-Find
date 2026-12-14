"""Audit middleware — records mutating requests to the AuditLog table."""

from __future__ import annotations

from collections.abc import Callable

from django.http import HttpRequest, HttpResponse

_AUDIT_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})
_SKIP_PATHS = frozenset({"/health/", "/health/live/", "/health/ready/", "/metrics"})


class AuditMiddleware:
    """Asynchronously writes an AuditLog entry for every mutating request."""

    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        response = self.get_response(request)

        if request.method in _AUDIT_METHODS and request.path not in _SKIP_PATHS:
            self._log(request, response)

        return response

    @staticmethod
    def _log(request: HttpRequest, response: HttpResponse) -> None:
        try:
            from apps.audit.models import AuditLog

            user = getattr(request, "user", None)
            AuditLog.objects.create(
                user=user if (user and user.is_authenticated) else None,
                user_email=getattr(user, "email", "") if (user and user.is_authenticated) else "",
                keycloak_id=getattr(user, "keycloak_id", "") if (user and user.is_authenticated) else "",
                action=f"{request.method} {request.path}",
                method=request.method,
                path=request.path,
                status_code=response.status_code,
                ip_address=_get_client_ip(request),
                user_agent=request.META.get("HTTP_USER_AGENT", "")[:500],
                correlation_id=getattr(request, "correlation_id", ""),
                request_id=getattr(request, "request_id", ""),
            )
        except Exception:
            pass


def _get_client_ip(request: HttpRequest) -> str | None:
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")
