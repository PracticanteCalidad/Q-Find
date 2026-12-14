"""Notification service — thin facade over Django's email backend."""

from __future__ import annotations

from django.conf import settings
from django.core.mail import send_mail


class NotificationService:
    def send_email(
        self,
        subject: str,
        recipient: str,
        body: str,
        html_body: str | None = None,
    ) -> bool:
        try:
            send_mail(
                subject=subject,
                message=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient],
                html_message=html_body,
                fail_silently=False,
            )
            return True
        except Exception:
            return False
