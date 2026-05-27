from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator


class AISettings(BaseModel):
    openai_api_key: str | None = None
    liveavatar_api_key: str | None = None
    avatar_id: str = "default-avatar"
    voice_id: str = "default-voice"
    liveavatar_context_id: str | None = None
    liveavatar_sandbox: bool = True
    model: str = "gpt-4o-mini"
    temperature: float = Field(default=0.3, ge=0, le=2)
    max_tokens: int = Field(default=600, ge=64, le=4096)
    enable_openai: bool = False
    enable_liveavatar: bool = False
    enable_email: bool = True
    email_provider: Literal["resend", "smtp", "sendgrid"] = "resend"
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str | None = None
    smtp_password: str | None = None
    smtp_from_email: EmailStr | None = None
    smtp_from_name: str = "VoltEdge Support"
    smtp_use_ssl: bool = False
    smtp_timeout: int = 30
    resend_api_key: str | None = None
    sendgrid_api_key: str | None = None
    support_contact_email: EmailStr | None = None

    @field_validator(
        "openai_api_key",
        "liveavatar_api_key",
        "smtp_host",
        "smtp_user",
        "smtp_password",
        "smtp_from_email",
        "resend_api_key",
        "sendgrid_api_key",
        "support_contact_email",
        mode="before",
    )
    @classmethod
    def blank_to_none(cls, value: str | None) -> str | None:
        if isinstance(value, str) and not value.strip():
            return None
        return value
