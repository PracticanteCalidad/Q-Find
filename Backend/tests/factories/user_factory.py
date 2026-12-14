"""Factory Boy factories for test data generation."""

from __future__ import annotations

import uuid

import factory
from factory.django import DjangoModelFactory

from apps.users.models import User


class UserFactory(DjangoModelFactory):
    class Meta:
        model = User
        django_get_or_create = ("email",)

    id = factory.LazyFunction(uuid.uuid4)
    keycloak_id = factory.LazyFunction(lambda: str(uuid.uuid4()))
    email = factory.Sequence(lambda n: f"user{n}@example.com")
    username = factory.Sequence(lambda n: f"user{n}")
    first_name = factory.Faker("first_name")
    last_name = factory.Faker("last_name")
    realm_roles = factory.List(["default-roles-test"])
    client_roles = factory.Dict({})
    groups_list = factory.List([])
    scopes = factory.List(["openid", "profile", "email"])
    is_active = True
    is_staff = False
    is_superuser = False
