import type { TextMessage } from "@/types/chat";
import { Bot, UserRound } from "lucide-react";

export function ChatBubble({ message }: { message: TextMessage }) {
  const user = message.role === "user";

  return (
    <div className={`flex items-end gap-3 ${user ? "justify-end" : "justify-start"}`}>
      {!user && (
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-limevolt shadow-glow">
          <Bot size={16} />
        </div>
      )}

      <div className={`${user ? "max-w-[72%] sm:max-w-[62%]" : "max-w-[64%] sm:max-w-[52%]"} rounded-[10px] p-2 text-xs leading-6 shadow-sm ${user ? "rounded-br-[6px] bg-white text-slate-950" : "rounded-bl-[6px] border border-white/10 bg-[rgba(255,255,255,0.08)] text-slate-100"}`}>
        <div className="flex flex-wrap items-baseline gap-x-2  ">
          <span>{message.content}</span>
          <span className="ml-auto shrink-0 text-[11px] uppercase  text-slate-500">
            {message.timestamp}
          </span>
        </div>
      </div>

      {user && (
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10">
          <UserRound size={16} />
        </div>
      )}
    </div>
  );
}
