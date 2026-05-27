"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { SupportConsole } from "./SupportConsole";

export function ChatLauncher() {
  const { open, setOpen } = useChatStore();

  return (
    <>
      <AnimatePresence>{open && <SupportConsole />}</AnimatePresence>
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-limevolt text-black shadow-glow ring-4 ring-black/25 transition hover:bg-white sm:h-16 sm:w-16"
        aria-label="Open AI support chat"
      >
        {open ? <X size={26} /> : <MessageCircle size={27} />}
      </motion.button>
    </>
  );
}
