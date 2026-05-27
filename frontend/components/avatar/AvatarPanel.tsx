"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, BatteryCharging, Camera, Expand, Mic, RefreshCw, Settings, Signal } from "lucide-react";
import { AgentEventsEnum, LiveAvatarSession, SessionEvent, SessionState } from "@heygen/liveavatar-web-sdk";
import { api } from "@/services/api";
import { useWebRTCSignaling } from "@/hooks/useWebRTCSignaling";

export function AvatarPanel({
  sessionId,
  assistantSpeech,
  voiceListening = false,
  voiceSupported = true,
  voiceStatus,
  onMicToggle
}: {
  sessionId?: string;
  assistantSpeech?: { id: string; text: string };
  voiceListening?: boolean;
  voiceSupported?: boolean;
  voiceStatus?: string;
  onMicToggle?: () => void;
}) {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [avatarLabel, setAvatarLabel] = useState("not started");
  const reconnectTimerRef = useRef<number | null>(null);
  const avatarRef = useRef<LiveAvatarSession | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSpeechRef = useRef<string | null>(null);
  const lastSpeechIdRef = useRef<string | null>(null);
  useWebRTCSignaling(sessionId, Boolean(sessionId));

  const speakWithAvatar = useCallback(async (text: string) => {
    const avatar = avatarRef.current;
    const cleanText = text.replace(/\n+/g, ". ").replace(/\s+/g, " ").trim();
    if (!cleanText) return;
    if (!avatar || avatar.state !== SessionState.CONNECTED) {
      pendingSpeechRef.current = cleanText;
      return;
    }
    try {
      avatar.repeat(cleanText);
    } catch (error) {
      pendingSpeechRef.current = cleanText;
      setError(error instanceof Error ? error.message : "LiveAvatar could not speak the latest assistant reply.");
    }
  }, []);

  const startAvatar = useCallback(async (attempt = 0) => {
    if (!sessionId) return;
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    setLoading(true);
    setStatus(attempt > 0 ? `reconnecting_${attempt}` : "connecting");
    setError(null);
    try {
      await avatarRef.current?.stop().catch(() => undefined);
      avatarRef.current = null;

      const tokenInfo = await api.createHeyGenStreamingToken();
      const avatar = new LiveAvatarSession(tokenInfo.token, { voiceChat: false });
      avatarRef.current = avatar;
      setAvatarLabel(tokenInfo.avatar_id);

      avatar.on(SessionEvent.SESSION_STATE_CHANGED, (state) => {
        setStatus(state.toLowerCase());
      });
      avatar.on(SessionEvent.SESSION_STREAM_READY, () => {
        if (videoRef.current) {
          avatar.attach(videoRef.current);
          void videoRef.current.play().catch(() => undefined);
        }
        setStatus("stream_ready");
        const pendingSpeech = pendingSpeechRef.current;
        if (pendingSpeech) {
          pendingSpeechRef.current = null;
          void speakWithAvatar(pendingSpeech);
        }
      });
      avatar.on(SessionEvent.SESSION_DISCONNECTED, (reason) => {
        setStatus(`disconnected_${String(reason).toLowerCase()}`);
      });
      avatar.on(AgentEventsEnum.AVATAR_SPEAK_STARTED, () => setStatus("speaking"));
      avatar.on(AgentEventsEnum.AVATAR_SPEAK_ENDED, () => setStatus("stream_ready"));

      await avatar.start();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to start LiveAvatar session.";
      setError(message);
      setStatus("request_failed");
      if (attempt < 2 && !message.toLowerCase().includes("invalid")) {
        reconnectTimerRef.current = window.setTimeout(() => startAvatar(attempt + 1), 1200 * (attempt + 1));
      }
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    startAvatar();
  }, [startAvatar]);

  useEffect(() => {
    return () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      void avatarRef.current?.stop().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    if (!assistantSpeech || assistantSpeech.id === lastSpeechIdRef.current) return;
    lastSpeechIdRef.current = assistantSpeech.id;
    void speakWithAvatar(assistantSpeech.text);
  }, [assistantSpeech, speakWithAvatar]);

  const isLive = status === "stream_ready" || status === "speaking" || status === SessionState.CONNECTED.toLowerCase();
  const hasError = Boolean(error);

  return (
    <div className="relative order-1 min-h-0 overflow-hidden rounded-lg border border-white/15 bg-[#101417] md:order-2">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_22%,rgba(60,231,255,0.18),transparent_32%),radial-gradient(circle_at_18%_80%,rgba(183,255,74,0.20),transparent_30%),linear-gradient(135deg,#11171b,#080b0e_62%,#171b1e)]" />
      <div className="absolute right-8 top-10 hidden h-56 w-36 rounded-[28px] border border-limevolt/35 bg-black/30 shadow-glow md:block">
        <div className="mx-auto mt-6 h-20 w-20 rounded-full border-4 border-limevolt/70" />
        <div className="mx-auto mt-5 h-2 w-20 rounded-full bg-limevolt/60" />
        <div className="mx-auto mt-3 h-2 w-14 rounded-full bg-cyanvolt/60" />
        <BatteryCharging className="absolute bottom-8 left-1/2 -translate-x-1/2 text-limevolt" size={34} />
      </div>

      <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" playsInline autoPlay />

      <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-xs text-white/90 backdrop-blur md:left-4 md:top-4">
        <Signal size={13} className={isLive ? "text-limevolt" : hasError ? "text-amberline" : "text-cyanvolt"} />
        LiveAvatar - {status}
      </div>

      <div className="absolute bottom-24 left-3 right-3 md:bottom-28 md:left-5 md:right-auto md:max-w-[620px]">
        {/* <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-limevolt px-3 py-1 text-xs font-semibold text-black">
          <BatteryCharging size={14} />
          EV charger specialist
        </div> */}
        {/* <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
          {isLive ? "LiveAvatar connected" : "Avatar support ready"}
        </h2> */}
        {/* <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 md:text-base">
          {isLive
            ? "Assistant replies are sent to LiveAvatar so the avatar speaks them with lip sync."
            : "Your support UI is ready. If LiveAvatar shows an error below, check API key, avatar ID, voice ID, context ID, permissions, and rate limits."}
        </p> */}
        {error ? (
          <div className="mt-4 flex gap-3 rounded-lg border border-amberline/35 bg-amberline/10 p-3 text-sm text-amber-100">
            <AlertTriangle className="mt-0.5 shrink-0 text-amberline" size={18} />
            <p className="line-clamp-4">{error}</p>
          </div>
        ) : null}
      </div>

      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-lg border border-white/20 bg-black/55 p-3 backdrop-blur-xl md:inset-x-4 md:bottom-4">
        <div className="min-w-0">
          <p className="truncate font-semibold">VoltEdge Avatar</p>
          <p className="truncate text-xs text-slate-300">LiveAvatar: {avatarLabel}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => startAvatar()} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20 md:h-10 md:w-10" aria-label="Reconnect LiveAvatar session">
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={onMicToggle}
            disabled={!voiceSupported}
            className={`grid h-9 w-9 place-items-center rounded-lg transition md:h-10 md:w-10 ${
              voiceListening ? "bg-limevolt text-black shadow-glow" : "bg-white/10 hover:bg-white/20"
            } disabled:cursor-not-allowed disabled:opacity-50`}
            aria-label={voiceListening ? "Stop voice input" : "Start voice input"}
            title={voiceStatus ?? (voiceListening ? "Listening" : "Start voice input")}
          >
            <Mic size={17} />
          </button>
          {[Camera, Settings, Expand].map((Icon, index) => (
            <button key={index} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20 md:h-10 md:w-10" aria-label="Avatar control">
              <Icon size={17} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
