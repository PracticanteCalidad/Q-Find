"""User serializers."""

from __future__ import annotations

from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "keycloak_id",
            "email",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "realm_roles",
            "client_roles",
            "groups_list",
            "scopes",
            "is_active",
            "created_at",
            "updated_at",
            "last_login_at",
        ]
        read_only_fields = fields


class UserUpdateSerializer(serializers.ModelSerializer):
    """Allows limited self-service profile updates."""

    class Meta:
        model = User
        fields = ["first_name", "last_name"]
