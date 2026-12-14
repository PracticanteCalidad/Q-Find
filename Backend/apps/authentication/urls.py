from django.urls import path

from .views import MeView, TokenVerifyView

urlpatterns = [
    path("me/", MeView.as_view(), name="auth-me"),
    path("verify/", TokenVerifyView.as_view(), name="auth-verify"),
]
