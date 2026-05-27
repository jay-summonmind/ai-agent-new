from __future__ import annotations

from datetime import datetime
from uuid import uuid4

from app.core.config import settings as runtime_settings
from app.schemas.email import EmailLogEntry, EmailMessagePayload
from app.schemas.ticket import TicketResponse
from app.services.mail.ai_summary_service import AISummaryService
from app.services.mail.email_generator import SupportEmailGenerator
from app.services.mail.providers import MailProviderError, build_provider
from app.services.settings.service import SettingsService
from app.services.storage.json_store import JsonStore


class MailService:
    def __init__(self) -> None:
        self.settings_service = SettingsService()
        self.summary_service = AISummaryService()
        self.generator = SupportEmailGenerator()
        self.logs = JsonStore("email_logs.json")

    async def send_ticket_created(self, ticket: TicketResponse, support_context: dict | None = None) -> EmailLogEntry | None:
        if not ticket.email:
            return None
        context = support_context or {"ticket": ticket.model_dump(mode="json"), "state": {}, "conversation": []}
        context["ticket"] = ticket.model_dump(mode="json")
        return await self.send_support_summary(str(ticket.email), context, ticket_id=ticket.ticket_id, session_id=ticket.session_id)

    async def send_support_summary(
        self,
        to_email: str,
        context: dict,
        ticket_id: str | None = None,
        session_id: str | None = None,
    ) -> EmailLogEntry | None:
        settings = await self._resolved_settings()
        if not settings.enable_email:
            return None

        summary = await self.summary_service.generate(context)
        subject, html, text = self.generator.render(summary, context)
        message = EmailMessagePayload(to_email=to_email, subject=subject, html=html, text=text)
        return await self._send_with_retries(message, ticket_id=ticket_id, session_id=session_id)

    async def send_test_email(self, to_email: str) -> EmailLogEntry:
        context = {
            "state": {"route": "test_email", "troubleshooting_steps": ["Email provider configured successfully."]},
            "ticket": {"ticket_id": "TEST-MAIL", "service_type": "email_test"},
            "conversation": [{"role": "system", "content": "Admin requested a test email."}],
        }
        summary = {
            "issue_summary": "This is a test email from SummonMind Support.",
            "conversation_summary": "Your email provider settings are active and can send HTML support emails.",
            "troubleshooting_performed": ["Provider configuration loaded.", "HTML template rendered.", "Delivery request submitted."],
            "warranty_summary": "Not applicable for this test.",
            "service_details": "Email automation test from the admin panel.",
            "next_steps": ["Use the support chat to trigger customer summaries automatically."],
            "support_contact": "Reply to this email if delivery settings need to be verified.",
        }
        subject, html, text = self.generator.render(summary, context)
        return await self._send_with_retries(EmailMessagePayload(to_email=to_email, subject=subject, html=html, text=text))

    async def list_logs(self) -> list[EmailLogEntry]:
        return [EmailLogEntry(**row) for row in await self.logs.read()]

    async def _send_with_retries(
        self,
        message: EmailMessagePayload,
        ticket_id: str | None = None,
        session_id: str | None = None,
        max_attempts: int = 3,
    ) -> EmailLogEntry:
        settings = await self._resolved_settings()
        provider = build_provider(settings)
        log = EmailLogEntry(
            log_id=f"eml_{uuid4().hex}",
            provider=provider.name,
            to_email=str(message.to_email),
            subject=message.subject,
            status="queued",
            ticket_id=ticket_id,
            session_id=session_id,
        )
        await self._upsert_log(log)

        last_error: str | None = None
        for attempt in range(1, max_attempts + 1):
            try:
                provider_message_id = await provider.send(message)
                log.status = "sent"
                log.provider_message_id = provider_message_id
                log.attempts = attempt
                log.updated_at = datetime.utcnow()
                await self._upsert_log(log)
                return log
            except (MailProviderError, Exception) as exc:
                last_error = str(exc)[:500]
                log.status = "failed"
                log.error = last_error
                log.attempts = attempt
                log.updated_at = datetime.utcnow()

        await self._upsert_log(log)
        return log

    async def _upsert_log(self, log: EmailLogEntry) -> None:
        rows = await self.logs.read()
        next_rows = [row for row in rows if row.get("log_id") != log.log_id]
        next_rows.append(log.model_dump(mode="json"))
        await self.logs.write(next_rows)

    async def _resolved_settings(self):
        saved = await self.settings_service.get_settings()
        values = saved.model_dump()
        values["email_provider"] = saved.email_provider or runtime_settings.email_provider
        values["smtp_host"] = saved.smtp_host or runtime_settings.smtp_host
        values["smtp_port"] = saved.smtp_port or runtime_settings.smtp_port
        values["smtp_user"] = saved.smtp_user or runtime_settings.smtp_user
        values["smtp_password"] = saved.smtp_password or runtime_settings.smtp_password
        values["smtp_from_email"] = saved.smtp_from_email or runtime_settings.smtp_from_email
        values["smtp_from_name"] = saved.smtp_from_name or runtime_settings.smtp_from_name
        values["smtp_use_ssl"] = saved.smtp_use_ssl or runtime_settings.smtp_use_ssl
        values["smtp_timeout"] = saved.smtp_timeout or runtime_settings.smtp_timeout
        values["resend_api_key"] = saved.resend_api_key or runtime_settings.resend_api_key
        values["sendgrid_api_key"] = saved.sendgrid_api_key or runtime_settings.sendgrid_api_key
        values["support_contact_email"] = saved.support_contact_email or runtime_settings.support_contact_email
        return type(saved)(**values)
