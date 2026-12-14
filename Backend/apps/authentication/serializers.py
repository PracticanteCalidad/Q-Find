"""Authentication response serializers."""

from __future__ import annotations

from rest_framework import serializers

from apps.users.serializers import UserSerializer


class CurrentUserResponseSerializer(serializers.Serializer):
    """Full identity payload returned by GET /auth/me."""

    user = UserSerializer()
    authenticated = serializers.BooleanField()
    token_claims = serializers.DictField(child=serializers.JSONField())
