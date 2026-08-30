# Architecture

```
                    DUM-E
                      │
        ┌─────────────┼─────────────┐
        │             │             │
      BRAIN         VOICE         TOOLS
        │             │             │
     Gemini       STT / TTS     Calculator, Time, ...
        │             │             │
        └─────────────┼─────────────┘
                      │
                    MEMORY
                      │
              localStorage (V1)
```

## Brain (`lib/gemini/`)

- `client.ts` — lazily creates a single `GoogleGenerativeAI` instance from `process.env.GEMINI_API_KEY`. This file is imported **only** by server-side code (API routes). Never import it from a `"use client"` component.
- `prompts.ts` — the DUM-E system prompt and helpers to inject memory/tool context into it.
- `chat.ts` — orchestrates a turn: runs matching tools, builds the system instruction, calls Gemini with conversation history, returns the reply.

The only network boundary for Gemini is `app/api/chat/route.ts`. The browser never sees the API key.

## Voice (`lib/voice/`)

- `speechRecognition.ts` — thin wrapper over `SpeechRecognition`/`webkitSpeechRecognition` with typed error reasons (`unsupported`, `permission-denied`, `no-speech`, `network`, `unknown`).
- `textToSpeech.ts` — thin wrapper over `speechSynthesis`.
- `voiceManager.ts` — ties both to the orb's state machine (`idle | listening | thinking | speaking | error`) and exposes `WakeWordManager`, a deliberate **stub**: always-on "Hey DUM-E" wake-word detection isn't implemented because browsers don't grant background mic access to unfocused tabs. This class documents the intended interface for a future native/WASM implementation.

## Tools (`lib/tools/`)

Each tool implements `ToolDefinition` (`match`, `run`) and is registered in `registry.ts`. `runMatchingTools()` runs every tool whose `match()` returns true for the user's latest message and feeds real results into the Gemini system prompt as verified context — the model is explicitly instructed not to fabricate tool output.

Currently implemented: `calculator`, `time`. Not implemented (intentionally, to avoid fake functionality): web search, weather — add these by creating a new file following the same shape and registering it in `registry.ts`, once you have a real provider/API key.

## Memory (`lib/memory/`)

V1 storage is `window.localStorage`, wrapped behind five functions (`saveMemory`, `getMemories`, `searchMemories`, `deleteMemory`, `clearMemories`). Because the UI only ever calls these functions — never `localStorage` directly — swapping in Postgres/Supabase/SQLite later means rewriting `memory.ts` only.

## UI (`app/`, `components/`)

- `app/page.tsx` → `components/ChatWindow.tsx` — the main screen: orb, message list, quick actions, composer, voice button.
- `app/memory/page.tsx` — memory management UI.
- `app/settings/page.tsx` — AI/Voice/Appearance/Memory/Privacy/System sections; System shows Gemini connection status via `app/api/health/route.ts` without ever exposing the key.
- `components/Orb.tsx` — pure CSS/SVG animated orb, no external animation library.

## Data flow for one chat turn

1. User types or speaks → `ChatWindow` appends a `user` message to local state.
2. `POST /api/chat` with the full message list + current memories.
3. Server runs matching tools, builds system instruction (personality + memories + tool results), calls Gemini with conversation history.
4. Server returns `{ reply, toolsUsed }`.
5. Client appends the `assistant` message and, if voice was used, speaks it via `voiceManager.speakReply()`.
