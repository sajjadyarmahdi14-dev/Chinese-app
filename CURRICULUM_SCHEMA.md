# HanziPath Modular Curriculum Schema (`CURRICULUM_SCHEMA.md`)

HanziPath automatically discovers and loads any unit JSON placed under `src/data/curriculum/units/*.json` at build time via `import.meta.glob('./units/*.json', { eager: true })`. You can add **HSK 2 through HSK 6** units without modifying any UI code.

---

## Adding a New Unit (Zero UI Code Changes)

1. Create a file such as `src/data/curriculum/units/unit6.json`.
2. Follow the `CurriculumUnit` schema documented below.
3. Run `npm run build` — `scripts/sync-hanzi-data.mjs` will automatically extract every CJK character inside `src/data/curriculum/` and copy its offline stroke-order JSON from `node_modules/hanzi-writer-data/` into `public/hanzi-data/` for Service Worker precaching.
4. Optionally update `src/data/curriculum/milestones.json` to mark the corresponding `hskLevel` milestone `"locked": false`.

---

## `CurriculumUnit` JSON Schema

```jsonc
{
  "id": "unit-6",
  "unitNumber": 6,
  "hskLevel": 2,                   // 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  "title": "Weather & Seasons",
  "subtitle": "Talk about rain, temperature, and comparisons with 比",
  "icon": "⛅",
  "accentColor": "emerald",        // "emerald" | "sky" | "amber" | "rose" | "violet"
  "lessons": [ /* LessonData[] */ ]
}
```

### `LessonData`

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique lesson identifier (e.g. `"u6-l1"`). |
| `unitId` | `string` | Parent unit ID (`"unit-6"`). |
| `order` | `number` | Display order within the unit (`1`, `2`, ...). |
| `title` | `string` | Short lesson title shown on the Skill Tree node. |
| `description` | `string` | Concise summary of lesson goals. |
| `xpReward` | `number` | Base XP awarded on completion. |
| `estimatedMinutes` | `number` | Estimated duration in minutes. |
| `introCard` | `GrammarIntroCard` | Stage 1 grammar rules + cultural note. |
| `vocabulary` | `VocabItem[]` | Stage 2 vocabulary cards (pushed to SM-2 SRS on finish). |
| `characters` | `CharacterFocus[]` | Stage 3 `hanzi-writer` targets (unlocked in Characters tab + pushed to SRS). |
| `drills` | `DrillItem[]` | Stage 4 interactive drills (5 types supported). |

---

## Supported Drill Types (`drills[]`)

### 1. `"listening"`
Plays `audioText` via `zh-CN` TTS; user chooses the matching meaning/Hanzi option.
```json
{
  "id": "u6-l1-d1",
  "type": "listening",
  "prompt": "Listen and choose the matching meaning.",
  "audioText": "今天很热",
  "audioPinyin": "Jīntiān hěn rè",
  "options": [
    { "id": "a", "hanzi": "今天很热", "pinyin": "Jīntiān hěn rè", "label": "Today is very hot" }
  ],
  "correctOptionId": "a",
  "explanation": "热 (rè) means hot."
}
```

### 2. `"tone"`
Tone discrimination quiz across 4 tone candidates (`toneNumber`: `1 | 2 | 3 | 4 | 5`).
```json
{
  "id": "u6-l1-d2",
  "type": "tone",
  "prompt": "Select the matching tone.",
  "audioText": "热",
  "baseSyllable": "re",
  "options": [
    { "id": "t4", "hanzi": "热", "pinyin": "rè", "toneNumber": 4 }
  ],
  "correctOptionId": "t4",
  "explanation": "热 (rè) uses the sharp falling 4th tone."
}
```

### 3. `"sentence-builder"`
User taps scrambled word `tiles` to match `correctSequence`. Extra distractor tiles may be included inside `tiles`.
```json
{
  "id": "u6-l1-d3",
  "type": "sentence-builder",
  "prompt": "Translate: 'Today is very hot.'",
  "englishPrompt": "Today is very hot.",
  "tiles": [
    { "id": "t1", "hanzi": "热", "pinyin": "rè" },
    { "id": "t2", "hanzi": "今天", "pinyin": "jīntiān" },
    { "id": "t3", "hanzi": "很", "pinyin": "hěn" }
  ],
  "correctSequence": ["今天", "很", "热"],
  "fullHanzi": "今天很热。",
  "fullPinyin": "Jīntiān hěn rè.",
  "explanation": "Use 很 before adjectives instead of 是."
}
```

### 4. `"matching"`
User matches Hanzi/Pinyin tiles on the left with English translations on the right.
```json
{
  "id": "u6-l1-d4",
  "type": "matching",
  "prompt": "Match the pairs.",
  "pairs": [
    { "id": "p1", "hanzi": "热", "pinyin": "rè", "english": "hot" },
    { "id": "p2", "hanzi": "冷", "pinyin": "lěng", "english": "cold" }
  ],
  "explanation": "Opposites help retain vocabulary quickly."
}
```

### 5. `"fill-blank"`
User selects the missing particle or word in a Chinese sentence.
```json
{
  "id": "u6-l1-d5",
  "type": "fill-blank",
  "prompt": "Complete the comparison.",
  "sentenceBefore": "今天",
  "sentenceAfter": "昨天热。",
  "sentencePinyinBefore": "Jīntiān ",
  "sentencePinyinAfter": " zuótiān rè.",
  "englishTranslation": "Today is hotter than yesterday.",
  "options": [
    { "id": "f1", "hanzi": "比", "pinyin": "bǐ" },
    { "id": "f2", "hanzi": "的", "pinyin": "de" }
  ],
  "correctOptionId": "f1",
  "explanation": "A + 比 + B + Adjective expresses 'A is more [adj] than B'."
}
```
