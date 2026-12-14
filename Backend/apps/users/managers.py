"""Custom user manager — no password required for normal user creation."""

from __future__ import annotations

from django.contrib.auth.models import BaseUserManager


class UserManager(BaseUserManager["User"]):  # type: ignore[type-arg]
    def create_user(
        self,
        email: str,
        username: str,
        keycloak_id: str,
        **extra_fields: object,
    ) -> "User":
        if not email:
            raise ValueError("Users must have an email address.")
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, keycloak_id=keycloak_id, **extra_fields)
        user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(
        self,
        email: str,
        username: str,
        keycloak_id: str,
        **extra_fields: object,
    ) -> "User":
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, username, keycloak_id, **extra_fields)

    def get_or_create_from_claims(self, claims: dict) -> tuple["User", bool]:
        """Upsert a User from Keycloak token claims."""
        keycloak_id = claims["sub"]
        email = claims.get("email", f"{keycloak_id}@keycloak.local")
        username = claims.get("preferred_username", keycloak_id)

        user, created = self.update_or_create(
            keycloak_id=keycloak_id,
            defaults={
                "email": email,
                "username": username,
                "first_name": claims.get("given_name", ""),
                "last_name": claims.get("family_name", ""),
                "realm_roles": claims.get("realm_access", {}).get("roles", []),
                "client_roles": {
                    client: data.get("roles", [])
                    for client, data in claims.get("resource_access", {}).items()
                },
                "groups_list": claims.get("groups", []),
                "scopes": claims.get("scope", "").split() if claims.get("scope") else [],
                "is_active": True,
            },
        )
        return user, created
