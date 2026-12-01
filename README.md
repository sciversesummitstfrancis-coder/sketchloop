# Sketchloop

An original, self-hosted AI whiteboard tutor: it talks through a problem while drawing each step on the board. Built as a design/learning exercise, inspired by the idea of an AI tutor that teaches visually.

Sketchloop is an independent project. It is not affiliated with or endorsed by the makers of ahaboard.

## What is included

- **Desktop app** — install the Windows `.exe`, Fedora `.rpm`, or Debian/Ubuntu `.deb` and open Sketchloop from the app menu. The portable Linux archive starts with `./Launch-Sketchloop.sh`. Electron includes its own browser engine.
- **No-key tutoring** — sample lessons work immediately. For generated lessons, install and start Ollama, then run `ollama pull qwen2.5:3b` once. Sketchloop detects the model in Settings; generation speed depends on your hardware.

- **Marketing site** — hero with the mode picker (Topic / Exam Prep / Homework), file and URL attach, 11 languages, animated teaching demo, subject gallery with original SVG diagrams, FAQ, CTA, and parents/schools/pricing/terms/privacy/SEO pages.
- **Lesson workspace** — chat on the left, animated SVG whiteboard on the right, replay button, per-message “show on board”, notes with save, and an end-of-lesson quiz.
- **Immersive Focus mode** — full-screen whiteboard with Interactive / Lecture tabs, playback speed, mute, share, settings, captions and handwriting toggles, language switch, New Board, Reset Lesson, PNG/HTML board downloads, Resume/Pause, Follow me, voice-enabled chat and a raise-hand shortcut. Lecture mode auto-plays the drawn steps with ElevenLabs narration.
- **Your own drawing layer** — pen, eraser, five colours, pen width, undo and clear over the tutor's diagram. Strokes are saved with the lesson and survive reloads.
- **Tutor picker** — three original tutors (Mira, Nico, Zara) with illustrated avatars, distinct ElevenLabs voices and different teaching styles. Choose on the home page or change mid-lesson from the lesson bar / Focus toolbar.
- **Voice** — microphone button transcribes speech with ElevenLabs Scribe, and each tutor reply has a "Listen" button using ElevenLabs text-to-speech (multilingual). A voice picker lets you choose among your ElevenLabs voices.
- **Three tutor modes** — conversational topic lessons, one-hint-at-a-time homework help, and exam prep from uploaded notes with classic traps and a quiz.
- **Accounts + history** — email/password with scrypt hashes, hashed session cookies, guest lessons that are claimed on sign-up, saved lesson list and per-lesson deletion.
- **Uploads** — PDF text extraction (unpdf), plain text/markdown/CSV, images recorded as attachments, and URL context fetching with SSRF protection (pinned DNS address, private-range blocking, redirect limits, bounded response body).
- **AI provider layer** — one interface with mock, OpenAI, Anthropic, Gemini, NVIDIA NIM and Vercel AI Gateway adapters. Questions are auto-routed: quick follow-ups use a fast model, conceptual "why / how / explain" questions use a deeper reasoning model. Mock mode needs no key.
- **Safe drawing format** — the model returns a constrained JSON scene (text, lines, paths, rects, circles, axes, curves); unknown shapes, scripts, HTML and URLs are rejected by a Zod schema before rendering.

## Quick start

```bash
npm install
cp .env.example .env.local
PORT=3001 npm run dev
```

Open http://localhost:3001. With the default `AI_PROVIDER=mock`, lessons are scripted demos — no key needed.

To use a real model, set `AI_PROVIDER` and the matching key in `.env.local`, then restart:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Supported values: `openai`, `anthropic`, `gemini`, `nvidia` (or `nim`), `vercel`, `mock`. If a provider is selected but its key is missing, the app falls back to mock mode rather than crashing.

### Model auto-routing

`src/lib/ai/routing.ts` classifies each turn. Conceptual questions ("why", "how does", "explain", long questions, exam prep with notes) get the expanded DEPTH teaching prompt; short follow-ups use the concise prompt. If you set `VERCEL_MODEL_DEEP` (or `NVIDIA_MODEL_DEEP`) to a different model, those turns also use that model. Both defaults currently point at the reliable fast model because the available reasoning models frequently exhaust their token budget before emitting an answer. A `deep` badge marks turns that used the expanded prompt.

### Voice (ElevenLabs)

```bash
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
# optional
ELEVENLABS_STT_MODEL=scribe_v1
```

Microphone input is recorded in the browser and transcribed by `/api/voice/transcribe`; "Listen" calls `/api/voice/speak` and plays the returned audio. The voice dropdown lists the first 30 voices on your ElevenLabs account. If no key is present, the buttons report that voice is not configured.

### Vercel AI Gateway (500+ models)

```bash
AI_PROVIDER=vercel
VERCEL_API_KEY=vck_...
VERCEL_MODEL_FAST=google/gemini-3.5-flash
VERCEL_MODEL_DEEP=anthropic/claude-sonnet-5.5
```

The gateway's chat endpoint requires an **AI Gateway API key** with Gateway access, sent as `Authorization: Bearer`. A Vercel CLI/deploy token may list models but still get HTTP 401 from chat — create a team-scoped AI Gateway API key if you want to use this provider. List available models with `curl -H "x-vercel-ai-gateway-api-key: $VERCEL_API_KEY" https://ai-gateway.vercel.sh/v1/models`.

### NVIDIA NIM

```bash
AI_PROVIDER=nvidia
NVIDIA_API_KEY=nvapi-...
NVIDIA_MODEL=nvidia/nemotron-3.5-bolt-e4b
# Optional: point at a self-hosted NIM instead of the hosted API
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

Keys come from https://build.nvidia.com/. Model IDs change over time — list the currently available ones with `curl https://integrate.api.nvidia.com/v1/models`. The adapter uses the OpenAI-compatible `/v1/chat/completions` endpoint. Don't put the key in chat; set it in `.env.local`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server (use `PORT=3001` for another port) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |

## Docker

```bash
docker compose up --build
```

Data lives in the `sketchloop-data` volume. Environment variables can be placed in a `.env` file at the project root.

## Branding

The wordmark is plain styled text in `src/components/logo.tsx`. Colours are CSS custom properties at the top of `src/app/globals.css`; the drawing palette is `PALETTE` in `src/lib/scene.ts`. Page titles and descriptions live in each route's `metadata` export and in `src/app/layout.tsx`.

## Limits you should know about

- **Mock mode** localises the lesson chrome and boilerplate, but subject explanations are English. A real provider handles full localisation.
- **Images** are accepted and stored as attachments; only a vision-enabled provider would be able to read their contents. The current adapters send text only.
- **PDF/DOCX/PPTX** text extraction is best-effort: PDF and text formats work locally; Office documents are recorded but not parsed.
- The rate limiter is in-memory, so it resets on restart and is per-process. Use a shared store for a multi-instance deployment.
- There is no billing integration; the pricing page describes where one would go.

## Project map

```
src/app/(site)/          marketing pages, auth pages, SEO slugs
src/app/api/             auth, lessons, turns, uploads, URL context
src/app/lesson/[id]/     lesson workspace route
src/components/          header, footer, composer, scene board, lesson UI
src/lib/ai/              provider interface, prompts, mock + 3 adapters
src/lib/db.ts            SQLite schema and queries
src/lib/scene.ts         safe SVG scene schema
src/lib/url-context.ts   SSRF-safe URL reading
```
