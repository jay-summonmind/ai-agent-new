export type ChatOption = {
  id: string;
  label: string;
  value: string;
  disabled: boolean;
  selected: boolean;
};

export type OptionGroupMessage = {
  id: string;
  role: "assistant";
  type: "option_group";
  title: string;
  selectedOptionId?: string;
  options: ChatOption[];
  timestamp: string;
};

export type WorkflowStepMessage = {
  id: string;
  role: "assistant";
  type: "workflow_step";
  stage: string;
  label: string;
  detail?: string;
  timestamp: string;
};

export type TextMessage = {
  id: string;
  role: "assistant" | "user";
  type: "text" | "system" | "status";
  content: string;
  timestamp: string;
};

export type ChatMessage = TextMessage | OptionGroupMessage | WorkflowStepMessage;

export type WorkflowStep = {
  id: string;
  title: string;
  description: string;
  status: "completed" | "active" | "pending";
  timestamp: string;
};

export type ChatSessionResponse = {
  session_id: string;
  greeting: string;
  options: string[];
};

export type ChatMessageResponse = {
  session_id: string;
  response: string;
  current_step: string;
  options: string[];
  state: Record<string, unknown>;
};

export type AISettings = {
  openai_api_key?: string | null;
  liveavatar_api_key?: string | null;
  avatar_id: string;
  voice_id: string;
  liveavatar_context_id?: string | null;
  liveavatar_sandbox: boolean;
  model: string;
  temperature: number;
  max_tokens: number;
  enable_openai: boolean;
  enable_liveavatar: boolean;
  enable_email: boolean;
  email_provider: "resend" | "smtp" | "sendgrid";
  smtp_host?: string | null;
  smtp_port: number;
  smtp_user?: string | null;
  smtp_password?: string | null;
  smtp_from_email?: string | null;
  smtp_from_name: string;
  smtp_use_ssl: boolean;
  smtp_timeout: number;
  resend_api_key?: string | null;
  sendgrid_api_key?: string | null;
  support_contact_email?: string | null;
};

export type Ticket = {
  ticket_id: string;
  serial_number: string;
  issue_type: string;
  service_type: string;
  email?: string;
  city?: string;
  status: string;
  created_at: string;
};

export type LiveAvatarSession = {
  context_id: string;
  embed_url: string;
  avatar_id: string;
};

export type LiveAvatarActiveSession = LiveAvatarSession & {
  session_id: string;
  is_sandbox: boolean;
  created_at: string;
};

export type HeyGenStreamingToken = {
  token: string;
  liveavatar_session_id: string;
  avatar_id: string;
  voice_id?: string | null;
  context_id: string;
};

export type EmailLog = {
  log_id: string;
  provider: string;
  to_email: string;
  subject: string;
  status: "queued" | "sent" | "failed";
  ticket_id?: string | null;
  session_id?: string | null;
  error?: string | null;
  provider_message_id?: string | null;
  attempts: number;
  created_at: string;
  updated_at: string;
};

export type TestEmailResponse = {
  status: "queued" | "sent" | "failed";
  message: string;
  log_id?: string | null;
};
