import type { DictionaryEntry, DictionaryExample } from '../types/app';
import type { LessonData } from '../types/curriculum';
import { getAllLessons } from '../data/curriculum';
import { PHRASEBOOK_ENTRIES } from '../data/phrasebookData';
import { CORE_LEXICON_ENTRIES } from '../data/coreLexiconData';
import {
  normalizeNumberedQuery,
  stripPinyinTones,
  toNumberedPinyin,
} from '../utils/pinyinUtils';

function parseUnitAndHsk(unitId: string): number | undefined {
  const m = unitId.match(/unit-(\d+)/);
  if (!m) return undefined;
  const unitNum = Number(m[1]);
  if (unitNum <= 0) return undefined;
  return Math.min(9, Math.ceil(unitNum / 5));
}

function collectLessonSentences(lesson: LessonData): DictionaryExample[] {
  const out: DictionaryExample[] = [];
  for (const gp of lesson.introCard.grammarPoints) {
    if (gp.example?.hanzi) out.push(gp.example);
  }
  for (const d of lesson.drills) {
    if (d.type === 'listening') {
      const opt = d.options.find((o) => o.id === d.correctOptionId);
      if (opt?.hanzi && opt.pinyin) {
        out.push({ hanzi: opt.hanzi, pinyin: opt.pinyin, english: opt.label });
      }
    } else if (d.type === 'sentence-builder') {
      out.push({ hanzi: d.fullHanzi, pinyin: d.fullPinyin, english: d.englishPrompt });
    } else if (d.type === 'fill-blank') {
      const opt = d.options.find((o) => o.id === d.correctOptionId);
      if (opt) {
        out.push({
          hanzi: `${d.sentenceBefore}${opt.hanzi}${d.sentenceAfter}`,
          pinyin: `${d.sentencePinyinBefore}${opt.pinyin}${d.sentencePinyinAfter}`.trim(),
          english: d.englishTranslation,
        });
      }
    }
  }
  return out;
}

let cachedOfflineIndex: DictionaryEntry[] | null = null;

/**
 * Builds and caches the unified offline dictionary combining all curriculum words (HSK 1–9),
 * Daily Slang & Phrasebook entries, and Core Lexicon entries deduplicated by Hanzi.
 */
export function getOfflineDictionaryEntries(): DictionaryEntry[] {
  if (cachedOfflineIndex) return cachedOfflineIndex;

  const byHanzi = new Map<string, DictionaryEntry>();

  const upsert = (entry: DictionaryEntry) => {
    const key = entry.hanzi.trim();
    const existing = byHanzi.get(key);
    if (!existing) {
      byHanzi.set(key, entry);
      return;
    }
    // Merge unique examples & preserve richer usage notes/HSK metadata
    const seenEx = new Set(existing.examples.map((e) => e.hanzi));
    const mergedExamples = [...existing.examples];
    for (const ex of entry.examples) {
      if (!seenEx.has(ex.hanzi) && mergedExamples.length < 2) {
        seenEx.add(ex.hanzi);
        mergedExamples.push(ex);
      }
    }
    byHanzi.set(key, {
      ...existing,
      usageNote: existing.usageNote || entry.usageNote,
      partOfSpeech: existing.partOfSpeech || entry.partOfSpeech,
      hskLevel: existing.hskLevel ?? entry.hskLevel,
      register: existing.register ?? entry.register,
      examples: mergedExamples,
    });
  };

  // 1. Curriculum vocabulary (Units 1–45)
  for (const lesson of getAllLessons()) {
    const hskLevel = parseUnitAndHsk(lesson.unitId);
    const poolExamples = collectLessonSentences(lesson);

    for (const v of lesson.vocabulary) {
      const examples: DictionaryExample[] = [];
      if (v.exampleSentence) {
        examples.push(v.exampleSentence);
      }
      for (const s of poolExamples) {
        if (s.hanzi.includes(v.hanzi) && !examples.some((e) => e.hanzi === s.hanzi)) {
          examples.push(s);
          if (examples.length >= 2) break;
        }
      }
      if (examples.length === 0) {
        examples.push({
          hanzi: `我们在《${lesson.title.split('(')[0].trim()}》学习“${v.hanzi}”。`,
          pinyin: `Wǒmen xuéxí "${v.pinyin}".`,
          english: `Key HSK ${hskLevel ?? 1} word: ${v.english}.`,
        });
      }

      upsert({
        id: `curr:${v.hanzi}`,
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        pinyinNormalized: stripPinyinTones(v.pinyin),
        pinyinNumbered: toNumberedPinyin(v.pinyin),
        english: v.english,
        partOfSpeech: v.partOfSpeech,
        register: hskLevel && hskLevel >= 7 ? 'formal' : 'neutral',
        usageNote:
          [v.literalBreakdown, v.radicalHint].filter(Boolean).join(' • ') ||
          `Featured in HSK ${hskLevel ?? 1} (${lesson.title}).`,
        hskLevel,
        category: lesson.title,
        source: 'curriculum',
        examples,
      });
    }
  }

  // 2. Daily Slang & Survival Phrasebook
  for (const p of PHRASEBOOK_ENTRIES) {
    upsert({
      id: `slang:${p.hanzi}`,
      hanzi: p.hanzi,
      pinyin: p.pinyin,
      pinyinNormalized: stripPinyinTones(p.pinyin),
      pinyinNumbered: toNumberedPinyin(p.pinyin),
      english: p.english,
      partOfSpeech: 'phrase',
      register: p.register,
      usageNote: `Literal: ${p.literalMeaning}. ${p.culturalTip}`,
      category: p.category,
      source: 'slang',
      examples: [p.example],
    });
  }

  // 3. Core Lexicon entries
  for (const c of CORE_LEXICON_ENTRIES) {
    upsert(c);
  }

  cachedOfflineIndex = Array.from(byHanzi.values());
  return cachedOfflineIndex;
}

