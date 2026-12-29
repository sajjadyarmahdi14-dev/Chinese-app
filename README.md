# jellyling

**jellyling** is a free, ad-free, offline-first gamified multi-language learning PWA and Android app (Capacitor) supporting **5 target languages** (**Mandarin Chinese**, **English**, **Persian**, **German**, and **French**) across **3 UI languages** (**English**, **Persian RTL**, and **Simplified Chinese**).

Everything works 100% client-side with zero required API keys, local IndexedDB (`HanziPathDB`) & `localStorage` persistence, and JSON backup export/import.

## Supported Languages & Curriculum

| Target Language | Code | Speech / TTS Locale | Curriculum Scale |
| --- | --- | --- | --- |
| Mandarin Chinese | `zh` | `zh-CN` | 20 units × 12 stages (240 lessons, 7,840 exercises) · HSK 1–9 Track |
| English | `en` | `en-US` | 20 units × 12 stages (240 lessons, 7,840 exercises) · CEFR A1–C2 |
| Persian (Farsi) | `fa` | `fa-IR` | 20 units × 12 stages (240 lessons, 7,840 exercises) · CEFR A1–C2 |
| German | `de` | `de-DE` | 20 units × 12 stages (240 lessons, 7,840 exercises) · CEFR A1–C2 |
| French | `fr` | `fr-FR` | 20 units × 12 stages (240 lessons, 7,840 exercises) · CEFR A1–C2 |

**Total:** 100 themed units · 1,200 progressive stages · **39,200 exercises** generated deterministically on demand (`src/data/languages/courses/v8ExerciseExpander.ts`) to keep the mobile bundle lightweight while covering flashcards, multiple choice, reverse translation, cloze/fill-in-the-blank, listening (`1.0×` / `0.7×`), word-bank sentence building, pair matching, speaking checks, and tone/article trainers.

## Key Features

- **Chinese Pinyin, Tones & Stroke-Order Writing Lab:**
  - Interactive **Pinyin Lab** and tone contour trainer (`zh`).
  - Consistent **Pinyin display** on Chinese prompts, flashcards, and all 4 multiple-choice options (defaults to `both` mode for beginners), plus enriched beginner explanations with pronunciation cues.
  - **`hanzi-writer` Stroke-Order Practice** (Watch → Guided Trace → Freehand Quiz) accessible from the **Write Hanzi** button on the Chinese skill path, **Stroke Order** buttons inside Chinese flashcards/quizzes (`HanziWriteModal`), and the **Hanzi** sub-tab (`CharactersTab` & `RadicalLab`).
- **Dynamic Multi-Language Speech Recognition:**
  - Automatically matches the active target language (`zh-CN`, `en-US`, `fa-IR`, `de-DE`, `fr-FR`) on both Capacitor Android native and Web Speech API.
  - Language-aware error messages, transcript selection, and typing/self-check fallbacks.
- **Voice Studio & Offline Voice Packs:**
  - Neural-first voice ranking (prioritizes `Natural` / `Neural` / `Google` voices over legacy `eSpeak` / compact engines).
  - 4 tutor personas (`Natural`, `Warm / Cheerful`, `Calm / Tutor`, `Slow Practice`) with per-language saved voice, persona, and speed (`0.60× – 1.25×`).
  - Offline pack readiness indicator, step-by-step Android Google Speech Services download guide (`fa` / `en` / `zh`), and an optional custom TTS proxy URL field (blank by default for 100% local playback).
- **Pre-Lesson Unit Guides & Audio Walkthrough:**
  - Every unit opens with a skippable **Unit Guide** covering grammar rules, pronunciation tips, **Common Mistake** warnings, and example sentences, plus an **Audio-Only Walkthrough** mode (`1.0×` / `0.7×`).
- **Flexible Pacing & Gamification:**
  - Duolingo-style tactile 3D UI, bouncy spring animations, micro-SFX (`soundService.ts`), **60+ strictly semantic SVG `VocabSticker` illustrations**, **Daily Quests**, **Reward Chest**, **Gems**, streaks, and **Next Lesson →** flow.
  - Mistake review rounds include a localized **`Got it — Next`** (`یاد گرفتم، بریم بعدی` / `懂了，下一课`) skip button so learners are never trapped in forced retries.
- **Custom Inline SVG Flags & Strict Language Isolation:**
  - Uniform rounded-rectangle SVG flags (`LanguageFlag.tsx`) across dark/light themes, including a traditional **Lion & Sun (شیر و خورشید)** tricolor flag for Persian (`fa`).
  - Non-Chinese courses hide Mandarin-only diagnostics, Pinyin-only labels, and HSK badges.
- **Practice Hub, SM-2 Review & Optional BYOK AI Tutor:**
  - Language-aware **Practice Hub**, **SM-2 Spaced Repetition Review**, and optional **OpenAI-compatible BYOK AI Tutor** (`OpenRouter`, `Groq`, local `Ollama`, etc.) stored strictly in `localStorage`.

## Tech Stack

- **UI:** React 19, TypeScript 5.9, Tailwind CSS 4, `lucide-react`
- **Build & PWA:** Vite 8, `vite-plugin-pwa`
- **Mobile:** Capacitor 6 (`@capacitor/android`, `@capacitor-community/speech-recognition`, `@capacitor-community/text-to-speech`)
- **Data & Writing:** Dexie 4 (IndexedDB), `hanzi-writer` & `hanzi-writer-data`
- **Testing:** Vitest 2

## Quick Start

Requires **Node.js `>=20.19.0`** for Vite 8 production builds.

```bash
npm install
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `5173` |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit & curriculum integrity test suite |
| `npm run build` | Sync Hanzi stroke data, typecheck, and build production bundle |
| `npm run preview` | Preview production build locally on port `4173` |
| `npm run sync:hanzi` | Sync offline `hanzi-writer-data` assets |
| `npm run build:dict` | Rebuild bundled dictionary data |

## Offline Backup & Privacy

All progress, streaks, XP, SM-2 flashcards, voice preferences, and optional BYOK AI settings stay locally on your device (`HanziPathDB` IndexedDB + `localStorage`). Use **Profile → Offline Backup & Data Management** to export or restore a JSON backup anytime.
