from django.urls import path
from .views import AssetDashboardView, AssetListView, AssetExportView

urlpatterns = [
    path("dashboard/", AssetDashboardView.as_view(), name="asset-dashboard"),
    path("export/", AssetExportView.as_view(), name="asset-export"),
    path("", AssetListView.as_view(), name="asset-list"),
]
