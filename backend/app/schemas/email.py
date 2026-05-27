from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, EmailStr, Field


EmailStatus = Literal["queued", "sent", "failed"]


class EmailAttachment(BaseModel):
    filename: str
    content_type: str = "application/octet-stream"
    content_base64: str


class EmailMessagePayload(BaseModel):
    to_email: EmailStr
    subject: str
    html: str
    text: str | None = None
    attachments: list[EmailAttachment] = Field(default_factory=list)


class EmailLogEntry(BaseModel):
    log_id: str
    tenant_id: str = "default"
    provider: str
    to_email: str
    subject: str
    status: EmailStatus
    ticket_id: str | None = None
    session_id: str | None = None
    error: str | None = None
    provider_message_id: str | None = None
    attempts: int = 1
    metadata: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class TestEmailRequest(BaseModel):
    to_email: EmailStr


class TestEmailResponse(BaseModel):
    status: EmailStatus
    message: str
    log_id: str | None = None
