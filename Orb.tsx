"use client";

import type { OrbState } from "@/lib/types";

const STATE_STYLES: Record<OrbState, { ring: string; core: string; anim: string }> = {
  idle: {
    ring: "border-accent-500/30",
    core: "bg-accent-500/20 shadow-glow",
    anim: "animate-breathe",
  },
  listening: {
    ring: "border-accent-400/60",
    core: "bg-accent-400/30 shadow-glow-lg",
    anim: "animate-pulse-fast",
  },
  thinking: {
    ring: "border-accent-500/50 animate-spin-slow",
    core: "bg-accent-500/25 shadow-glow",
    anim: "",
  },
  speaking: {
    ring: "border-accent-400/70",
    core: "bg-accent-400/35 shadow-glow-lg",
    anim: "animate-pulse-fast",
  },
  error: {
    ring: "border-red-500/60",
    core: "bg-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.35)]",
    anim: "animate-pulse-fast",
  },
};

export default function Orb({ state = "idle" as OrbState }: { state?: OrbState }) {
  const styles = STATE_STYLES[state];

  return (
    <div className="relative flex items-center justify-center h-40 w-40 sm:h-48 sm:w-48">
      <div
        className={`absolute inset-0 rounded-full border-2 ${styles.ring} transition-colors duration-500`}
      />
      <div
        className={`absolute inset-4 rounded-full ${styles.core} ${styles.anim} transition-colors duration-500`}
      />
      <div className="absolute inset-[38%] rounded-full bg-accent-400/80 blur-sm" />
      <span className="sr-only">DUM-E is {state}</span>
    </div>
  );
}
