"use client";

import { useEffect, useRef, useState } from "react";
import Orb from "./Orb";
import MessageBubble from "./MessageBubble";
import VoiceButton from "./VoiceButton";
import { VoiceManager } from "@/lib/voice/voiceManager";
import { getMemories, saveMemory } from "@/lib/memory/memory";
import type { ChatMessage, OrbState } from "@/lib/types";

const QUICK_ACTIONS = ["Ask anything", "Plan my day", "Study help", "Analyze a file", "Search the web"];

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export default function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const voiceManagerRef = useRef<VoiceManager | null>(null);

  useEffect(() => {
    const vm = new VoiceManager({
      onStateChange: setOrbState,
      onTranscript: (text, isFinal) => {
        setInput(text);
        if (isFinal) {
          vm.stopListening();
        }
      },
      onError: (reason) => {
        setErrorText(
          reason === "unsupported"
            ? "Voice input isn't supported in this browser. Try Chrome on Android."
            : reason === "permission-denied"
            ? "Microphone permission was denied."
            : "Voice input hit an error. Try again."
        );
      },
    });
    voiceManagerRef.current = vm;
    setVoiceSupported(vm.supported.recognition);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    setErrorText(null);

    // Simple "remember" intent handled locally before hitting the model.
    const rememberMatch = trimmed.match(/^remember that (.+)/i);
    if (rememberMatch) {
      saveMemory(rememberMatch[1]);
    }

    const userMessage: ChatMessage = {
      id: newId(),
      role: "user",
      content: trimmed,
      createdAt: Date.now(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setOrbState("thinking");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          memories: getMemories().map((m) => m.content),
        }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      const assistantMessage: ChatMessage = {
        id: newId(),
        role: "assistant",
        content: data.reply,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setOrbState("idle");
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setOrbState("idle");
        return;
      }
      setErrorText((err as Error).message || "DUM-E couldn't respond. Try again.");
      setOrbState("error");
      setTimeout(() => setOrbState("idle"), 1500);
    }
  }

  function stopGeneration() {
    abortRef.current?.abort();
  }

  function retryLast() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) sendMessage(lastUser.content);
  }

  function toggleVoice() {
    const vm = voiceManagerRef.current;
    if (!vm) return;
    if (orbState === "listening") {
      vm.stopListening();
    } else {
      vm.startListening();
    }
  }

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto px-4">
      <div className="flex flex-col items-center pt-6 pb-2 shrink-0">
        <Orb state={orbState} />
        <div className="mt-3 flex items-center gap-2 text-xs text-accent-400">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-400 animate-pulse" />
          ONLINE
        </div>
        <p className="text-slate-400 text-sm mt-1">
          {orbState === "thinking" ? "Thinking…" : orbState === "listening" ? "Listening…" : "Ready."}
        </p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 py-4">
        {messages.length === 0 && (
          <div className="flex flex-wrap justify-center gap-2 pt-6">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                onClick={() => sendMessage(action)}
                className="glass-panel px-4 py-2 text-sm text-slate-300 active:scale-95 transition-transform"
              >
                {action}
              </button>
            ))}
          </div>
        )}

        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}

        {errorText && (
          <div className="flex justify-center">
            <div className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 flex items-center gap-3">
              {errorText}
              <button onClick={retryLast} className="underline">
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="glass-panel flex items-center gap-2 p-2 mb-4 safe-bottom"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message DUM-E..."
          className="flex-1 bg-transparent outline-none px-3 py-2 text-sm placeholder:text-slate-500"
        />
        <VoiceButton state={orbState} supported={voiceSupported} onClick={toggleVoice} />
        {orbState === "thinking" ? (
          <button
            type="button"
            onClick={stopGeneration}
            className="h-11 w-11 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 flex items-center justify-center"
          >
            ■
          </button>
        ) : (
          <button
            type="submit"
            className="h-11 w-11 rounded-full bg-accent-500/30 border border-accent-400/50 text-accent-100 flex items-center justify-center"
          >
            ➤
          </button>
        )}
      </form>
    </div>
  );
}