export type DictionarySourceFilter = 'all' | 'curriculum' | 'slang' | 'core' | 'ai-cached';

export function searchDictionaryEntries(
  allEntries: DictionaryEntry[],
  rawQuery: string,
  sourceFilter: DictionarySourceFilter = 'all',
  limit = 60
): DictionaryEntry[] {
  const pool =
    sourceFilter === 'all'
      ? allEntries
      : allEntries.filter((e) => e.source === sourceFilter);

  const q = rawQuery.trim();
  if (!q) {
    return pool.slice(0, limit);
  }

  const qLower = q.toLowerCase();
  const qPinyin = stripPinyinTones(qLower);
  const qNumbered = normalizeNumberedQuery(qLower);
  const hasDigits = /\d/.test(qNumbered);
  const escaped = qLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRegex = new RegExp(`\\b${escaped}\\b`, 'i');

  const scored: { entry: DictionaryEntry; score: number }[] = [];

  for (const entry of pool) {
    let score = 0;

    // Hanzi match
    if (entry.hanzi === q) score = Math.max(score, 1000);
    else if (entry.hanzi.startsWith(q)) score = Math.max(score, 720);
    else if (entry.hanzi.includes(q)) score = Math.max(score, 440);

    // Pinyin match (tone-agnostic and numbered tone match)
    if (hasDigits && qNumbered) {
      const compactNum = entry.pinyinNumbered.replace(/\s+/g, '');
      if (compactNum === qNumbered || entry.pinyinNumbered === qLower) {
        score = Math.max(score, 960);
      } else if (compactNum.startsWith(qNumbered)) {
        score = Math.max(score, 620);
      } else if (compactNum.includes(qNumbered)) {
        score = Math.max(score, 360);
      }
    } else if (qPinyin) {
      if (entry.pinyinNormalized === qPinyin) {
        score = Math.max(score, 950);
      } else if (entry.pinyinNormalized.startsWith(qPinyin)) {
        score = Math.max(score, 600);
      } else if (entry.pinyinNormalized.includes(qPinyin)) {
        score = Math.max(score, 320);
      }
    }

    // English definition match
    const engLower = entry.english.toLowerCase();
    if (engLower === qLower) {
      score = Math.max(score, 940);
    } else if (wordRegex.test(engLower)) {
      score = Math.max(score, engLower.startsWith(qLower) ? 780 : 640);
    } else if (engLower.includes(qLower)) {
      score = Math.max(score, 300);
    }

    // Usage / category subtle boost if matched nothing stronger
    if (score === 0 && entry.usageNote?.toLowerCase().includes(qLower)) {
      score = 120;
    }

    if (score > 0) {
      // Slight preference for lower HSK / core everyday words on ties
      const tieBonus = entry.hskLevel ? Math.max(0, 10 - entry.hskLevel) : 5;
      scored.push({ entry, score: score + tieBonus });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.hanzi.length - b.entry.hanzi.length);
  return scored.slice(0, limit).map((s) => s.entry);
}
