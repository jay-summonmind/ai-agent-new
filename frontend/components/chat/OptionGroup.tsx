"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import type { ChatOption } from "@/types/chat";

export function OptionGroup({
  options,
  selectedOptionId,
  onSelect
}: {
  options: ChatOption[];
  selectedOptionId?: string;
  onSelect: (option: ChatOption) => void;
}) {
  const groupDisabled = Boolean(selectedOptionId);

  return (
    <div className="space-y-2">
      {options.map((option) => {
        const isSelected = option.id === selectedOptionId;
        return (
          <motion.button
            key={option.id}
            type="button"
            onClick={() => onSelect(option)}
            disabled={groupDisabled}
            whileHover={{ scale: option.id !== selectedOptionId && !groupDisabled ? 1.01 : 1 }}
            whileTap={{ scale: option.id !== selectedOptionId && !groupDisabled ? 0.99 : 1 }}
            className={`group relative flex min-h-10 w-full items-center justify-center rounded-xl border px-4 py-2.5 text-center text-sm transition-all duration-200 ${
              isSelected
                ? "border-limevolt bg-limevolt/15 text-limevolt shadow-glow"
                : groupDisabled
                ? "border-white/15 bg-white/5 text-slate-300"
                : "border-white/15 bg-white/8 text-slate-100 hover:border-limevolt/50 hover:bg-limevolt/10"
            } ${groupDisabled ? "cursor-default" : "cursor-pointer"}`}
          >
            <span className="truncate">{option.label}</span>
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {isSelected ? (
                <CheckCircle2 size={16} />
              ) : null}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
