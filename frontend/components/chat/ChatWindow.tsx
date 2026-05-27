"use client";

import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { PersistentWorkflowCard } from "./PersistentWorkflowCard";
import { StreamingMessage } from "./StreamingMessage";
import type { ChatMessage as ChatMessageType, WorkflowStep } from "@/types/chat";

export function ChatWindow({
  messages,
  workflowSteps,
  currentStage,
  text,
  setText,
  loading,
  onSubmit,
  onOptionSelect
}: {
  messages: ChatMessageType[];
  workflowSteps: WorkflowStep[];
  currentStage: string;
  text: string;
  setText: (value: string) => void;
  loading: boolean;
  onSubmit: (value?: string) => Promise<void>;
  onOptionSelect: (groupId: string, optionId: string, value: string) => Promise<void>;
}) {
  return (
    <div className="flex min-h-full flex-col overflow-hidden rounded-[32px] border border-white/10 bg-[#090b0f]/95 shadow-glass">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-[#0e141a] px-4 py-3 text-sm text-slate-300 shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-limevolt shadow-glow" />
            Chat-first troubleshooting experience
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-white">EV Support Assistant</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Use text or option cards to guide the conversation. Workflow cards remain persistent while the AI chat continues naturally.
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {workflowSteps.map((step) => (
            <PersistentWorkflowCard
              key={step.id}
              title={step.title}
              description={step.description}
              status={step.status}
              timestamp={step.timestamp}
            />
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden px-5 py-4">
        <div className="scrollbar-thin h-full overflow-y-auto pr-1">
          <div className="space-y-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} onOptionSelect={onOptionSelect} />
            ))}
            {loading && <StreamingMessage />}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#091015]/80 px-5 py-4">
        <ChatInput value={text} onChange={setText} onSubmit={onSubmit} disabled={loading} />
      </div>
    </div>
  );
}
