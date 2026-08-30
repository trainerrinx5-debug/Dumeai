"use client";

import type { OrbState } from "@/lib/types";

interface VoiceButtonProps {
  state: OrbState;
  supported: boolean;
  onClick: () => void;
}

export default function VoiceButton({ state, supported, onClick }: VoiceButtonProps) {
  const listening = state === "listening";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!supported}
      aria-label={listening ? "Stop listening" : "Start voice input"}
      title={
        supported
          ? listening
            ? "Stop listening"
            : "Speak to DUM-E"
          : "Voice input isn't supported in this browser"
      }
      className={`h-11 w-11 shrink-0 rounded-full flex items-center justify-center border transition-colors
        ${
          listening
            ? "bg-accent-500/30 border-accent-400 text-accent-200"
            : "bg-base-800 border-white/10 text-slate-300"
        }
        ${!supported ? "opacity-40 cursor-not-allowed" : "active:scale-95"}`}
    >
      🎙
    </button>
  );
}
