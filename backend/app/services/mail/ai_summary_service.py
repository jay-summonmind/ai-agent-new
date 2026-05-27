from __future__ import annotations

import json
from typing import Any

from openai import AsyncOpenAI

from app.core.config import settings as runtime_settings
from app.services.settings.service import SettingsService


class AISummaryService:
    def __init__(self) -> None:
        self.settings_service = SettingsService()

    async def generate(self, context: dict[str, Any]) -> dict[str, Any]:
        saved = await self.settings_service.get_settings()
        api_key = saved.openai_api_key or runtime_settings.openai_api_key
        if not saved.enable_openai or not api_key:
            return self._fallback(context)

        client = AsyncOpenAI(api_key=api_key)
        prompt = {
            "instruction": "Create a professional EV charger support email summary as strict JSON.",
            "schema": {
                "issue_summary": "short paragraph",
                "conversation_summary": "short paragraph",
                "troubleshooting_performed": ["bullet"],
                "warranty_summary": "short paragraph",
                "location": "pickup address for in-house service, selected city for on-site service, or not provided",
                "service_details": "short paragraph",
                "next_steps": ["bullet"],
                "support_contact": "short sentence",
            },
            "context": context,
        }
        try:
            response = await client.chat.completions.create(
                model=saved.model or runtime_settings.openai_model,
                temperature=min(saved.temperature, 0.7),
                max_tokens=min(saved.max_tokens, 900),
                response_format={"type": "json_object"},
                messages=[
                    {
                        "role": "system",
                        "content": "You write concise, polished SaaS support emails. Return only valid JSON.",
                    },
                    {"role": "user", "content": json.dumps(prompt, default=str)},
                ],
            )
            content = response.choices[0].message.content or "{}"
            parsed = json.loads(content)
            return parsed if isinstance(parsed, dict) else self._fallback(context)
        except Exception:
            return self._fallback(context)

    def _fallback(self, context: dict[str, Any]) -> dict[str, Any]:
        state = context.get("state") or {}
        ticket = context.get("ticket") or {}
        route = state.get("route") or ticket.get("issue_type") or "support"
        steps = state.get("troubleshooting_steps") or []
        ticket_id = ticket.get("ticket_id") or state.get("ticket_id") or "your support request"
        return {
            "issue_summary": f"We received your {str(route).replace('_', ' ')} request for EV charger support.",
            "conversation_summary": "The assistant captured the support flow, device details, and the next action needed from our team.",
            "troubleshooting_performed": steps or ["Basic charger diagnostics were captured during the conversation."],
            "warranty_summary": self._warranty_summary(state),
            "location": self._location_summary(ticket, state),
            "service_details": f"Reference {ticket_id} has been created for the selected support flow. {self._service_location_sentence(ticket, state)}",
            "next_steps": [
                "Our support team will review the request.",
                "A specialist will contact you with the next available service action.",
            ],
            "support_contact": "Reply to this email if you need to add more details.",
        }

    def _warranty_summary(self, state: dict[str, Any]) -> str:
        details = state.get("warranty_details")
        if isinstance(details, dict):
            return str(details.get("message") or "Warranty information was captured.")
        if state.get("warranty_active") is True:
            return "The charger warranty appears active based on the serial number provided."
        if state.get("warranty_active") is False:
            return "The charger warranty does not appear active based on the serial number provided."
        return "Warranty verification was not required for this support flow."

    def _location_summary(self, ticket: dict[str, Any], state: dict[str, Any]) -> str:
        service_type = ticket.get("service_type") or state.get("service_type")
        city = ticket.get("city") or state.get("city")
        address = ticket.get("address") or state.get("address")
        if service_type == "on_site" and city:
            return f"On-site service location: {city}."
        if service_type == "in_house" and address:
            return f"In-house pickup address: {address}."
        if city and address:
            return f"{address}, {city}."
        if city:
            return f"Selected location: {city}."
        if address:
            return f"Pickup address: {address}."
        return "Location was not provided during this request."

    def _service_location_sentence(self, ticket: dict[str, Any], state: dict[str, Any]) -> str:
        location = self._location_summary(ticket, state)
        if location == "Location was not provided during this request.":
            return location
        return f"Location: {location}"
