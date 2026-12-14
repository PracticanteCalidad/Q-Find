"""Custom user model — identity lives in Keycloak, local record caches claims."""

from __future__ import annotations

import uuid

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils.translation import gettext_lazy as _

from .managers import UserManager


class User(AbstractBaseUser, PermissionsMixin):
    """
    Local user record synchronised from Keycloak JWT claims.

    We don't store a password — authentication is exclusively via Keycloak.
    The fields here are populated/updated on each successful token validation.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # ── Keycloak identity ─────────────────────────────────────────────────────
    keycloak_id = models.CharField(
        _("Keycloak subject"),
        max_length=128,
        unique=True,
        db_index=True,
        help_text=_("The 'sub' claim from the Keycloak JWT."),
    )

    # ── Profile ───────────────────────────────────────────────────────────────
    email = models.EmailField(_("email address"), unique=True, db_index=True)
    username = models.CharField(_("username"), max_length=150, unique=True, db_index=True)
    first_name = models.CharField(_("first name"), max_length=150, blank=True)
    last_name = models.CharField(_("last name"), max_length=150, blank=True)

    # ── Keycloak roles/groups cached from last token ──────────────────────────
    realm_roles = models.JSONField(_("realm roles"), default=list, blank=True)
    client_roles = models.JSONField(_("client roles"), default=dict, blank=True)
    groups_list = models.JSONField(_("groups"), default=list, blank=True)
    scopes = models.JSONField(_("scopes"), default=list, blank=True)

    # ── Status ────────────────────────────────────────────────────────────────
    is_active = models.BooleanField(_("active"), default=True)
    is_staff = models.BooleanField(_("staff status"), default=False)

    # ── Timestamps ────────────────────────────────────────────────────────────
    created_at = models.DateTimeField(_("created at"), auto_now_add=True)
    updated_at = models.DateTimeField(_("updated at"), auto_now=True)
    last_login_at = models.DateTimeField(_("last login"), null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "keycloak_id"]

    class Meta:
        verbose_name = _("user")
        verbose_name_plural = _("users")
        ordering = ["email"]

    def __str__(self) -> str:
        return self.email

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip() or self.username

    def has_realm_role(self, role: str) -> bool:
        return role in (self.realm_roles or [])

    def has_client_role(self, client_id: str, role: str) -> bool:
        return role in (self.client_roles or {}).get(client_id, [])

    def has_group(self, group: str) -> bool:
        return group in (self.groups_list or [])
