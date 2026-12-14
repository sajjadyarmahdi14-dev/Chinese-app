# HanziPath — 100% Free, Offline-First English-to-Chinese Learning PWA

HanziPath is a zero-cost, ad-free, offline-capable Progressive Web App (PWA) modeled after HelloChinese to teach Mandarin Chinese from English. Everything runs client-side with native browser APIs, bundled stroke data, and IndexedDB persistence.

## Features

- **Module 0 — Pinyin & Tones Mastery Lab:** Interactive Initials & Finals chart with representative `zh-CN` audio, visual 4 Tones + Neutral Tone SVG pitch contours, and tone-discrimination ear training drills.
- **Skill Tree Roadmap (HSK 1–6 Ready):** Modular JSON curriculum (`src/data/curriculum/units/*.json`) shipping 5 full HSK 1 units (10 complete interactive lessons) plus locked HSK 2–6 expansion milestones. See [`CURRICULUM_SCHEMA.md`](./CURRICULUM_SCHEMA.md).
- **5-Stage Interactive Lessons:**
  1. Intro & Grammar Card (toggleable Pinyin / Hanzi-only)
  2. Vocabulary Cards with literal breakdowns, radical clues, Normal (`1.0x`) / Slow (`0.6x`) TTS, and optional `SpeechRecognition` speaking practice
  3. Hanzi Writing Studio powered by `hanzi-writer` (Watch → Guided Trace → Freehand Quiz) with offline precached stroke JSONs
  4. Mixed Drills (Listening, Tone Discrimination, Sentence Builder, Matching Pairs, Fill-in-the-Blank)
  5. Summary & automatic SM-2 Spaced Repetition scheduling
- **Characters (Hanzi) Tab:** Searchable dictionary of unlocked characters with radical breakdowns and an on-demand `hanzi-writer` practice pad.
- **Review (SM-2 SRS) Tab:** Meaning, Listening, and Writing review modes with Again/Hard/Good/Easy intervals.
- **Profile & Settings:** Streaks, XP, Pinyin toggle, Mandarin TTS voice picker & diagnostics, JSON Export/Import backup, and dark/light theme.
- **Optional BYOK AI Tutor:** Configure any OpenAI-compatible endpoint (`OpenRouter`, `Groq`, local `Ollama`, etc.), auto-detect free models (`GET /models`), test connectivity, chat in HSK-graded Mandarin roleplays, explain sentences inline, and generate custom practice on tricky SRS words.

## Quick Start

```bash
npm install
npm run dev
```

## Production Build (PWA + Offline Stroke Sync)

```bash
npm run build
npm run preview
```
