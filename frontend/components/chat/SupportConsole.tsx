"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { api } from "@/services/api";
import { useChatStore } from "@/store/chatStore";
import { AvatarPanel } from "@/components/avatar/AvatarPanel";
import { ChatMessage } from "./ChatMessage";

const createTimestamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

type SpeechRecognitionResultItem = {
  transcript: string;
};

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: SpeechRecognitionResultItem;
};

type SpeechRecognitionEventLike = Event & {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: Event) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const getSpeechRecognition = (): SpeechRecognitionConstructor | undefined => {
  if (typeof window === "undefined") return undefined;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
};

const stageCopy: Record<string, { title: string; description: string }> = {
  greeting: { title: "Service Selection", description: "Choose Technical Support or Warranty & Policy." },
  router: { title: "Service Selection", description: "Choose Technical Support or Warranty & Policy." },
  technical_issue: { title: "Issue Selection", description: "Pick the charger issue you are facing." },
  troubleshooting: { title: "Troubleshooting", description: "Run guided checks before booking repair." },
  repair_choice: { title: "Repair Flow", description: "Choose in-house or on-site service." },
  awaiting_serial_number: { title: "Serial Number", description: "Validate the charger serial number." },
  warranty_menu: { title: "Warranty Service", description: "Choose status, policy, or extended warranty." },
  awaiting_policy_download: { title: "Warranty Policy", description: "Confirm whether to receive the policy by email." },
  awaiting_extended_warranty_email: { title: "Email Details", description: "Collect email for warranty information." },
  awaiting_address: { title: "Pickup Address", description: "Collect address for in-house service." },
  awaiting_city: { title: "Service Location", description: "Choose the technician visit city." },
  awaiting_email: { title: "Ticket Confirmation", description: "Collect email and create the service ticket." },
  warranty: { title: "Warranty Check", description: "Validate warranty and policy details." },
  completed: { title: "Completed", description: "Support flow completed." }
};

const getStageCopy = (stage: string) => stageCopy[stage] ?? { title: stage || "Service Selection", description: "AI guides you to the next workflow stage." };

export function SupportConsole() {
  const {
    sessionId,
    messages,
    setSession,
    addMessage,
    addOptionGroup,
    selectOption,
    appendWorkflowStep,
    setCurrentStage
  } = useChatStore();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("Tap mic to speak");
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [assistantSpeech, setAssistantSpeech] = useState<{ id: string; text: string } | undefined>();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (sessionId) return;
    api
      .createSession()
      .then((session) => {
        setSession(session.session_id, session.greeting, session.options);
        setAssistantSpeech({ id: `greeting_${session.session_id}`, text: session.greeting });
      })
      .catch(console.error);
  }, [sessionId, setSession]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const handleAssistantResponse = async (response: Awaited<ReturnType<typeof api.sendMessage>>) => {
    const assistantMessageId = crypto.randomUUID();
    addMessage({ id: assistantMessageId, role: "assistant", type: "text", content: response.response, timestamp: createTimestamp() });
    setAssistantSpeech({ id: assistantMessageId, text: response.response });

    if (response.current_step) {
      const nextStage = getStageCopy(response.current_step);
      setCurrentStage(nextStage.title);
      appendWorkflowStep(nextStage.title, nextStage.description);
    }

    if (response.options?.length) {
      addOptionGroup(response.current_step ? getStageCopy(response.current_step).title : "Select the next option", response.options);
    }
  };

  const submit = async (value = text) => {
    if (!sessionId || !value.trim() || loading) return;
    const content = value.trim();
    setText("");
    addMessage({ id: crypto.randomUUID(), role: "user", type: "text", content, timestamp: createTimestamp() });
    setLoading(true);

    try {
      const response = await api.sendMessage(sessionId, content);
      await handleAssistantResponse(response);
    } catch (error) {
      addMessage({ id: crypto.randomUUID(), role: "assistant", type: "status", content: error instanceof Error ? error.message : "Something went wrong.", timestamp: createTimestamp() });
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = async (groupId: string, optionId: string, value: string) => {
    if (!sessionId || loading) return;
    selectOption(groupId, optionId, value);
    setCurrentStage(value);
    addMessage({ id: crypto.randomUUID(), role: "user", type: "text", content: value, timestamp: createTimestamp() });
    setLoading(true);

    try {
      const response = await api.sendMessage(sessionId, value);
      await handleAssistantResponse(response);
    } catch (error) {
      addMessage({ id: crypto.randomUUID(), role: "assistant", type: "status", content: error instanceof Error ? error.message : "Something went wrong.", timestamp: createTimestamp() });
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setVoiceSupported(false);
      setVoiceStatus("Voice input is not supported in this browser");
      return;
    }

    if (voiceListening) {
      recognitionRef.current?.stop();
      setVoiceListening(false);
      setVoiceStatus("Voice stopped");
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";
    recognition.onstart = () => {
      setVoiceListening(true);
      setVoiceStatus("Listening...");
    };
    recognition.onend = () => {
      setVoiceListening(false);
      setVoiceStatus("Tap mic to speak");
    };
    recognition.onerror = () => {
      setVoiceListening(false);
      setVoiceStatus("I could not hear that. Please try again.");
    };
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result?.isFinal) {
          transcript += result[0]?.transcript ?? "";
        }
      }
      const finalTranscript = transcript.trim();
      if (finalTranscript) {
        setVoiceStatus(`Heard: ${finalTranscript}`);
        void submit(finalTranscript);
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 28, scale: 0.98 }}
      className="fixed inset-x-3 bottom-24 z-40 mx-auto grid h-[calc(100vh-7.5rem)] max-h-[760px] max-w-6xl grid-rows-[minmax(320px,0.46fr)_minmax(0,1fr)] gap-3 overflow-hidden rounded-3xl border border-white/15 bg-[#0b1014]/95 p-2 shadow-glass backdrop-blur-2xl md:inset-x-5 md:grid-cols-[minmax(360px,0.82fr)_minmax(520px,1.18fr)] md:grid-rows-1 md:p-3"
    >
      <div className="order-2 flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#080d10]/95 md:order-1">
        <div ref={scrollRef} className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          <div className="space-y-3">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} onOptionSelect={handleOptionSelect} />
            ))}
            {loading && (
              <div className="rounded-2xl border border-limevolt/15 bg-white/5 px-4 py-3 text-sm text-slate-300 shadow-glow">
                <div className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-limevolt" />
                  <span>Assistant is typing...</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <form
          className="shrink-0 border-t border-white/10 bg-black/15 px-4 py-4 sm:px-5"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-limevolt/70 focus:ring-2 focus:ring-limevolt/10"
              placeholder="Ask the support assistant or choose an option above..."
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-2xl bg-limevolt px-5 text-sm font-semibold text-black transition hover:bg-limevolt/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>

      <AvatarPanel
        sessionId={sessionId}
        assistantSpeech={assistantSpeech}
        voiceListening={voiceListening}
        voiceSupported={voiceSupported}
        voiceStatus={voiceStatus}
        onMicToggle={toggleVoiceInput}
      />
    </motion.section>
  );
}
