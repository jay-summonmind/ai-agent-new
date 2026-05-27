"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import type { WorkflowStep } from "@/types/chat";

const defaultTitles = [
  "Service Selection",
  "Issue Selection",
  "Troubleshooting",
  "Repair Flow",
  "Ticket Created"
];

export function WorkflowTimeline({ steps }: { steps: WorkflowStep[] }) {
  const timeline = defaultTitles.map((title, index) => {
    const entry = steps[index];
    const status = entry ? entry.status : "pending";
    return {
      title,
      status,
      description: entry?.description ?? "Pending",
      timestamp: entry?.timestamp ?? "--:--"
    };
  });

  return (
    <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[rgba(8,10,12,0.7)] p-4 shadow-glass">
      <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.28em] text-slate-500">
        <span>Workflow timeline</span>
        <span>{steps.length} / {defaultTitles.length} completed</span>
      </div>
      <div className="mt-4 space-y-4">
        {timeline.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: index * 0.05 }}
            className="relative flex items-start gap-4"
          >
            <div className="flex h-10 w-10 flex-col items-center">
              <div className={`grid h-10 w-10 place-items-center rounded-full border ${item.status === "completed" ? "border-limevolt bg-limevolt/10 text-limevolt" : item.status === "active" ? "border-cyanvolt bg-cyanvolt/10 text-cyanvolt" : "border-white/10 bg-white/5 text-slate-500"}`}>
                {item.status === "completed" ? <CheckCircle2 size={18} /> : <Circle size={16} />}
              </div>
              {index < timeline.length - 1 ? <div className="mt-2 h-full w-px bg-white/10" /> : null}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className={`font-semibold ${item.status === "active" ? "text-white" : "text-slate-300"}`}>{item.title}</p>
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">{item.status}</span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{item.description}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-slate-500">{item.timestamp}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
