"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export function WorkflowCard({
  title,
  subtitle,
  timestamp,
  status,
  children,
  icon: Icon
}: {
  title: string;
  subtitle?: string;
  timestamp: string;
  status?: "active" | "completed" | "pending";
  children: ReactNode;
  icon: LucideIcon;
}) {
  const statusStyles =
    status === "completed"
      ? "border-limevolt/40 bg-limevolt/5"
      : status === "pending"
      ? "border-white/10 bg-white/5"
      : "border-cyanvolt/30 bg-cyanvolt/5";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className={`overflow-hidden rounded-[28px] border p-4 shadow-sm border-white/10 ${statusStyles}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/8 text-limevolt shadow-glow">
            <Icon size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
        </div>
        <div className="text-right text-[11px] uppercase tracking-[0.24em] text-slate-500">{timestamp}</div>
      </div>
      <div className="mt-4 text-sm text-slate-200">{children}</div>
    </motion.article>
  );
}
