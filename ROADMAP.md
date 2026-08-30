# Roadmap

## Shipped in V1

- Chat with Gemini, server-side only key usage
- Animated state-driven orb
- Browser voice input/output
- Calculator and time tools
- Local memory (view/search/delete/clear)
- PWA installability
- CI (lint/test/build) via GitHub Actions

## Not implemented yet (by design, not by accident)

- **Wake word ("Hey DUM-E")** — needs either a WASM keyword-spotting model running client-side, or a native Android wrapper (see below) that can hold a background mic session. Plain browser tabs cannot listen when unfocused/screen-off.
- **Real web search / weather tools** — architecture (`ToolDefinition`) is ready; needs a real API key and provider (e.g. Tavily/Serper for search, OpenWeather for weather).
- **File analysis (PDF/images/docs)** — needs an upload endpoint + a parsing library (e.g. `pdf-parse`) and, for images, a multimodal Gemini call. UI hook points exist but are not wired up.
- **Computer/browser control** — deliberately out of scope for V1. Any future implementation must require explicit per-action user confirmation before doing anything irreversible (clicking, submitting forms, navigating on your behalf).

## V2 ideas — getting closer to hands-free

1. **Persistent conversation history** — move from in-memory React state to IndexedDB (still no server DB needed) so conversations survive a refresh, with rename/delete/search.
2. **Real tool set** — wire up web search and weather with actual providers.
3. **File analysis** — PDF/image upload + Gemini multimodal input.
4. **Streaming responses** — switch `/api/chat` to Gemini's streaming API + Server-Sent Events so replies appear token-by-token instead of all at once.
5. **Native Android wrapper** (e.g. via Capacitor or a thin WebView app) — this is the realistic path to true wake-word + background listening, since it can request persistent foreground-service mic access that a browser tab can't.
6. **Push-to-talk widget / Android quick-settings tile** — even without full wake-word, a home-screen shortcut that opens straight into listening mode gets you most of the "hands-free" feeling.
7. **Multi-provider brain** — abstract `lib/gemini/` behind a provider-agnostic interface so Groq/Claude/etc. can be swapped in per-task (e.g. Groq for low-latency voice turns, Gemini for longer reasoning).
