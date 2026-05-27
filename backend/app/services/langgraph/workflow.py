from __future__ import annotations

from fastapi import BackgroundTasks

from app.schemas.chat import ChatMessageResponse
from app.schemas.ticket import TicketCreate
from app.services.langgraph.state import SupportGraphState
from app.services.mail.service import MailService
from app.services.tools.support_tools import SupportTools
from app.services.troubleshooting.service import TroubleshootingService


class EVSupportWorkflow:
    def __init__(self) -> None:
        self.tools = SupportTools()
        self.troubleshooting = TroubleshootingService()
        self.mail = MailService()

    async def run(self, state: SupportGraphState, message: str, background_tasks: BackgroundTasks | None = None) -> ChatMessageResponse:
        state.memory.append({"role": "user", "content": message})
        normalized = message.lower().strip()

        if state.current_step == "completed":
            if self._is_new_flow_intent(normalized):
                self.reset_for_new_flow(state)
                return await self._router(state, normalized)
            return self._reply(state, "Thanks. Ye support flow complete ho gaya hai. Agar aur help chahiye to service select karo.", ["Technical Support", "Warranty & Policy"])

        if state.current_step in {"greeting", "router"}:
            return await self._router(state, normalized)
        if state.current_step == "technical_issue":
            return await self._technical_issue(state, message)
        if state.current_step == "troubleshooting":
            return await self._troubleshooting_result(state, normalized)
        if state.current_step == "repair_choice":
            return await self._repair_choice(state, normalized)
        if state.current_step == "warranty_menu":
            return await self._warranty_choice(state, normalized)
        if state.current_step == "awaiting_serial_number":
            return await self._serial(state, message)
        if state.current_step == "awaiting_policy_download":
            return await self._policy_download_choice(state, normalized)
        if state.current_step == "awaiting_extended_warranty_email":
            return await self._send_warranty_email(state, message, background_tasks)
        if state.current_step == "awaiting_address":
            state.address = message
            state.current_step = "awaiting_email_consent"
            return self._reply(state, "Kya main iska support summary aur service confirmation aapke email par bhej du?", ["Yes, send summary", "No, create ticket only"])
        if state.current_step == "awaiting_city":
            return await self._city(state, message)
        if state.current_step == "awaiting_email_consent":
            return await self._email_consent(state, normalized, background_tasks)
        if state.current_step == "awaiting_email":
            return await self._create_ticket(state, message, background_tasks)
        if state.current_step == "warranty":
            return await self._serial(state, message)

        return self._reply(state, "Thanks. Ye support flow complete ho gaya hai. Agar aur help chahiye to service select karo.", ["Technical Support", "Warranty & Policy"])

    def _is_new_flow_intent(self, normalized: str) -> bool:
        return any(
            token in normalized
            for token in (
                "technical",
                "charging",
                "support",
                "warranty",
                "policy",
                "service",
                "repair",
                "start new request",
            )
        )

    def reset_for_new_flow(self, state: SupportGraphState) -> None:
        state.current_step = "router"
        state.route = None
        state.warranty_action = None
        state.issue_type = None
        state.serial_number = None
        state.warranty_active = None
        state.service_type = None
        state.city = None
        state.address = None
        state.email = None
        state.troubleshooting_steps = []
        state.warranty_details = None
        state.service_center = None
        state.ticket_id = None

    async def _router(self, state: SupportGraphState, normalized: str) -> ChatMessageResponse:
        if "technical" in normalized or "charging" in normalized or "support" in normalized:
            state.route = "technical_support"
            state.warranty_action = None
            state.current_step = "technical_issue"
            return self._reply(state, "Please apna charger issue select karo ya short me describe karo.", ["No Charging", "Slow Charging", "Physically Damaged", "Charger Not Working", "Fan Issue"])
        if "warranty" in normalized or "policy" in normalized:
            state.route = "warranty"
            state.current_step = "warranty_menu"
            return self._reply(state, "Please warranty service select karo.", ["Product Warranty Status", "Product Warranty Policy", "Extended Warranty Service"])
        if "service" in normalized or "repair" in normalized:
            state.route = "repair"
            state.warranty_action = None
            state.current_step = "repair_choice"
            return self._reply(state, "Aap in-house service prefer karoge ya on-site service?", ["In-house Service", "On-site Service"])
        state.current_step = "router"
        return self._reply(state, "Continue karne ke liye service select karo.", ["Technical Support", "Warranty & Policy"])

    async def _warranty_choice(self, state: SupportGraphState, normalized: str) -> ChatMessageResponse:
        state.route = "warranty"
        if "policy" in normalized:
            state.warranty_action = "policy"
            state.current_step = "awaiting_policy_download"
            return self._reply(
                state,
                "Product warranty policy: standard charger warranty active period me eligible manufacturing defects cover karti hai. Kya aapko iska copy email par chahiye?",
                ["Yes, send policy", "No, thanks"],
            )
        if "extend" in normalized:
            state.warranty_action = "extended"
            state.current_step = "awaiting_serial_number"
            return self._reply(state, "Extended warranty eligibility check karne ke liye charger serial number enter karo.", [])
        state.warranty_action = "status"
        state.current_step = "awaiting_serial_number"
        return self._reply(state, "Product warranty status check karne ke liye charger serial number enter karo.", [])

    async def _policy_download_choice(self, state: SupportGraphState, normalized: str) -> ChatMessageResponse:
        if normalized.startswith("yes") or "send" in normalized or "email" in normalized:
            state.current_step = "awaiting_extended_warranty_email"
            return self._reply(state, "Please email address enter karo jahan warranty policy bhejni hai.", [])
        state.current_step = "completed"
        return self._reply(state, "No problem. Agar aur help chahiye to another service select karo.", ["Technical Support", "Warranty & Policy"])

    async def _technical_issue(self, state: SupportGraphState, message: str) -> ChatMessageResponse:
        state.issue_type = await self.troubleshooting.classify_issue(message)
        steps = await self.tools.fetch_troubleshooting_steps(state.issue_type)
        state.troubleshooting_steps = steps
        state.current_step = "troubleshooting"
        response = "Chalo ye checks try karte hain:\n" + "\n".join(f"{index + 1}. {step}" for index, step in enumerate(steps)) + "\n\nKya isse issue resolve hua?"
        return self._reply(state, response, ["Yes, resolved", "No, need repair"])

    async def _troubleshooting_result(self, state: SupportGraphState, normalized: str) -> ChatMessageResponse:
        if normalized.startswith("yes") or "resolved" in normalized or "fixed" in normalized:
            state.current_step = "completed"
            return self._reply(state, "Great, happy to help. Ab aapka charger use ke liye ready hona chahiye.", ["Start New Request"])
        state.current_step = "repair_choice"
        return self._reply(state, "No problem. Aap in-house service prefer karoge ya on-site service?", ["In-house Service", "On-site Service"])

    async def _repair_choice(self, state: SupportGraphState, normalized: str) -> ChatMessageResponse:
        state.service_type = "on_site" if "site" in normalized else "in_house"
        state.current_step = "awaiting_serial_number"
        return self._reply(state, "Please charger serial number enter karo, main device validate kar dunga.", [])

    async def _serial(self, state: SupportGraphState, message: str) -> ChatMessageResponse:
        serial = message.strip().upper()
        warranty = await self.tools.check_warranty(serial)
        if not warranty.valid:
            return self._reply(state, "Ye serial number available nahi hai ya incorrect lag raha hai. Please check karke dobara enter karo.", [])
        state.serial_number = warranty.serial_number
        state.warranty_active = warranty.warranty_active
        state.warranty_details = warranty.model_dump(mode="json")
        if state.route == "warranty" or state.current_step == "warranty":
            if state.warranty_action == "extended":
                state.current_step = "awaiting_extended_warranty_email"
                return self._reply(
                    state,
                    f"{warranty.message}\nProduct: {warranty.product_name}\nWarranty Expiry: {warranty.warranty_expiry}\nEligible chargers ke liye extended warranty service available hai. Payment link aur full details ke liye please apna email share karo.",
                    [],
                )
            state.current_step = "completed"
            return self._reply(
                state,
                f"{warranty.message}\nProduct: {warranty.product_name}\nPurchase Date: {warranty.purchase_date}\nWarranty Expiry: {warranty.warranty_expiry}\nMemory policy: service quality ke liye charger diagnostics 180 days tak retain hote hain.",
                ["Technical Support", "Warranty & Policy"],
            )
        state.current_step = "awaiting_city" if state.service_type == "on_site" else "awaiting_address"
        next_question = "Technician visit ke liye please apni city select karo." if state.service_type == "on_site" else "In-house service ke liye please pickup address share karo."
        options = ["Gurgaon", "Delhi", "Noida", "Chandigarh"] if state.service_type == "on_site" else []
        warranty_status = f"{warranty.message}\nProduct: {warranty.product_name}\nWarranty Expiry: {warranty.warranty_expiry}"
        return self._reply(state, f"{warranty_status}\n\n{next_question}", options)

    async def _city(self, state: SupportGraphState, city: str) -> ChatMessageResponse:
        available = {"gurgaon", "delhi", "noida", "chandigarh"}
        if city.lower() not in available:
            return self._reply(state, "Currently on-site service Gurgaon, Delhi, Noida aur Chandigarh me available hai. Please ek city choose karo.", ["Gurgaon", "Delhi", "Noida", "Chandigarh"])
        state.city = city.title()
        center = await self.tools.find_service_center(state.city)
        state.service_center = center
        suffix = f" Nearest center: {center['name']}." if center else ""
        state.current_step = "awaiting_email_consent"
        return self._reply(state, f"Aapki location serviceable hai.{suffix} Kya main support summary aur service confirmation aapke email par bhej du?", ["Yes, send summary", "No, create ticket only"])

    async def _email_consent(self, state: SupportGraphState, normalized: str, background_tasks: BackgroundTasks | None) -> ChatMessageResponse:
        if normalized.startswith("no") or "ticket only" in normalized:
            return await self._create_ticket(state, None, background_tasks)
        if "@" in normalized:
            return await self._create_ticket(state, normalized, background_tasks)
        state.current_step = "awaiting_email"
        return self._reply(state, "Please apna email address share karo. Main professional support summary, troubleshooting details, warranty status aur ticket reference bhej dunga.", [])

    async def _create_ticket(self, state: SupportGraphState, email: str | None, background_tasks: BackgroundTasks | None) -> ChatMessageResponse:
        state.email = email.strip() if email else None
        payload = TicketCreate(
            session_id=state.session_id,
            serial_number=state.serial_number or "UNKNOWN",
            issue_type=state.issue_type or state.route or "general",
            service_type=state.service_type or "general",
            email=state.email,
            address=state.address,
            city=state.city,
            notes="Created by AI support workflow",
        )
        ticket = await self.tools.create_service_ticket(payload, background_tasks)
        state.ticket_id = ticket.ticket_id
        if state.email and background_tasks:
            background_tasks.add_task(
                self.mail.send_ticket_created,
                ticket,
                self._support_context(state, ticket.model_dump(mode="json")),
            )
        state.current_step = "completed"
        location = state.city or "pickup address"
        email_note = " Professional support summary email par send ho gayi hai." if state.email else ""
        return self._reply(state, f"Done. Ticket {ticket.ticket_id} {location} ke liye create ho gaya hai.{email_note}", ["Start New Request"])

    async def _send_warranty_email(self, state: SupportGraphState, email: str, background_tasks: BackgroundTasks | None) -> ChatMessageResponse:
        state.email = email.strip()
        if background_tasks:
            context = self._support_context(state, {"ticket_id": f"WARRANTY-{state.serial_number or 'REQUEST'}", "service_type": "warranty"})
            background_tasks.add_task(self.mail.send_support_summary, state.email, context, None, state.session_id)
        state.current_step = "completed"
        return self._reply(state, "Thanks. Professional warranty support summary email par send ho gayi hai.", ["Start New Request"])

    def _support_context(self, state: SupportGraphState, ticket: dict) -> dict:
        return {
            "tenant_id": "default",
            "state": state.model_dump(mode="json"),
            "ticket": ticket,
            "conversation": state.memory,
        }

    def _reply(self, state: SupportGraphState, response: str, options: list[str]) -> ChatMessageResponse:
        state.memory.append({"role": "assistant", "content": response})
        return ChatMessageResponse(
            session_id=state.session_id,
            response=response,
            current_step=state.current_step,
            options=options,
            state=state.model_dump(),
        )
