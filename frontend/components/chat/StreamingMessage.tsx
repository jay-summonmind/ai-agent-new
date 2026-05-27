"use client";

import { motion } from "framer-motion";

export function StreamingMessage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-[28px] border border-cyanvolt/20 bg-cyanvolt/10 p-4 shadow-glow"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-white">Assistant is typing</p>
          <p className="mt-1 text-xs text-slate-300">Streaming response in progress...</p>
        </div>
        <div className="flex items-center gap-2 text-slate-200">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-limevolt" />
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-limevolt delay-100" />
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-limevolt delay-200" />
        </div>
      </div>
    </motion.div>
  );
}
