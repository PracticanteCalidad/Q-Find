"""Root URL configuration."""

from django.conf import settings
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

API_PREFIX = settings.API_PREFIX

urlpatterns = [
    # ── Admin ─────────────────────────────────────────────────────────────────
    path("admin/", admin.site.urls),

    # ── Health ────────────────────────────────────────────────────────────────
    path("", include("apps.health.urls")),

    # ── API v1 ────────────────────────────────────────────────────────────────
    path(f"{API_PREFIX}/auth/", include("apps.authentication.urls")),
    path(f"{API_PREFIX}/users/", include("apps.users.urls")),
    path(f"{API_PREFIX}/assets/", include("apps.assets.urls")),

    # ── OpenAPI ───────────────────────────────────────────────────────────────
    path(f"{API_PREFIX}/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        f"{API_PREFIX}/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path(
        f"{API_PREFIX}/redoc/",
        SpectacularRedocView.as_view(url_name="schema"),
        name="redoc",
    ),

    # ── Prometheus Metrics ───────────────────────────────────────────────────
    path("", include("django_prometheus.urls")),
]

if settings.DEBUG:
    try:
        import debug_toolbar

        urlpatterns = [path("__debug__/", include(debug_toolbar.urls))] + urlpatterns
    except ImportError:
        pass
