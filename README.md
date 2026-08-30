# DUM-E

My personal AI assistant — a Next.js web app powered by Google Gemini, designed to be built, run, and maintained entirely from an Android tablet.

## Overview

DUM-E is a chat-first assistant with an animated orb, browser-based voice input/output, a lightweight tool system (calculator, time lookups — more can be added), and a local memory system you fully control. There is no backend database in V1: Gemini calls happen server-side via a Next.js API route, and your saved memories live in your browser's local storage.

## Features

- Chat with streaming-feel UX, markdown/code rendering, stop/retry generation
- Animated orb that reflects assistant state: idle / listening / thinking / speaking / error
- Voice input (Web Speech API) and voice output (Speech Synthesis API) — browser-dependent
- Tool calling: calculator and time lookups today; web search/weather are stubbed for you to wire up with a real provider
- Local, user-controlled memory: view, search, delete, clear
- Installable as a PWA on Android/desktop
- Settings page showing what's stored and whether Gemini is configured (never shows the key)
- CI via GitHub Actions: lint, test, build on every push/PR

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the module breakdown (Brain / Voice / Tools / Memory).

## Tech stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS
- Google Gemini API (`@google/generative-ai`), called only from server-side API routes
- Vitest for unit tests

## Environment variables

Copy `.env.example` to `.env.local` and fill in your own values:

```
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

Get a Gemini API key at https://aistudio.google.com/app/apikey. **Never** commit `.env.local` or paste your key into any file that gets pushed to GitHub — `.gitignore` already excludes it.

## Running from an Android tablet (no PC required)

You have two realistic paths. Pick whichever matches what you already have set up.

### Path A — Termux (runs the real dev server on-device)

1. Install [Termux](https://f-droid.org/packages/com.termux/) from F-Droid (not the outdated Play Store build).
2. Install Node.js in Termux:
   ```
   pkg update && pkg install nodejs-lts git
   ```
3. Clone your repo:
   ```
   git clone https://github.com/<your-username>/dum-e-ai-assistant.git
   cd dum-e-ai-assistant
   ```
4. Create your env file:
   ```
   cp .env.example .env.local
   nano .env.local   # paste your real GEMINI_API_KEY, save with Ctrl+O, exit with Ctrl+X
   ```
5. Install dependencies and run:
   ```
   npm install
   npm run dev
   ```
6. Open `http://localhost:3000` in Chrome on the same tablet.

### Path B — GitHub mobile web editor + GitHub Actions (build/verify in the cloud, no local run)

This matches the workflow you already use for your other tablet-only projects.

1. Push this repo to GitHub (see below).
2. Add `GEMINI_API_KEY` and `GEMINI_MODEL` as **repository secrets** (Settings → Secrets and variables → Actions) if you later add a deploy workflow that needs them at build time. CI itself uses a fake placeholder key, so it doesn't need your real one.
3. Edit files directly in github.com's web editor (press `.` on any repo page, or use the mobile "Edit" pencil).
4. Every push triggers `.github/workflows/ci.yml`, which lints, tests, and builds — check the Actions tab on your phone/tablet to confirm it's green.
5. To actually serve the app publicly, deploy to Vercel (free tier): connect the GitHub repo at vercel.com, add the two env vars in Vercel's dashboard, and it builds/deploys automatically on every push — no local machine needed at all.

## Voice setup

Voice input uses `SpeechRecognition`/`webkitSpeechRecognition`; voice output uses `speechSynthesis`. Both are **browser-provided**, not something this app implements from scratch. In practice: Chrome on Android supports both well; Firefox and some in-app browsers may not support recognition at all. If unsupported, the mic button is disabled and DUM-E tells you why instead of silently failing.

## PWA installation

Open the deployed URL in Chrome on your tablet → menu → "Add to Home screen" (or "Install app" if Chrome offers it directly). This uses the manifest at `public/manifest.json`. Note: AI replies still require an internet connection to reach Gemini — this app does not claim offline AI functionality.

## Pushing to GitHub

From Termux or any shell with git configured:

```
git init
git add .
git commit -m "feat: initialize DUM-E architecture"
git branch -M main
git remote add origin https://github.com/<your-username>/dum-e-ai-assistant.git
git push -u origin main
```

If you're working purely from GitHub's mobile web UI instead, create a new repo there first, then upload/edit files directly — no local git needed.

## Deployment

Recommended: [Vercel](https://vercel.com) (built by the Next.js team, free tier is enough for personal use). Import the GitHub repo, set `GEMINI_API_KEY` and `GEMINI_MODEL` in Project Settings → Environment Variables, deploy.

## Security

See [SECURITY.md](./SECURITY.md).

## Troubleshooting

- **"Gemini is not configured on the server yet."** — `GEMINI_API_KEY` isn't set in `.env.local` (local) or your deployment platform's env vars (production).
- **Mic button greyed out** — your browser doesn't support `SpeechRecognition`. Try Chrome on Android.
- **No voice output** — some Android WebViews/in-app browsers strip `speechSynthesis`; open the site in Chrome directly rather than through an embedded browser (e.g. Instagram's in-app browser).
- **CI failing on a fresh clone** — run `npm install` locally/in Termux first; make sure Node ≥ 18.18.

## Roadmap

See [ROADMAP.md](./ROADMAP.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
