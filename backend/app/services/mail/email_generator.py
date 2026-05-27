from __future__ import annotations

from html import escape
from typing import Any


class SupportEmailGenerator:
    def render(self, summary: dict[str, Any], context: dict[str, Any]) -> tuple[str, str, str]:
        ticket = context.get("ticket") or {}
        state = context.get("state") or {}
        ticket_id = ticket.get("ticket_id") or state.get("ticket_id") or "Support request"
        service_type = (ticket.get("service_type") or state.get("service_type") or "support").replace("_", " ").title()
        subject = f"{service_type} summary - {ticket_id}"

        issue_summary = self._text(summary.get("issue_summary"), "Your EV charger support request has been reviewed.")
        conversation_summary = self._text(summary.get("conversation_summary"), "Our assistant captured your request and next steps.")
        next_steps = self._list(summary.get("next_steps"), ["Our support team will review the request and contact you shortly."])
        troubleshooting = self._list(
            summary.get("troubleshooting_performed") or state.get("troubleshooting_steps"),
            ["Initial diagnostics were captured during the support conversation."],
        )
        warranty = self._text(summary.get("warranty_summary"), self._warranty_fallback(state))
        location_fallback = self._location_fallback(ticket, state)
        location = self._text(location_fallback if self._has_location(ticket, state) else summary.get("location"), location_fallback)
        service_details = self._text(summary.get("service_details"), self._service_fallback(ticket, state))
        contact = self._text(summary.get("support_contact"), "Reply to this email for help from our support team.")

        html = f"""
        <!doctype html>
        <html>
          <body style="margin:0;background:#f3f6f8;font-family:Inter,Arial,sans-serif;color:#172026;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f6f8;padding:28px 0;">
              <tr>
                <td align="center">
                  <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background:#ffffff;border:1px solid #dce5ea;border-radius:14px;overflow:hidden;">
                    <tr>
                      <td style="background:#101417;color:#ffffff;padding:28px 32px;">
                        <div style="font-size:13px;color:#b7ff4a;font-weight:700;letter-spacing:.02em;">VoltEdge Support</div>
                        <h1 style="margin:10px 0 0;font-size:28px;line-height:1.2;">Your support summary is ready</h1>
                        <p style="margin:10px 0 0;color:#d9e2e8;">Reference: <strong>{escape(str(ticket_id))}</strong></p>
                      </td>
                    </tr>
                    <tr><td style="padding:28px 32px;">{self._section("Issue Summary", issue_summary)}</td></tr>
                    <tr><td style="padding:0 32px 24px;">{self._section("Conversation Summary", conversation_summary)}</td></tr>
                    <tr><td style="padding:0 32px 24px;">{self._section("Troubleshooting Performed", self._ul(troubleshooting))}</td></tr>
                    <tr><td style="padding:0 32px 24px;">{self._section("Warranty Details", warranty)}</td></tr>
                    <tr><td style="padding:0 32px 24px;">{self._section("Location", location)}</td></tr>
                    <tr><td style="padding:0 32px 24px;">{self._section("Service Details", service_details)}</td></tr>
                    <tr><td style="padding:0 32px 28px;">{self._section("Next Steps", self._ul(next_steps))}</td></tr>
                    <tr>
                      <td style="background:#eef5f7;padding:22px 32px;color:#34444d;font-size:14px;">
                        <strong>Need help?</strong><br>{contact}
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
        """
        text = "\n\n".join(
            [
                f"VoltEdge Support Summary - {ticket_id}",
                f"Issue Summary: {issue_summary}",
                f"Conversation Summary: {conversation_summary}",
                f"Troubleshooting: {'; '.join(troubleshooting)}",
                f"Warranty: {warranty}",
                f"Location: {location}",
                f"Service Details: {service_details}",
                f"Next Steps: {'; '.join(next_steps)}",
                f"Support: {contact}",
            ]
        )
        return subject, html, text

    def _section(self, title: str, body: str) -> str:
        return f"""
        <h2 style="margin:0 0 10px;font-size:18px;color:#101417;">{escape(title)}</h2>
        <div style="font-size:15px;line-height:1.65;color:#33414a;">{body}</div>
        """

    def _ul(self, items: list[str]) -> str:
        return "<ul style=\"margin:0;padding-left:20px;\">" + "".join(f"<li>{escape(item)}</li>" for item in items) + "</ul>"

    def _list(self, value: Any, fallback: list[str]) -> list[str]:
        if isinstance(value, list):
            cleaned = [str(item).strip() for item in value if str(item).strip()]
            return cleaned or fallback
        if isinstance(value, str) and value.strip():
            return [value.strip()]
        return fallback

    def _text(self, value: Any, fallback: str) -> str:
        return escape(str(value).strip() if value else fallback)

    def _warranty_fallback(self, state: dict[str, Any]) -> str:
        if state.get("warranty_details"):
            details = state["warranty_details"]
            return f"{details.get('message', 'Warranty details captured.')} Expiry: {details.get('warranty_expiry', 'N/A')}."
        if state.get("warranty_active") is not None:
            return "Warranty is active." if state.get("warranty_active") else "Warranty is not active."
        return "Warranty details were not required for this request."

    def _location_fallback(self, ticket: dict[str, Any], state: dict[str, Any]) -> str:
        service_type = ticket.get("service_type") or state.get("service_type")
        city = ticket.get("city") or state.get("city")
        address = ticket.get("address") or state.get("address")
        if service_type == "on_site" and city:
            return f"On-site service location: {city}"
        if service_type == "in_house" and address:
            return f"In-house pickup address: {address}"
        if city and address:
            return f"{address}, {city}"
        if city:
            return str(city)
        if address:
            return str(address)
        return "Location was not provided during this request."

    def _has_location(self, ticket: dict[str, Any], state: dict[str, Any]) -> bool:
        return bool(ticket.get("city") or state.get("city") or ticket.get("address") or state.get("address"))

    def _service_fallback(self, ticket: dict[str, Any], state: dict[str, Any]) -> str:
        service = ticket.get("service_type") or state.get("service_type") or "support"
        location = self._location_fallback(ticket, state)
        return f"Service type: {str(service).replace('_', ' ').title()}. Location: {location}."
