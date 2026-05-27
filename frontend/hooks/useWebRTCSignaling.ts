import { useEffect, useRef } from "react";

export function useWebRTCSignaling(roomId?: string, enabled = false) {
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!roomId || !enabled) return;
    const base = process.env.NEXT_PUBLIC_WS_BASE_URL ?? "ws://localhost:8000";
    const socket = new WebSocket(`${base}/ws/signaling/${roomId}`);
    socketRef.current = socket;

    socket.onopen = () => socket.send(JSON.stringify({ type: "avatar-event", status: "frontend-ready" }));
    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      console.info("WebRTC signaling event", payload);
    };

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [roomId, enabled]);

  return {
    sendSignal: (payload: Record<string, unknown>) => socketRef.current?.send(JSON.stringify(payload))
  };
}
