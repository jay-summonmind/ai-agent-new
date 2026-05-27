"use client";

import type { TextMessage } from "@/types/chat";
import { Bot, UserRound } from "lucide-react";

export function MessageBubble({ message }: { message: TextMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex w-full gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-3xl border border-white/10 bg-white/5 text-limevolt shadow-glow">
          <Bot size={18} />
        </div>
      )}
      <div className={`max-w-[80%] rounded-[28px] border p-4 text-sm leading-6 shadow-sm ${
        isUser
          ? "rounded-br-[6px] bg-white text-slate-950"
          : "rounded-bl-[6px] border-white/10 bg-[rgba(255,255,255,0.08)] text-slate-100"
      }`}>
        <div className="whitespace-pre-line">{message.content}</div>
        <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.24em] text-slate-500">
          <span>{isUser ? "You" : "Assistant"}</span>
          <span>{message.timestamp}</span>
        </div>
      </div>
      {isUser && (
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-3xl border border-white/10 bg-white/5">
          <UserRound size={18} />
        </div>
      )}
    </div>
  );
}
