"use client";

import { Send } from "lucide-react";

export function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value?: string) => Promise<void>;
  disabled?: boolean;
}) {
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      <div className="grid gap-3 rounded-[28px] border border-white/10 bg-[#090c11]/90 p-4 shadow-inner">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={2}
          className="min-h-[72px] w-full resize-none rounded-2xl border border-white/10 bg-[#071010] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-limevolt/60 focus:ring-2 focus:ring-limevolt/10"
          placeholder="Type your message or choose an option..."
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-400">Your chat stays persistent while workflow options remain visible.</div>
          <button
            type="submit"
            disabled={disabled || !value.trim()}
            className="inline-flex items-center justify-center rounded-full bg-limevolt px-5 py-3 text-sm font-semibold text-black transition hover:bg-limevolt/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={16} className="mr-2" />
            Send
          </button>
        </div>
      </div>
    </form>
  );
}
