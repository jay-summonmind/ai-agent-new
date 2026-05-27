from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks

from app.schemas.ticket import TicketCreate, TicketResponse
from app.services.mail.service import MailService
from app.services.tickets.service import TicketService

router = APIRouter()
service = TicketService()
mail = MailService()


@router.get("", response_model=list[TicketResponse])
async def list_tickets() -> list[TicketResponse]:
    return await service.list_tickets()


@router.post("/create", response_model=TicketResponse)
async def create_ticket(payload: TicketCreate, background_tasks: BackgroundTasks) -> TicketResponse:
    ticket = await service.create_ticket(payload, background_tasks)
    if ticket.email:
        background_tasks.add_task(mail.send_ticket_created, ticket)
    return ticket
