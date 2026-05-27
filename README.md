# VoltEdge EV Charger AI Support

Complete full-stack AI support platform for EV charger companies. It includes a FastAPI backend, Next.js frontend, JSON dummy database, PostgreSQL/pgvector-ready models, LangGraph workflow definitions, LiveAvatar embed sessions, WebRTC signaling, email notifications, admin AI settings, and Docker support.

## What Is Included

- Customer AI chat and guided service flow
- Technical support troubleshooting
- Warranty and policy lookup by serial number
- In-house and on-site repair ticket creation
- LiveAvatar session-token creation through the official Web SDK
- WebRTC signaling websocket at `/ws/signaling/{room_id}`
- SMTP email notifications through FastAPI background tasks
- AI-generated support summary emails with SMTP, Resend, and SendGrid provider support
- Admin settings for OpenAI, LiveAvatar, avatar ID, voice ID, model, temperature, and toggles
- Ticket dashboard
- JSON dummy data in `backend/app/data`
- PostgreSQL and pgvector model layer for production migration

## Project Structure

```text
backend/
  app/
    api/
    core/
    db/
    models/
    schemas/
    services/
      ai/
      liveavatar/
      langgraph/
      mail/
      settings/
      storage/
      tickets/
      tools/
      troubleshooting/
      warranty/
    websocket/
    data/
    main.py
frontend/
  app/
  components/
    avatar/
    chat/
    dashboard/
    settings/
  hooks/
  services/
  store/
  types/
docker-compose.yml
```

## Run Locally

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

- Website: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`
- API docs: `http://localhost:8000/docs`
- MailHog when using Docker: `http://localhost:8025`

Docker:

```bash
docker compose up --build
```

## Demo Serial Numbers

- `EV123` active warranty until `2027-01-01`
- `EV456` active warranty until `2026-03-15`
- `EV789` expired warranty on `2025-08-20`

## API Examples

- `POST /api/chat/session`
- `POST /api/chat/message`
- `GET /api/warranty/{serial_number}`
- `POST /api/tickets/create`
- `GET /api/tickets`
- `GET /api/settings`
- `POST /api/settings`
- `POST /api/email/test`
- `GET /api/email/logs`
- `POST /api/liveavatar/heygen-token`
- `GET /api/liveavatar/active-session`

## LiveAvatar Notes

Configure `LIVEAVATAR_API_KEY` in the backend environment or save it in AI Settings, enable LiveAvatar, and set the LiveAvatar avatar ID, voice ID, and pre-created context ID. The backend creates session tokens with `https://api.liveavatar.com/v1/sessions/token`; the frontend starts the real-time avatar with `@heygen/liveavatar-web-sdk` and sends assistant replies to the avatar for lip-synced speech.

## Email Automation Notes

Email automation runs in FastAPI background tasks so chat responses do not wait for delivery. Configure email in Admin settings or environment variables. `EMAIL_PROVIDER` supports `resend`, `smtp`, and `sendgrid`; Resend is the default. For Gmail SMTP, use an app password with `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USE_SSL=false`, and the Gmail address as both `SMTP_USER` and `SMTP_FROM_EMAIL`.

## Production Next Steps

- Replace JSON stores with PostgreSQL repositories using the included SQLAlchemy models.
- Add Alembic migrations and enable `CREATE EXTENSION vector`.
- Replace base64 settings encoding with KMS or Vault encryption.
- Add real admin authentication around settings and ticket APIs.
- Add OpenAI tool-calling agent execution for free-form conversations beyond the deterministic workflow.
