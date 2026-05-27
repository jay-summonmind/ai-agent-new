from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks

from app.schemas.email import EmailLogEntry, TestEmailRequest, TestEmailResponse
from app.services.mail.service import MailService

router = APIRouter()
service = MailService()


@router.get("/logs", response_model=list[EmailLogEntry])
async def email_logs() -> list[EmailLogEntry]:
    return await service.list_logs()


@router.post("/test", response_model=TestEmailResponse)
async def test_email(payload: TestEmailRequest, background_tasks: BackgroundTasks) -> TestEmailResponse:
    async def send() -> None:
        await service.send_test_email(str(payload.to_email))

    background_tasks.add_task(send)
    return TestEmailResponse(status="queued", message="Test email queued.", log_id=None)
