"""Audit log model — immutable record of every significant API action."""

from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _


class AuditLog(models.Model):
    """Append-only audit trail for all mutating API requests."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # ── Who ───────────────────────────────────────────────────────────────────
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_logs",
        db_index=True,
    )
    user_email = models.EmailField(_("user email"), blank=True)
    keycloak_id = models.CharField(_("Keycloak ID"), max_length=128, blank=True)

    # ── What ──────────────────────────────────────────────────────────────────
    action = models.CharField(_("action"), max_length=200, db_index=True)
    resource_type = models.CharField(_("resource type"), max_length=100, blank=True, db_index=True)
    resource_id = models.CharField(_("resource ID"), max_length=200, blank=True, db_index=True)

    # ── Request context ───────────────────────────────────────────────────────
    method = models.CharField(_("HTTP method"), max_length=10)
    path = models.CharField(_("request path"), max_length=500)
    status_code = models.PositiveSmallIntegerField(_("HTTP status"), null=True)
    ip_address = models.GenericIPAddressField(_("IP address"), null=True, blank=True)
    user_agent = models.CharField(_("user agent"), max_length=500, blank=True)
    correlation_id = models.CharField(_("correlation ID"), max_length=64, blank=True, db_index=True)
    request_id = models.CharField(_("request ID"), max_length=64, blank=True)

    # ── Payload (sanitised — no passwords / secrets) ──────────────────────────
    extra = models.JSONField(_("extra data"), default=dict, blank=True)

    # ── When ──────────────────────────────────────────────────────────────────
    timestamp = models.DateTimeField(_("timestamp"), auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = _("audit log")
        verbose_name_plural = _("audit logs")
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=["user", "timestamp"]),
            models.Index(fields=["resource_type", "resource_id"]),
        ]

    def __str__(self) -> str:
        return f"{self.timestamp:%Y-%m-%d %H:%M} | {self.user_email} | {self.action}"
