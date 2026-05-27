"use client";

import { useEffect, useState } from "react";
import { Mail, Save, Send } from "lucide-react";
import { api } from "@/services/api";
import type { AISettings } from "@/types/chat";

const defaults: AISettings = {
  openai_api_key: "",
  liveavatar_api_key: "",
  avatar_id: "default-avatar",
  voice_id: "default-voice",
  liveavatar_context_id: "",
  liveavatar_sandbox: true,
  model: "gpt-4o-mini",
  temperature: 0.3,
  max_tokens: 600,
  enable_openai: false,
  enable_liveavatar: false,
  enable_email: true,
  email_provider: "resend",
  smtp_host: "smtp.gmail.com",
  smtp_port: 587,
  smtp_user: "",
  smtp_password: "",
  smtp_from_email: "",
  smtp_from_name: "SummonMind Support",
  smtp_use_ssl: false,
  smtp_timeout: 30,
  resend_api_key: "",
  sendgrid_api_key: "",
  support_contact_email: ""
};

export function SettingsPanel() {
  const [settings, setSettings] = useState<AISettings>(defaults);
  const [saved, setSaved] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testStatus, setTestStatus] = useState<string | null>(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error);
    api.getLiveAvatarActiveSession()
      .then((session) => {
        if (session?.context_id) {
          setSettings((current) => ({ ...current, liveavatar_context_id: session.context_id }));
        }
      })
      .catch(console.error);
  }, []);

  const update = <K extends keyof AISettings>(key: K, value: AISettings[K]) => setSettings((current) => ({ ...current, [key]: value }));

  return (
    <section className="glass rounded-lg p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI Settings</h1>
          <p className="text-sm text-slate-300">Provider keys, LiveAvatar identity, model behavior and service toggles.</p>
        </div>
        <button
          onClick={async () => {
            await api.saveSettings(settings);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-limevolt px-4 py-2 font-medium text-black"
        >
          <Save size={17} />
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="OpenAI API Key" value={settings.openai_api_key ?? ""} onChange={(value) => update("openai_api_key", value)} secret />
        <Field label="LiveAvatar API Key" value={settings.liveavatar_api_key ?? ""} onChange={(value) => update("liveavatar_api_key", value)} secret />
        <Field label="LiveAvatar Avatar ID" value={settings.avatar_id} onChange={(value) => update("avatar_id", value)} />
        <Field label="LiveAvatar Voice ID" value={settings.voice_id} onChange={(value) => update("voice_id", value)} />
        <Field label="LiveAvatar Context ID" value={settings.liveavatar_context_id ?? ""} onChange={(value) => update("liveavatar_context_id", value)} />
        <Field label="Model" value={settings.model} onChange={(value) => update("model", value)} />
        <Field label="Max Tokens" value={String(settings.max_tokens)} onChange={(value) => update("max_tokens", Number(value))} />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <Toggle label="OpenAI" checked={settings.enable_openai} onChange={(value) => update("enable_openai", value)} />
        <Toggle label="LiveAvatar" checked={settings.enable_liveavatar} onChange={(value) => update("enable_liveavatar", value)} />
        <Toggle label="Sandbox" checked={settings.liveavatar_sandbox} onChange={(value) => update("liveavatar_sandbox", value)} />
        <Toggle label="Email" checked={settings.enable_email} onChange={(value) => update("enable_email", value)} />
      </div>
      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="mb-4 flex items-center gap-2">
          <Mail size={18} className="text-limevolt" />
          <h2 className="text-lg font-semibold">Email Automation</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label="Provider" value={settings.email_provider} onChange={(value) => update("email_provider", value as AISettings["email_provider"])} options={["resend", "smtp", "sendgrid"]} />
          <Field label="Sender Email" value={settings.smtp_from_email ?? ""} onChange={(value) => update("smtp_from_email", value)} />
          <Field label="Sender Name" value={settings.smtp_from_name} onChange={(value) => update("smtp_from_name", value)} />
          <Field label="Support Contact Email" value={settings.support_contact_email ?? ""} onChange={(value) => update("support_contact_email", value)} />
          <Field label="Resend API Key" value={settings.resend_api_key ?? ""} onChange={(value) => update("resend_api_key", value)} secret />
          <Field label="SendGrid API Key" value={settings.sendgrid_api_key ?? ""} onChange={(value) => update("sendgrid_api_key", value)} secret />
          <Field label="SMTP Host" value={settings.smtp_host ?? ""} onChange={(value) => update("smtp_host", value)} />
          <Field label="SMTP Port" value={String(settings.smtp_port)} onChange={(value) => update("smtp_port", Number(value))} />
          <Field label="SMTP User" value={settings.smtp_user ?? ""} onChange={(value) => update("smtp_user", value)} />
          <Field label="SMTP Password" value={settings.smtp_password ?? ""} onChange={(value) => update("smtp_password", value)} secret />
          <Field label="SMTP Timeout" value={String(settings.smtp_timeout)} onChange={(value) => update("smtp_timeout", Number(value))} />
          <Toggle label="SMTP SSL" checked={settings.smtp_use_ssl} onChange={(value) => update("smtp_use_ssl", value)} />
        </div>
        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            type="email"
            value={testEmail}
            onChange={(event) => setTestEmail(event.target.value)}
            placeholder="Test email address"
            className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 py-3 outline-none focus:border-limevolt/70"
          />
          <button
            onClick={async () => {
              setTestStatus("Queueing test email...");
              await api.saveSettings(settings);
              const response = await api.sendTestEmail(testEmail);
              setTestStatus(response.message);
            }}
            disabled={!testEmail}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-3 font-medium transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={17} />
            Send Test
          </button>
        </div>
        {testStatus ? <p className="mt-2 text-sm text-slate-300">{testStatus}</p> : null}
      </div>
    </section>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <input
        type="text"
        value={value}
        readOnly
        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-3 text-slate-300 outline-none"
      />
    </label>
  );
}

function Field({ label, value, onChange, secret = false }: { label: string; value: string; onChange: (value: string) => void; secret?: boolean }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <input
        type={secret ? "password" : "text"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-3 outline-none focus:border-limevolt/70"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-3 outline-none focus:border-limevolt/70"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-graphite">
            {option.toUpperCase()}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`flex items-center justify-between rounded-lg border px-4 py-3 ${checked ? "border-limevolt/60 bg-limevolt/10 text-limevolt" : "border-white/15 bg-white/5 text-slate-300"}`}>
      {label}
      <span className={`h-5 w-10 rounded-full p-1 ${checked ? "bg-limevolt" : "bg-white/20"}`}>
        <span className={`block h-3 w-3 rounded-full bg-black transition ${checked ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}
