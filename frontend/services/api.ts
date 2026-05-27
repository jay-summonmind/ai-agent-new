import type { AISettings, ChatMessageResponse, ChatSessionResponse, EmailLog, HeyGenStreamingToken, LiveAvatarActiveSession, LiveAvatarSession, TestEmailResponse, Ticket } from "@/types/chat";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!response.ok) {
    const body = await response.text();
    let message = body;
    try {
      const parsed = JSON.parse(body);
      const detail = parsed.detail ?? body;
      message = typeof detail === "string" ? detail : JSON.stringify(detail);
    } catch {
      message = body;
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export const api = {
  createSession: () => request<ChatSessionResponse>("/chat/session", { method: "POST", body: JSON.stringify({ channel: "web" }) }),
  sendMessage: (sessionId: string, message: string) =>
    request<ChatMessageResponse>("/chat/message", { method: "POST", body: JSON.stringify({ session_id: sessionId, message }) }),
  createLiveAvatarSession: (sessionId: string) =>
    request<LiveAvatarSession>("/liveavatar/create-session", { method: "POST", body: JSON.stringify({ session_id: sessionId }) }),
  createHeyGenStreamingToken: () => request<HeyGenStreamingToken>("/liveavatar/heygen-token", { method: "POST" }),
  getLiveAvatarActiveSession: () => request<LiveAvatarActiveSession | null>("/liveavatar/active-session"),
  getSettings: () => request<AISettings>("/settings"),
  saveSettings: (settings: AISettings) => request<AISettings>("/settings", { method: "POST", body: JSON.stringify(settings) }),
  sendTestEmail: (toEmail: string) => request<TestEmailResponse>("/email/test", { method: "POST", body: JSON.stringify({ to_email: toEmail }) }),
  getEmailLogs: () => request<EmailLog[]>("/email/logs"),
  getTickets: () => request<Ticket[]>("/tickets")
};
