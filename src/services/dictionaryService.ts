import type {
  CedictCompactTuple,
  DictionaryEntry,
  DictionaryExample,
} from '../types/app';
import type { CharacterFocus, LessonData } from '../types/curriculum';
import { getAllLessons } from '../data/curriculum';
import { PHRASEBOOK_ENTRIES } from '../data/phrasebookData';
import { CORE_LEXICON_ENTRIES } from '../data/coreLexiconData';
import { loadCedictFromIDB, saveCedictToIDB } from '../db/storage';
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

/** Precomputed fast search metadata kept off the serialized DictionaryEntry object. */
interface SearchMeta {
  engLower: string;
  coreDefs: string[];
  coreDefsJoined: string;
  pNumCompact: string;
  hskBoost: number;
  sourceBoost: number;
  variantPenalty: number;
  hasExamples: boolean;
}

const searchMetaCache = new WeakMap<DictionaryEntry, SearchMeta>();
const charFocusMap = new Map<string, CharacterFocus>();
let cachedBaseEntries: DictionaryEntry[] | null = null;
let cachedFullEntries: DictionaryEntry[] | null = null;
let cachedSentencePool: DictionaryExample[] | null = null;
let cedictLoadPromise: Promise<DictionaryEntry[]> | null = null;

function cleanDefinitionForMatch(def: string): string {
  return def
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeMeta(entry: DictionaryEntry): SearchMeta {
  const existing = searchMetaCache.get(entry);
  if (existing) return existing;

  const rawDefs =
    entry.definitions && entry.definitions.length > 0
      ? entry.definitions
      : entry.english
          .split(/[;；]/)
          .map((s) => s.trim())
          .filter(Boolean);

  const coreDefs: string[] = [];
  const pushCore = (s: string) => {
    if (s && !coreDefs.includes(s)) coreDefs.push(s);
  };
  for (const d of rawDefs) {
    pushCore(cleanDefinitionForMatch(d));
    for (const part of d.split(/[,;/]/)) {
      pushCore(cleanDefinitionForMatch(part));
    }
  }

  const parts = entry.pinyinNumbered ? entry.pinyinNumbered.split(/\s+/) : [];
  const pNumCompact =
    parts.length > 1 ? parts[parts.length - 1] : entry.pinyinNumbered.replace(/\s+/g, '');

  const hskBoost = entry.hskLevel ? Math.max(200, 1500 - entry.hskLevel * 150) : 0;
  const sourceBoost =
    entry.source === 'curriculum'
      ? 520
      : entry.source === 'slang'
        ? 400
        : entry.source === 'core'
          ? 320
          : entry.source === 'ai-cached'
            ? 240
            : 0;

  const engLower = entry.english.toLowerCase();
  const firstRawLower = (rawDefs[0] ?? engLower).toLowerCase();
  const variantPenalty =
    entry.source === 'cedict' &&
    !entry.hskLevel &&
    (/\((classical|archaic|literary|dialect|wu dialect|cantonese|hakka|min nan|feminine name)\)|^(surname |variant of |old variant of |used in )|name of a /i.test(
      firstRawLower
    ))
      ? -1100
      : 0;

  const meta: SearchMeta = {
    engLower,
    coreDefs,
    coreDefsJoined: coreDefs.join('\n'),
    pNumCompact,
    hskBoost,
    sourceBoost,
    variantPenalty,
    hasExamples: entry.examples.length > 0,
  };
  searchMetaCache.set(entry, meta);
  return meta;
}

function containsWholeWord(haystack: string, word: string): boolean {
  let idx = haystack.indexOf(word);
  while (idx !== -1) {
    const beforeOk = idx === 0 || haystack.charCodeAt(idx - 1) === 32;
    const afterIdx = idx + word.length;
    const afterOk = afterIdx === haystack.length || haystack.charCodeAt(afterIdx) === 32;
    if (beforeOk && afterOk) return true;
    idx = haystack.indexOf(word, idx + 1);
  }
  return false;
}

function getAllOfflineSentences(): DictionaryExample[] {
  if (cachedSentencePool) return cachedSentencePool;
  const pool: DictionaryExample[] = [];
  const seen = new Set<string>();
  const push = (ex?: DictionaryExample) => {
    if (!ex?.hanzi || seen.has(ex.hanzi)) return;
    seen.add(ex.hanzi);
    pool.push(ex);
  };
  for (const lesson of getAllLessons()) {
    for (const v of lesson.vocabulary) push(v.exampleSentence);
    for (const ex of collectLessonSentences(lesson)) push(ex);
  }
  for (const p of PHRASEBOOK_ENTRIES) push(p.example);
  for (const c of CORE_LEXICON_ENTRIES) {
    for (const ex of c.examples) push(ex);
  }
  cachedSentencePool = pool;
  return pool;
}

/** Finds up to 2 offline example sentences from curriculum/phrasebook/lexicon containing a word. */
export function findContextualExamplesOffline(hanzi: string, max = 2): DictionaryExample[] {
  const clean = hanzi.trim();
  if (!clean) return [];
  const pool = getAllOfflineSentences();
  const hits: DictionaryExample[] = [];
  for (const ex of pool) {
    if (ex.hanzi.includes(clean)) {
      hits.push(ex);
      if (hits.length >= max) break;
    }
  }
  return hits;
}

export function getCharacterRadicalInfo(char: string): CharacterFocus | undefined {
  if (charFocusMap.size === 0) {
    getOfflineDictionaryEntries();
  }
  return charFocusMap.get(char.trim().charAt(0));
}

function buildCuratedEntries(): Map<string, DictionaryEntry> {
  const byHanzi = new Map<string, DictionaryEntry>();

  const upsert = (entry: DictionaryEntry) => {
    const key = entry.hanzi.trim();
    const existing = byHanzi.get(key);
    if (!existing) {
      byHanzi.set(key, entry);
      return;
    }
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
      traditional: existing.traditional || entry.traditional,
      definitions: existing.definitions?.length ? existing.definitions : entry.definitions,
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

    for (const ch of lesson.characters) {
      if (!charFocusMap.has(ch.char)) {
        charFocusMap.set(ch.char, ch);
      }
    }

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

      upsert({
        id: `curr:${v.hanzi}`,
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        pinyinNormalized: stripPinyinTones(v.pinyin),
        pinyinNumbered: toNumberedPinyin(v.pinyin),
        english: v.english,
        definitions: v.english
          .split(/[;；]/)
          .map((d) => d.trim())
          .filter(Boolean),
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
      definitions: p.english
        .split(/[;；]/)
        .map((d) => d.trim())
        .filter(Boolean),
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
    upsert({
      ...c,
      definitions:
        c.definitions ??
        c.english
          .split(/[;；]/)
          .map((d) => d.trim())
          .filter(Boolean),
    });
  }

  return byHanzi;
}

/**
 * Synchronous base dictionary (~2,200 curated HSK 1–9 + Daily Slang + Core Lexicon entries)
 * returned immediately while the full 42,000+ CC-CEDICT dataset hydrates asynchronously.
 */
export function getOfflineDictionaryEntries(): DictionaryEntry[] {
  if (cachedFullEntries) return cachedFullEntries;
  if (cachedBaseEntries) return cachedBaseEntries;

  const byHanzi = buildCuratedEntries();
  const list = Array.from(byHanzi.values());
  for (const e of list) computeMeta(e);
  cachedBaseEntries = list;
  return cachedBaseEntries;
}

function hydrateCedictTuples(tuples: CedictCompactTuple[]): DictionaryEntry[] {
  const byHanzi = buildCuratedEntries();

  for (const tuple of tuples) {
    const [simp, trad, pinyin, pn, defs, hsk] = tuple;
    if (!simp) continue;

    const existing = byHanzi.get(simp);
    if (existing) {
      // Enrich curated curriculum/slang entry with Traditional form + extra CC-CEDICT senses
      const existingDefs = existing.definitions ?? [existing.english];
      const mergedDefs = [...existingDefs];
      for (const d of defs) {
        if (!mergedDefs.some((x) => x.toLowerCase() === d.toLowerCase()) && mergedDefs.length < 6) {
          mergedDefs.push(d);
        }
      }
      byHanzi.set(simp, {
        ...existing,
        traditional: trad || existing.traditional,
        hskLevel: existing.hskLevel ?? (hsk > 0 ? hsk : undefined),
        definitions: mergedDefs,
      });
    } else {
      const hskTag = hsk > 0 ? hsk : undefined;
      const entry: DictionaryEntry = {
        id: `cedict:${simp}`,
        hanzi: simp,
        traditional: trad || undefined,
        pinyin,
        pinyinNormalized: pn || stripPinyinTones(pinyin),
        pinyinNumbered: toNumberedPinyin(pinyin),
        english: defs.join('; '),
        definitions: defs,
        register: defs.some((d) => d.includes('(slang)') || d.includes('(coll.)'))
          ? 'casual'
          : defs.some((d) => d.includes('idiom'))
            ? 'idiom'
            : hskTag && hskTag >= 7
              ? 'formal'
              : 'neutral',
        hskLevel: hskTag,
        source: 'cedict',
        examples: [],
      };
      byHanzi.set(simp, entry);
    }
  }

  const all = Array.from(byHanzi.values());
  for (const e of all) computeMeta(e);
  return all;
}

/**
 * Lazily loads CC-CEDICT from IndexedDB or `/dict/cedict-compact.json` (respecting Vite BASE_URL
 * for GitHub Pages `/Chinese-app/` and Capacitor Android `./`), caches into Dexie, and merges
 * seamlessly with curriculum, phrasebook slang, and core entries.
 */
export async function loadFullDictionaryEntries(): Promise<{
  entries: DictionaryEntry[];
  cedictCount: number;
}> {
  if (cachedFullEntries) {
    return { entries: cachedFullEntries, cedictCount: cachedFullEntries.length };
  }

  if (!cedictLoadPromise) {
    cedictLoadPromise = (async () => {
      // 1. Check Dexie IndexedDB cache first
      const idbHit = await loadCedictFromIDB();
      if (idbHit?.entries?.length) {
        cachedFullEntries = hydrateCedictTuples(idbHit.entries);
        return cachedFullEntries;
      }

      // 2. Fetch compact static JSON from public/dict/cedict-compact.json
      const baseUrl = import.meta.env.BASE_URL || '/';
      const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      const res = await fetch(`${normalizedBase}dict/cedict-compact.json`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} loading CC-CEDICT`);
      }
      const payload = (await res.json()) as {
        v?: number;
        count?: number;
        entries?: CedictCompactTuple[];
      };
      const tuples = Array.isArray(payload.entries) ? payload.entries : [];
      if (tuples.length > 0) {
        void saveCedictToIDB(tuples, String(payload.v ?? 2));
        cachedFullEntries = hydrateCedictTuples(tuples);
        return cachedFullEntries;
      }
      return getOfflineDictionaryEntries();
    })().catch(() => {
      cedictLoadPromise = null;
      return getOfflineDictionaryEntries();
    });
  }

  const entries = await cedictLoadPromise;
  return { entries, cedictCount: entries.length };
}

export type DictionarySourceFilter =
  | 'all'
  | 'hsk-1-3'
  | 'hsk-4-6'
  | 'hsk-7-9'
  | 'slang'
  | 'ai-cached';

export function matchesDictionaryFilter(
  entry: DictionaryEntry,
  filter: DictionarySourceFilter
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'hsk-1-3':
      return entry.hskLevel !== undefined && entry.hskLevel >= 1 && entry.hskLevel <= 3;
    case 'hsk-4-6':
      return entry.hskLevel !== undefined && entry.hskLevel >= 4 && entry.hskLevel <= 6;
    case 'hsk-7-9':
      return entry.hskLevel !== undefined && entry.hskLevel >= 7 && entry.hskLevel <= 9;
    case 'slang':
      return (
        entry.source === 'slang' ||
        entry.register === 'slang' ||
        entry.register === 'casual' ||
        entry.register === 'idiom'
      );
    case 'ai-cached':
      return entry.source === 'ai-cached';
  }
}

/**
 * Fast (<50ms across 42,000+ entries) multi-mode relevance search across English, Pinyin, and Hanzi.
 */
export function searchDictionaryEntries(
  allEntries: DictionaryEntry[],
  rawQuery: string,
  sourceFilter: DictionarySourceFilter = 'all',
  limit = 60
): DictionaryEntry[] {
  const q = rawQuery.trim();

  if (!q) {
    const out: DictionaryEntry[] = [];
    for (const entry of allEntries) {
      if (matchesDictionaryFilter(entry, sourceFilter)) {
        out.push(entry);
        if (out.length >= limit) break;
      }
    }
    return out;
  }

  const qLower = q.toLowerCase();
  const qCleanEng = qLower.replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
  const isMultiWord = qCleanEng.includes(' ');
  const isPureHanzi = /^[\u4e00-\u9fff]+$/.test(q);
  const qPinyin = isPureHanzi ? '' : stripPinyinTones(qLower);
  const qNumbered = isPureHanzi ? '' : normalizeNumberedQuery(qLower);
  const hasDigits = /\d/.test(qNumbered);

  const scored: { entry: DictionaryEntry; score: number }[] = [];

  for (const entry of allEntries) {
    if (!matchesDictionaryFilter(entry, sourceFilter)) continue;

    const meta = computeMeta(entry);
    let score = 0;

    // 1. Hanzi / Traditional match
    if (entry.hanzi === q) {
      score = 20000;
    } else if (entry.traditional && entry.traditional === q) {
      score = 19500;
    } else if (entry.hanzi.startsWith(q)) {
      score = 12500;
    } else if (entry.hanzi.includes(q)) {
      score = 7200;
    }

    // 2. Pinyin match (exact numbered, exact toneless, prefix, substring)
    if (hasDigits && qNumbered) {
      if (meta.pNumCompact === qNumbered || entry.pinyinNumbered === qLower) {
        score = Math.max(score, 17800);
      } else if (meta.pNumCompact.startsWith(qNumbered)) {
        score = Math.max(score, 11200);
      } else if (meta.pNumCompact.includes(qNumbered)) {
        score = Math.max(score, 5200);
      }
    } else if (qPinyin) {
      if (entry.pinyinNormalized === qPinyin) {
        score = Math.max(score, 17000);
      } else if (entry.pinyinNormalized.startsWith(qPinyin)) {
        score = Math.max(score, 9800);
      } else if (!isMultiWord && entry.pinyinNormalized.includes(qPinyin) && qPinyin.length >= 3) {
        score = Math.max(score, 3200);
      }
    }

    // 3. English definition match (fast pre-filter via coreDefsJoined, prioritizing exact primary gloss)
    if (qCleanEng && !isPureHanzi) {
      if (meta.coreDefsJoined.includes(qCleanEng)) {
        for (let i = 0; i < meta.coreDefs.length; i++) {
          const defClean = meta.coreDefs[i];
          if (!defClean.includes(qCleanEng)) continue;
          const verbBare = defClean.startsWith('to ') ? defClean.slice(3) : '';
          if (defClean === qCleanEng || verbBare === qCleanEng) {
            const exactScore = i === 0 ? 18500 : Math.max(14500, 16800 - i * 400);
            if (exactScore > score) score = exactScore;
            break;
          }
          if (
            defClean.startsWith(`${qCleanEng} `) ||
            (verbBare && verbBare.startsWith(`${qCleanEng} `))
          ) {
            const prefixWordScore = i === 0 ? 11800 : Math.max(8500, 10600 - i * 350);
            if (prefixWordScore > score) score = prefixWordScore;
          } else if (containsWholeWord(defClean, qCleanEng)) {
            const wholeScore = i === 0 ? 8600 : Math.max(5400, 7400 - i * 300);
            if (wholeScore > score) score = wholeScore;
          }
        }
      }

      if (score < 4200 && meta.engLower.includes(qLower)) {
        score = Math.max(score, containsWholeWord(meta.engLower, qLower) ? 3800 : 1800);
      }
    }

    // 4. Usage / category fallback match
    if (score === 0 && entry.usageNote?.toLowerCase().includes(qLower)) {
      score = 900;
    }

    if (score > 0) {
      // Frequency, HSK 1-6, and headword-conciseness ranking
      let lengthBonus = 0;
      if (!isMultiWord) {
        const len = entry.hanzi.length;
        lengthBonus = len <= 2 ? 420 - len * 40 : len === 3 ? 80 : -len * 55;
      }
      const rankScore =
        score +
        meta.hskBoost +
        meta.sourceBoost +
        meta.variantPenalty +
        (meta.hasExamples ? 160 : 0) +
        lengthBonus;
      scored.push({ entry, score: rankScore });
    }
  }

  scored.sort(
    (a, b) => b.score - a.score || a.entry.hanzi.length - b.entry.hanzi.length
  );
  return scored.slice(0, limit).map((s) => s.entry);
}

export interface SegmentedMandarinToken {
  text: string;
  isChinese: boolean;
  entry?: DictionaryEntry;
}

/**
 * Builds a fast O(1) Hanzi -> DictionaryEntry lookup map prioritizing rich curriculum/slang/core
 * entries first, then CC-CEDICT entries.
 */
export function buildHanziLookupMap(
  entries: DictionaryEntry[]
): Map<string, DictionaryEntry> {
  const map = new Map<string, DictionaryEntry>();
  for (const entry of entries) {
    if (!map.has(entry.hanzi)) {
      map.set(entry.hanzi, entry);
    }
  }
  return map;
}

/**
 * Segments a Chinese sentence into clickable dictionary word tokens using greedy longest-match
 * (4 down to 1 chars) while preserving punctuation, spaces, and Latin text cleanly.
 */
export function tokenizeMandarinSentence(
  text: string,
  lookupMap: Map<string, DictionaryEntry>
): SegmentedMandarinToken[] {
  const tokens: SegmentedMandarinToken[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    const isCjk = ch >= '\u4e00' && ch <= '\u9fff';

    if (!isCjk) {
      let j = i + 1;
      while (j < text.length && !(text[j] >= '\u4e00' && text[j] <= '\u9fff')) {
        j += 1;
      }
      tokens.push({ text: text.slice(i, j), isChinese: false });
      i = j;
      continue;
    }

    let matchedEntry: DictionaryEntry | undefined;
    let matchedLen = 1;
    const maxLen = Math.min(4, text.length - i);

    for (let len = maxLen; len >= 2; len -= 1) {
      const slice = text.slice(i, i + len);
      const hit = lookupMap.get(slice);
      if (hit) {
        matchedEntry = hit;
        matchedLen = len;
        break;
      }
    }

    if (!matchedEntry) {
      matchedEntry = lookupMap.get(ch);
    }

    tokens.push({
      text: text.slice(i, i + matchedLen),
      isChinese: true,
      entry: matchedEntry,
    });
    i += matchedLen;
  }

  return tokens;
}

/**
 * Looks up a Chinese token in the offline map or synthesizes a helpful entry from Radical Focus data.
 */
export function lookupOrSynthesizeWord(
  hanzi: string,
  lookupMap: Map<string, DictionaryEntry>
): DictionaryEntry {
  const direct = lookupMap.get(hanzi);
  if (direct) return direct;

  const rad = getCharacterRadicalInfo(hanzi);
  return {
    id: `peek:${hanzi}`,
    hanzi,
    pinyin: rad?.pinyin ?? '',
    pinyinNormalized: stripPinyinTones(rad?.pinyin ?? ''),
    pinyinNumbered: toNumberedPinyin(rad?.pinyin ?? ''),
    english: rad?.meaning ?? 'Mandarin word / character',
    definitions: rad?.meaning ? [rad.meaning] : ['Mandarin word / character'],
    usageNote: rad
      ? `Radical: ${rad.radical} (${rad.radicalMeaning}). ${rad.mnemonic}`
      : undefined,
    source: 'core',
    examples: findContextualExamplesOffline(hanzi, 2),
  };
}
