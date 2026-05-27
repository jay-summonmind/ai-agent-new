from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field


FlowStep = Literal[
    "greeting",
    "router",
    "technical_issue",
    "troubleshooting",
    "repair_choice",
    "awaiting_serial_number",
    "warranty_menu",
    "awaiting_policy_download",
    "awaiting_extended_warranty_email",
    "awaiting_address",
    "awaiting_city",
    "awaiting_email_consent",
    "awaiting_email",
    "warranty",
    "completed",
]


class SupportGraphState(BaseModel):
    session_id: str
    current_step: FlowStep = "greeting"
    route: str | None = None
    warranty_action: str | None = None
    issue_type: str | None = None
    serial_number: str | None = None
    warranty_active: bool | None = None
    service_type: str | None = None
    city: str | None = None
    address: str | None = None
    email: str | None = None
    troubleshooting_steps: list[str] = Field(default_factory=list)
    warranty_details: dict[str, Any] | None = None
    service_center: dict[str, Any] | None = None
    ticket_id: str | None = None
    memory: list[dict[str, Any]] = Field(default_factory=list)
