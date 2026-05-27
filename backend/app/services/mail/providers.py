from __future__ import annotations

import asyncio
import base64
import smtplib
from abc import ABC, abstractmethod
from email.message import EmailMessage
from email.utils import formataddr
from typing import Any

import httpx

from app.schemas.email import EmailMessagePayload
from app.schemas.settings import AISettings


class MailProviderError(RuntimeError):
    pass


class MailProvider(ABC):
    name: str

    @abstractmethod
    async def send(self, message: EmailMessagePayload) -> str | None:
        raise NotImplementedError


class SMTPMailProvider(MailProvider):
    name = "smtp"

    def __init__(self, settings: AISettings) -> None:
        self.settings = settings

    async def send(self, message: EmailMessagePayload) -> str | None:
        return await asyncio.to_thread(self._send_sync, message)

    def _send_sync(self, payload: EmailMessagePayload) -> str | None:
        if not self.settings.smtp_host or not self.settings.smtp_from_email:
            raise MailProviderError("SMTP host and sender email are required.")

        email = EmailMessage()
        email["From"] = formataddr((self.settings.smtp_from_name, str(self.settings.smtp_from_email)))
        email["To"] = str(payload.to_email)
        email["Subject"] = payload.subject
        email.set_content(payload.text or "Please view this email in an HTML-compatible client.")
        email.add_alternative(payload.html, subtype="html")
        for attachment in payload.attachments:
            email.add_attachment(
                base64.b64decode(attachment.content_base64),
                maintype=attachment.content_type.split("/", 1)[0],
                subtype=attachment.content_type.split("/", 1)[1] if "/" in attachment.content_type else "octet-stream",
                filename=attachment.filename,
            )

        smtp_class = smtplib.SMTP_SSL if self.settings.smtp_use_ssl else smtplib.SMTP
        with smtp_class(self.settings.smtp_host, self.settings.smtp_port, timeout=self.settings.smtp_timeout) as smtp:
            if not self.settings.smtp_use_ssl:
                smtp.starttls()
            if self.settings.smtp_user and self.settings.smtp_password:
                smtp.login(self.settings.smtp_user, self.settings.smtp_password)
            smtp.send_message(email)
        return None


class ResendMailProvider(MailProvider):
    name = "resend"

    def __init__(self, settings: AISettings) -> None:
        self.settings = settings

    async def send(self, message: EmailMessagePayload) -> str | None:
        if not self.settings.resend_api_key or not self.settings.smtp_from_email:
            raise MailProviderError("Resend API key and sender email are required.")
        payload: dict[str, Any] = {
            "from": formataddr((self.settings.smtp_from_name, str(self.settings.smtp_from_email))),
            "to": [str(message.to_email)],
            "subject": message.subject,
            "html": message.html,
            "text": message.text,
        }
        if message.attachments:
            payload["attachments"] = [
                {"filename": item.filename, "content": item.content_base64, "content_type": item.content_type}
                for item in message.attachments
            ]
        async with httpx.AsyncClient(timeout=self.settings.smtp_timeout) as client:
            response = await client.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {self.settings.resend_api_key}", "Content-Type": "application/json"},
                json=payload,
            )
            if response.status_code >= 400:
                raise MailProviderError(response.text[:500])
            data = response.json()
        return str(data.get("id")) if isinstance(data, dict) else None


class SendGridMailProvider(MailProvider):
    name = "sendgrid"

    def __init__(self, settings: AISettings) -> None:
        self.settings = settings

    async def send(self, message: EmailMessagePayload) -> str | None:
        if not self.settings.sendgrid_api_key or not self.settings.smtp_from_email:
            raise MailProviderError("SendGrid API key and sender email are required.")
        payload = {
            "personalizations": [{"to": [{"email": str(message.to_email)}]}],
            "from": {"email": str(self.settings.smtp_from_email), "name": self.settings.smtp_from_name},
            "subject": message.subject,
            "content": [
                {"type": "text/plain", "value": message.text or "Please view this email in an HTML-compatible client."},
                {"type": "text/html", "value": message.html},
            ],
        }
        if message.attachments:
            payload["attachments"] = [
                {
                    "content": item.content_base64,
                    "type": item.content_type,
                    "filename": item.filename,
                    "disposition": "attachment",
                }
                for item in message.attachments
            ]
        async with httpx.AsyncClient(timeout=self.settings.smtp_timeout) as client:
            response = await client.post(
                "https://api.sendgrid.com/v3/mail/send",
                headers={"Authorization": f"Bearer {self.settings.sendgrid_api_key}", "Content-Type": "application/json"},
                json=payload,
            )
            if response.status_code >= 400:
                raise MailProviderError(response.text[:500])
        return response.headers.get("x-message-id")


def build_provider(settings: AISettings) -> MailProvider:
    provider = settings.email_provider
    if provider == "smtp":
        return SMTPMailProvider(settings)
    if provider == "sendgrid":
        return SendGridMailProvider(settings)
    return ResendMailProvider(settings)
