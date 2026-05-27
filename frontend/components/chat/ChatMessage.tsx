"use client";

import { motion } from "framer-motion";
import type { ChatMessage as ChatMessageType } from "@/types/chat";
import { ChatBubble } from "./ChatBubble";
import { OptionGroup } from "./OptionGroup";

export function ChatMessage({
  message,
  onOptionSelect
}: {
  message: ChatMessageType;
  onOptionSelect?: (groupId: string, optionId: string, value: string) => void;
}) {
  if (message.type === "text") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <ChatBubble message={message} />
      </motion.div>
    );
  }

  if (message.type === "option_group") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-[84%] rounded-2xl bg-white/5 px-3 py-3 sm:max-w-[78%]"
      >
        <OptionGroup
          options={message.options}
          selectedOptionId={message.selectedOptionId}
          onSelect={(option) => onOptionSelect?.(message.id, option.id, option.value)}
        />
      </motion.div>
    );
  }

  return null;
}
