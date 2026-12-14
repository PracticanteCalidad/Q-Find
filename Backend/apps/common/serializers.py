"""Base serializer mixins."""

from __future__ import annotations

from rest_framework import serializers


class SuccessResponseMixin:
    """Wraps serialized data in a standard success envelope."""

    def to_representation(self, instance: object) -> dict:  # type: ignore[override]
        data = super().to_representation(instance)  # type: ignore[misc]
        return {"success": True, "data": data}


class ReadOnlyModelSerializer(serializers.ModelSerializer):
    """ModelSerializer that refuses any write operations."""

    def create(self, validated_data: dict) -> object:  # type: ignore[override]
        raise NotImplementedError("ReadOnlyModelSerializer does not support create.")

    def update(self, instance: object, validated_data: dict) -> object:  # type: ignore[override]
        raise NotImplementedError("ReadOnlyModelSerializer does not support update.")
