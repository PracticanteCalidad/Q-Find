from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ["email", "username", "keycloak_id", "is_active", "is_staff", "created_at"]
    list_filter = ["is_active", "is_staff"]
    search_fields = ["email", "username", "keycloak_id", "first_name", "last_name"]
    ordering = ["email"]
    readonly_fields = [
        "id", "keycloak_id", "realm_roles", "client_roles",
        "groups_list", "scopes", "created_at", "updated_at", "last_login_at",
    ]
    fieldsets = (
        (None, {"fields": ("id", "email", "username", "keycloak_id")}),
        ("Personal info", {"fields": ("first_name", "last_name")}),
        ("Keycloak", {"fields": ("realm_roles", "client_roles", "groups_list", "scopes")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Timestamps", {"fields": ("created_at", "updated_at", "last_login_at")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "username", "keycloak_id", "first_name", "last_name"),
            },
        ),
    )
    filter_horizontal = ("groups", "user_permissions")
