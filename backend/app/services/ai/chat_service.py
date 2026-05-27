from __future__ import annotations

from uuid import uuid4

from fastapi import BackgroundTasks

from app.schemas.chat import ChatMessageRequest, ChatMessageResponse, ChatSessionCreate, ChatSessionResponse
from app.services.langgraph.state import SupportGraphState
from app.services.langgraph.workflow import EVSupportWorkflow


class ChatService:
    def __init__(self) -> None:
        self.workflow = EVSupportWorkflow()
        self.sessions: dict[str, SupportGraphState] = {}

    async def create_session(self, payload: ChatSessionCreate) -> ChatSessionResponse:
        session_id = f"ses_{uuid4().hex}"
        self.sessions[session_id] = SupportGraphState(session_id=session_id)
        name = f" {payload.user_name}" if payload.user_name else ""
        return ChatSessionResponse(
            session_id=session_id,
            greeting=f"Hello{name}. EV Charger Support me welcome. Continue karne ke liye service select karo.",
            options=["Technical Support", "Warranty & Policy"],
        )

    async def handle_message(self, payload: ChatMessageRequest, background_tasks: BackgroundTasks) -> ChatMessageResponse:
        state = self.sessions.setdefault(payload.session_id, SupportGraphState(session_id=payload.session_id))
        self._capture_location_metadata(state, payload.metadata)
        if payload.message.lower().strip() == "start new request":
            self.workflow.reset_for_new_flow(state)
        return await self.workflow.run(state, payload.message, background_tasks)

    def _capture_location_metadata(self, state: SupportGraphState, metadata: dict) -> None:
        city = metadata.get("city")
        address = metadata.get("address")
        location = metadata.get("location")
        if isinstance(city, str) and city.strip():
            state.city = city.strip().title()
        if isinstance(address, str) and address.strip():
            state.address = address.strip()
        elif isinstance(location, str) and location.strip() and not state.address:
            state.address = location.strip()
