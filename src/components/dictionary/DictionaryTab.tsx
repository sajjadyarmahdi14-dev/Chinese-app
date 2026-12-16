import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookMarked,
  Check,
  Clock,
  Database,
  Globe,
  Lightbulb,
  Loader2,
  PenTool,
  Plus,
  Search,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  addWordToSRS,
  clearRecentDictSearches,
  db,
  getCachedDictionaryEntries,
  loadRecentDictSearches,
  saveDictionaryEntryToCache,
  saveRecentDictSearch,
} from '../../db/storage';
import {
  enrichDictionaryWordAI,
  isAIConfigured,
  lookupDictionaryWordAI,
} from '../../services/aiService';
import {
  findContextualExamplesOffline,
  getCharacterRadicalInfo,
  getOfflineDictionaryEntries,
  loadFullDictionaryEntries,
  matchesDictionaryFilter,
  searchDictionaryEntries,
  type DictionarySourceFilter,
} from '../../services/dictionaryService';
import { playCorrectSound, playTapSound } from '../../services/soundService';
import type { DictionaryEntry, DictionaryExample } from '../../types/app';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { Mascot } from '../common/Mascot';

const QUICK_SUGGESTIONS = [
  'you',
  '你好',
  'ni3 hao3',
  'coffee',
  '加油',
  'subway',
  'water',
  '太好了',
];

const REGISTER_BADGE: Record<NonNullable<DictionaryEntry['register']>, string> = {
  casual: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  slang: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300',
  neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  formal: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  idiom: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
};

const SOURCE_LABEL: Record<DictionaryEntry['source'], string> = {
  curriculum: 'HSK Curriculum',
  slang: 'Daily Slang',
  core: 'Core Lexicon',
  cedict: 'CC-CEDICT',
  'ai-cached': 'AI Enriched',
};

const TONE_1_CHARS = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2_CHARS = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3_CHARS = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4_CHARS = /[àèìòùǜÀÈÌÒÙǛ]/;

function getToneColorClass(syllable: string): string {
  if (TONE_1_CHARS.test(syllable)) return 'text-rose-600 dark:text-rose-400';
  if (TONE_2_CHARS.test(syllable)) return 'text-amber-600 dark:text-amber-400';
  if (TONE_3_CHARS.test(syllable)) return 'text-emerald-600 dark:text-emerald-400';
  if (TONE_4_CHARS.test(syllable)) return 'text-sky-600 dark:text-sky-400';
  return 'text-slate-500 dark:text-slate-400';
}

const ColoredPinyin: React.FC<{ pinyin: string; className?: string }> = ({
  pinyin,
  className = '',
}) => {
  const parts = useMemo(() => pinyin.split(/(\s+|')/), [pinyin]);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part || /^\s+$/.test(part) || part === "'") {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        return (
          <span key={idx} className={getToneColorClass(part)}>
            {part}
          </span>
        );
      })}
    </span>
  );
};

function mergeEntryList(
  baseEntries: DictionaryEntry[],
  cachedEntries: DictionaryEntry[]
): DictionaryEntry[] {
  if (cachedEntries.length === 0) return baseEntries;

  const cachedByHanzi = new Map<string, DictionaryEntry>();
  for (const c of cachedEntries) {
    cachedByHanzi.set(c.hanzi, c);
  }

  const seen = new Set<string>();
  const mergedBase = baseEntries.map((base) => {
    const cached = cachedByHanzi.get(base.hanzi);
    if (!cached) return base;
    seen.add(base.hanzi);

    const exSeen = new Set<string>();
    const combinedExamples: DictionaryExample[] = [];
    for (const ex of [...cached.examples, ...base.examples]) {
      if (ex?.hanzi && !exSeen.has(ex.hanzi)) {
        exSeen.add(ex.hanzi);
        combinedExamples.push(ex);
      }
    }

    return {
      ...base,
      ...cached,
      hskLevel: cached.hskLevel ?? base.hskLevel,
      traditional: cached.traditional ?? base.traditional,
      definitions:
        cached.definitions && cached.definitions.length > 0
          ? cached.definitions
          : base.definitions,
      examples: combinedExamples,
      usageNote: cached.usageNote ?? base.usageNote,
    };
  });

  const pureNewCached = cachedEntries.filter((c) => !seen.has(c.hanzi));
  return [...pureNewCached, ...mergedBase];
}

function getNormalizedDefinitions(entry: DictionaryEntry): string[] {
  if (entry.definitions && entry.definitions.length > 0) {
    return entry.definitions;
  }
  return entry.english
    .split(/\s*;\s*/)
    .map((d) => d.trim())
    .filter(Boolean);
}

export const DictionaryTab: React.FC = () => {
  const { aiConfig, isOnline, refreshData, setActiveTab, showToast } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<DictionarySourceFilter>('all');
  const [visibleLimit, setVisibleLimit] = useState(40);

  const [baseEntries, setBaseEntries] = useState<DictionaryEntry[]>(() =>
    getOfflineDictionaryEntries()
  );
  const [cedictCount, setCedictCount] = useState<number>(0);
  const [cedictLoading, setCedictLoading] = useState<boolean>(true);

  const [cachedEntries, setCachedEntries] = useState<DictionaryEntry[]>([]);
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadRecentDictSearches()
  );

  const [entryStack, setEntryStack] = useState<DictionaryEntry[]>([]);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [latestAiEntry, setLatestAiEntry] = useState<DictionaryEntry | null>(null);

  const [enrichLoading, setEnrichLoading] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const debounceTimerRef = useRef<number | null>(null);

  // Sync debounced query smoothly so typing stays 0ms snappy even over 44k entries
  useEffect(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    if (!inputQuery.trim()) {
      setSearchQuery('');
      return;
    }
    debounceTimerRef.current = window.setTimeout(() => {
      setSearchQuery(inputQuery);
    }, 85);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [inputQuery]);

  // Load user's saved SRS words and cached AI lookups
  const loadLocalState = useCallback(async () => {
    const [cached, cards] = await Promise.all([
      getCachedDictionaryEntries(),
      db.srsCards.toArray(),
    ]);
    setCachedEntries(cached);
    setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
  }, []);

  useEffect(() => {
    void loadLocalState();
  }, [loadLocalState]);

  // Lazily hydrate full CC-CEDICT offline lexicon (cached in Dexie after first load)
  useEffect(() => {
    let cancelled = false;
    setCedictLoading(true);
    loadFullDictionaryEntries()
      .then(({ entries, cedictCount: count }) => {
        if (!cancelled) {
          setBaseEntries(entries);
          setCedictCount(count);
        }
      })
      .catch(() => {
        // Keep baseEntries fallback seamlessly if offline before first dictionary fetch
      })
      .finally(() => {
        if (!cancelled) setCedictLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const combinedEntries = useMemo(
    () => mergeEntryList(baseEntries, cachedEntries),
    [baseEntries, cachedEntries]
  );

  // O(1) Hanzi map for instant character breakdown navigation inside detail modal
  const hanziLookupMap = useMemo(() => {
    const map = new Map<string, DictionaryEntry>();
    for (const entry of combinedEntries) {
      if (!map.has(entry.hanzi)) {
        map.set(entry.hanzi, entry);
      }
    }
    return map;
  }, [combinedEntries]);

  const filterCounts = useMemo(() => {
    const counts: Record<DictionarySourceFilter, number> = {
      all: combinedEntries.length,
      'hsk-1-3': 0,
      'hsk-4-6': 0,
      'hsk-7-9': 0,
      slang: 0,
      'ai-cached': 0,
    };
    for (const entry of combinedEntries) {
      if (matchesDictionaryFilter(entry, 'hsk-1-3')) counts['hsk-1-3'] += 1;
      if (matchesDictionaryFilter(entry, 'hsk-4-6')) counts['hsk-4-6'] += 1;
      if (matchesDictionaryFilter(entry, 'hsk-7-9')) counts['hsk-7-9'] += 1;
      if (matchesDictionaryFilter(entry, 'slang')) counts.slang += 1;
      if (entry.source === 'ai-cached') counts['ai-cached'] += 1;
    }
    return counts;
  }, [combinedEntries]);

  const allMatches = useMemo(
    () => searchDictionaryEntries(combinedEntries, searchQuery, sourceFilter, 400),
    [combinedEntries, searchQuery, sourceFilter]
  );

  const visibleResults = useMemo(
    () => allMatches.slice(0, visibleLimit),
    [allMatches, visibleLimit]
  );

  useEffect(() => {
    setVisibleLimit(40);
  }, [searchQuery, sourceFilter]);

  const selectedEntry = entryStack[entryStack.length - 1] ?? null;

  // Close modal with Escape
  useEffect(() => {
    if (!selectedEntry || writeTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEntryStack([]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEntry, writeTarget]);

  const applyImmediateQuery = (term: string, recordRecent = true) => {
    setInputQuery(term);
    setSearchQuery(term);
    setLatestAiEntry(null);
    setAiError(null);
    if (recordRecent && term.trim()) {
      setRecentSearches(saveRecentDictSearch(term));
    }
  };

  const openEntryDetail = (entry: DictionaryEntry) => {
    playTapSound();
    if (inputQuery.trim()) {
      setRecentSearches(saveRecentDictSearch(inputQuery));
    }
    setEnrichError(null);
    setEntryStack([entry]);
  };

  const handleInspectCharacter = (char: string) => {
    if (!char || (selectedEntry && selectedEntry.hanzi === char)) return;
    playTapSound();
    setEnrichError(null);

    const existing = hanziLookupMap.get(char);
    if (existing) {
      setEntryStack((prev) => [...prev, existing]);
      return;
    }

    const radicalInfo = getCharacterRadicalInfo(char);
    const synthesized: DictionaryEntry = {
      id: `char-${char}`,
      hanzi: char,
      pinyin: radicalInfo?.pinyin ?? '',
      pinyinNormalized: '',
      pinyinNumbered: '',
      english: radicalInfo?.meaning ?? 'Chinese character',
      definitions: radicalInfo?.meaning ? [radicalInfo.meaning] : ['Chinese character'],
      source: 'core',
      examples: findContextualExamplesOffline(char, 3),
      usageNote: radicalInfo
        ? `Radical: ${radicalInfo.radical} (${radicalInfo.radicalMeaning}). ${radicalInfo.mnemonic}`
        : undefined,
    };
    setEntryStack((prev) => [...prev, synthesized]);
  };

  const handleAddToSRS = async (entry: DictionaryEntry) => {
    const firstEx =
      entry.examples[0] ?? findContextualExamplesOffline(entry.hanzi, 1)[0];
    const res = await addWordToSRS({
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      english: entry.english,
      source: entry.source === 'slang' ? 'slang' : 'dictionary',
      hskLevel: entry.hskLevel,
      exampleHanzi: firstEx?.hanzi,
      examplePinyin: firstEx?.pinyin,
      exampleEnglish: firstEx?.english,
      usageNote: entry.usageNote,
    });
    setSavedHanzi((prev) => new Set(prev).add(entry.hanzi.trim()));
    playCorrectSound(1);
    await refreshData();
    showToast(
      res === 'added'
        ? `Added "${entry.hanzi}" to Review Deck`
        : `"${entry.hanzi}" updated in Review Deck`
    );
  };

  const handleDeepAILookup = async () => {
    const trimmed = inputQuery.trim();
    if (!trimmed || aiLoading) return;
    setAiError(null);

    if (!isOnline) {
      setAiError('You are offline right now. Connect to the internet to run AI Deep Lookup.');
      return;
    }
    if (!isAIConfigured(aiConfig)) {
      setActiveTab('profile');
      showToast('Configure a free OpenAI-compatible AI key in Profile to use AI Deep Lookup.');
      return;
    }

    setAiLoading(true);
    try {
      const entry = await lookupDictionaryWordAI(aiConfig, trimmed);
      await saveDictionaryEntryToCache(entry);
      await loadLocalState();
      setRecentSearches(saveRecentDictSearch(trimmed));
      setLatestAiEntry(entry);
      setEntryStack([entry]);
      showToast(`Cached "${entry.hanzi}" into your offline dictionary!`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI lookup failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleEnrichEntryAI = async (entry: DictionaryEntry) => {
    if (enrichLoading) return;
    setEnrichError(null);

    if (!isOnline) {
      setEnrichError('Connect to the internet to fetch AI nuance & extra example sentences.');
      return;
    }
    if (!isAIConfigured(aiConfig)) {
      setActiveTab('profile');
      showToast('Configure a free AI key in Profile to generate custom examples & nuance.');
      return;
    }

    setEnrichLoading(true);
    try {
      const enriched = await enrichDictionaryWordAI(aiConfig, entry);
      await saveDictionaryEntryToCache(enriched);
      await loadLocalState();
      setEntryStack((prev) =>
        prev.map((item, i) => (i === prev.length - 1 ? enriched : item))
      );
      showToast(`Saved AI examples for "${enriched.hanzi}" offline!`);
    } catch (err) {
      setEnrichError(
        err instanceof Error ? err.message : 'Failed to generate AI examples.'
      );
    } finally {
      setEnrichLoading(false);
    }
  };

  const modalExamples = useMemo(() => {
    if (!selectedEntry) return [];
    const seen = new Set<string>();
    const list: DictionaryExample[] = [];
    for (const ex of [
      ...selectedEntry.examples,
      ...findContextualExamplesOffline(selectedEntry.hanzi, 3),
    ]) {
      if (ex?.hanzi && !seen.has(ex.hanzi)) {
        seen.add(ex.hanzi);
        list.push(ex);
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [selectedEntry]);

  const modalUniqueChars = useMemo(
    () => (selectedEntry ? extractUniqueHanzi(selectedEntry.hanzi) : []),
    [selectedEntry]
  );

  return (
    <div className="space-y-4">
      {/* Header & Instant Multi-Mode Search Box */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <BookMarked className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Bilingual Mandarin Dictionary
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Instant offline CC-CEDICT + HSK 1–9 search by English, Pinyin (
              <code className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[11px]">
                nihao
              </code>{' '}
              or{' '}
              <code className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[11px]">
                ni3 hao3
              </code>
              ), or 汉字.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            {cedictLoading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Indexing {combinedEntries.length.toLocaleString()}+…</span>
              </>
            ) : (
              <>
                <Database className="h-3 w-3" />
                <span>
                  {combinedEntries.length.toLocaleString()} entries offline
                  {cedictCount > 0 ? ' • CC-CEDICT' : ''}
                </span>
              </>
            )}
          </span>
        </div>

        {/* Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyImmediateQuery(inputQuery, true);
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => {
              setInputQuery(e.target.value);
              setLatestAiEntry(null);
              setAiError(null);
            }}
            placeholder="Search English ('you', 'water'), Pinyin ('ni3 hao3'), or 汉字 ('你好')..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          {inputQuery && (
            <button
              type="button"
              onClick={() => applyImmediateQuery('', false)}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Quick Search Chips & Recent Searches */}
        {!inputQuery && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Try:</span>
              {QUICK_SUGGESTIONS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    applyImmediateQuery(chip, true);
                  }}
                  className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition"
                >
                  {chip}
                </button>
              ))}
            </div>

            {recentSearches.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 mr-1">
                  <Clock className="h-3 w-3" />
                  Recent:
                </span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      applyImmediateQuery(term, true);
                    }}
                    className="rounded-full border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/30 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    clearRecentDictSearches();
                    setRecentSearches([]);
                  }}
                  title="Clear recent searches"
                  className="ml-1 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-400 hover:text-rose-500 transition"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                  Clear
                </button>
              </div>
            )}
          </div>
        )}

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${filterCounts.all.toLocaleString()})` },
              { id: 'hsk-1-3', label: `HSK 1–3 (${filterCounts['hsk-1-3']})` },
              { id: 'hsk-4-6', label: `HSK 4–6 (${filterCounts['hsk-4-6']})` },
              { id: 'hsk-7-9', label: `HSK 7–9 (${filterCounts['hsk-7-9']})` },
              { id: 'slang', label: `Phrases & Slang (${filterCounts.slang})` },
              ...(filterCounts['ai-cached'] > 0
                ? [
                    {
                      id: 'ai-cached',
                      label: `AI Cached (${filterCounts['ai-cached']})`,
                    },
                  ]
                : []),
            ] as { id: DictionarySourceFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                playTapSound();
                setSourceFilter(f.id);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                sourceFilter === f.id
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Latest AI Cached Highlight */}
      {latestAiEntry && (
        <div
          onClick={() => openEntryDetail(latestAiEntry)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') openEntryDetail(latestAiEntry);
          }}
          className="cursor-pointer rounded-2xl border border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2 hover:border-emerald-500 transition"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              New AI Lookup Saved Offline — Tap to Open Full Card
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLatestAiEntry(null);
              }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Dismiss
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xl font-black font-hanzi text-slate-900 dark:text-white mr-2">
                {latestAiEntry.hanzi}
              </span>
              <ColoredPinyin
                pinyin={latestAiEntry.pinyin}
                className="text-sm font-bold"
              />
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {latestAiEntry.english}
              </p>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <AudioButtons text={latestAiEntry.hanzi} compact />
            </div>
          </div>
        </div>
      )}

      {/* Results List OR Empty Bao Fallback */}
      {allMatches.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Mascot
              mood="thinking"
              size="md"
              speechBubble={`No offline hit for "${inputQuery.trim()}"`}
              speechSubtext="Let me check with your configured AI tutor and save the full entry offline!"
            />
          </div>

          <div className="flex flex-col items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => void handleDeepAILookup()}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {aiLoading
                  ? 'Looking up with AI...'
                  : `AI Deep Lookup for "${inputQuery.trim()}"`}
              </span>
            </button>

            {!isOnline && (
              <p className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <WifiOff className="h-3.5 w-3.5" />
                Offline right now — connect to run AI lookup.
              </p>
            )}

            {isOnline && !isAIConfigured(aiConfig) && (
              <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Globe className="h-3.5 w-3.5" />
                Tip: Add a free API key in Profile & Settings for unlimited AI Deep Lookup.
              </p>
            )}

            {aiError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {aiError}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {visibleResults.length}
              </strong>{' '}
              of{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {allMatches.length}
              </strong>{' '}
              {searchQuery ? 'best-ranked matches' : 'entries'} — tap any card for breakdown & examples
            </span>
            {searchQuery.trim().length > 1 && isOnline && isAIConfigured(aiConfig) && (
              <button
                type="button"
                onClick={() => void handleDeepAILookup()}
                disabled={aiLoading}
                className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                <span>Ask AI for deeper nuance</span>
              </button>
            )}
          </div>

          {visibleResults.map((entry) => {
            const isSaved = savedHanzi.has(entry.hanzi.trim());
            const defs = getNormalizedDefinitions(entry);
            const hasExamples =
              entry.examples.length > 0 ||
              findContextualExamplesOffline(entry.hanzi, 1).length > 0;

            return (
              <div
                key={entry.id}
                onClick={() => openEntryDetail(entry)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openEntryDetail(entry);
                  }
                }}
                className="group cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-700 transition space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-black font-hanzi text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition">
                        {entry.hanzi}
                      </span>
                      {entry.traditional && entry.traditional !== entry.hanzi && (
                        <span className="text-xs font-medium text-slate-400 font-hanzi">
                          (繁: {entry.traditional})
                        </span>
                      )}
                      <ColoredPinyin
                        pinyin={entry.pinyin}
                        className="text-sm font-bold"
                      />
                      {entry.hskLevel && (
                        <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                          HSK {entry.hskLevel}
                        </span>
                      )}
                      {entry.register && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold capitalize ${REGISTER_BADGE[entry.register]}`}
                        >
                          {entry.register}
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {SOURCE_LABEL[entry.source]}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">
                      {entry.english}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                      {defs.length > 1 && <span>{defs.length} meanings</span>}
                      {hasExamples && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          • Examples inside
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 font-semibold text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                        Details <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions (stop propagation so card click remains modal trigger) */}
                  <div
                    className="flex flex-wrap items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AudioButtons text={entry.hanzi} compact />
                    <button
                      type="button"
                      onClick={() =>
                        setWriteTarget({
                          hanzi: entry.hanzi,
                          pinyin: entry.pinyin,
                          english: entry.english,
                        })
                      }
                      title="Practice stroke order"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
                    >
                      <PenTool className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAddToSRS(entry)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                        isSaved
                          ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>SRS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {allMatches.length > visibleResults.length && (
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 50)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
            >
              Load More ({allMatches.length - visibleResults.length} remaining)
            </button>
          )}
        </div>
      )}

      {/* Rich Dictionary Entry Detail Modal (z-40 so HanziWriteModal z-50 renders on top) */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Dictionary entry for ${selectedEntry.hanzi}`}
          onClick={() => setEntryStack([])}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full sm:max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-5"
          >
            {/* Modal Top Navigation & Close */}
            <div className="flex items-center justify-between gap-2">
              {entryStack.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setEnrichError(null);
                    setEntryStack((prev) => prev.slice(0, -1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to {entryStack[entryStack.length - 2].hanzi}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>{SOURCE_LABEL[selectedEntry.source]}</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setEntryStack([])}
                aria-label="Close entry details"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Word Hero Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-4xl font-black font-hanzi text-slate-900 dark:text-white tracking-tight select-all">
                    {selectedEntry.hanzi}
                  </h3>
                  {selectedEntry.traditional &&
                    selectedEntry.traditional !== selectedEntry.hanzi && (
                      <span className="text-sm font-medium text-slate-400 font-hanzi">
                        繁: {selectedEntry.traditional}
                      </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ColoredPinyin
                    pinyin={selectedEntry.pinyin}
                    className="text-lg font-extrabold"
                  />
                  {selectedEntry.pinyinNumbered && (
                    <span className="font-mono text-xs text-slate-400">
                      [{selectedEntry.pinyinNumbered}]
                    </span>
                  )}
                </div>

                {/* Metadata Badges + Subtle Tone Legend */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {selectedEntry.hskLevel && (
                    <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                      HSK {selectedEntry.hskLevel}
                    </span>
                  )}
                  {selectedEntry.partOfSpeech && (
                    <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {selectedEntry.partOfSpeech}
                    </span>
                  )}
                  {selectedEntry.register && (
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-bold capitalize ${REGISTER_BADGE[selectedEntry.register]}`}
                    >
                      {selectedEntry.register}
                    </span>
                  )}
                  <span className="ml-1 text-[10px] text-slate-400">
                    Tones:{' '}
                    <span className="text-rose-500 font-bold">1̄</span>{' '}
                    <span className="text-amber-500 font-bold">2́</span>{' '}
                    <span className="text-emerald-500 font-bold">3̌</span>{' '}
                    <span className="text-sky-500 font-bold">4̀</span>
                  </span>
                </div>
              </div>

              {/* Normal & Turtle Audio Buttons */}
              <div className="shrink-0">
                <AudioButtons text={selectedEntry.hanzi} />
              </div>
            </div>

            {/* Numbered English Definitions */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Meanings & Explanations
              </h4>
              <ol className="space-y-1.5">
                {getNormalizedDefinitions(selectedEntry).map((def, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-100"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed font-medium">{def}</span>
                  </li>
                ))}
              </ol>

              {selectedEntry.usageNote && (
                <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <span className="font-bold">Usage & Nuance: </span>
                    {selectedEntry.usageNote}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Character-by-Character Breakdown */}
            {modalUniqueChars.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Character Breakdown {modalUniqueChars.length > 1 ? '(Tap any char)' : ''}
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {modalUniqueChars.map((ch) => {
                    const charEntry = hanziLookupMap.get(ch);
                    const rad = getCharacterRadicalInfo(ch);
                    const charGloss =
                      rad?.meaning ??
                      charEntry?.definitions?.[0] ??
                      charEntry?.english ??
                      'Tap to inspect';
                    const isSelf = selectedEntry.hanzi === ch;

                    return (
                      <button
                        key={ch}
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleInspectCharacter(ch)}
                        className={`flex items-start gap-3 rounded-2xl border p-2.5 text-left transition ${
                          isSelf
                            ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/40 dark:bg-emerald-950/20 cursor-default'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 hover:border-emerald-400'
                        }`}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-2xl font-black font-hanzi text-slate-900 dark:text-white">
                          {ch}
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <ColoredPinyin
                              pinyin={rad?.pinyin ?? charEntry?.pinyin ?? ''}
                              className="text-xs font-bold"
                            />
                            {!isSelf && (
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-1">
                            {charGloss}
                          </p>
                          {rad && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                              Radical {rad.radical} ({rad.radicalMeaning}) — {rad.mnemonic}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Contextual Example Sentences + AI Examples & Nuance */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Example Sentences in Context
                </h4>
                <button
                  type="button"
                  onClick={() => void handleEnrichEntryAI(selectedEntry)}
                  disabled={enrichLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 disabled:opacity-50 transition"
                >
                  {enrichLoading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  <span>
                    {enrichLoading
                      ? 'Generating...'
                      : 'More Examples & Nuance (AI)'}
                  </span>
                </button>
              </div>

              {enrichError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {enrichError}
                </p>
              )}

              {modalExamples.length > 0 ? (
                <div className="space-y-2">
                  {modalExamples.map((ex, idx) => (
                    <div
                      key={`${ex.hanzi}-${idx}`}
                      className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-bold font-hanzi text-slate-900 dark:text-white">
                          {ex.hanzi}
                        </div>
                        <div className="text-xs font-medium">
                          <ColoredPinyin pinyin={ex.pinyin} />
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {ex.english}
                        </div>
                      </div>
                      <AudioButtons text={ex.hanzi} compact />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 px-3.5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  No offline example sentences for this entry yet. Tap{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    More Examples & Nuance (AI)
                  </strong>{' '}
                  above to generate & cache sentences offline!
                </p>
              )}
            </div>

            {/* Study Action Bar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() =>
                  setWriteTarget({
                    hanzi: selectedEntry.hanzi,
                    pinyin: selectedEntry.pinyin,
                    english: selectedEntry.english,
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-400 transition"
              >
                <PenTool className="h-4 w-4" />
                <span>Practice Writing</span>
              </button>

              <button
                type="button"
                onClick={() => void handleAddToSRS(selectedEntry)}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                  savedHanzi.has(selectedEntry.hanzi.trim())
                    ? 'border-2 border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 text-white shadow-sm'
                }`}
              >
                {savedHanzi.has(selectedEntry.hanzi.trim()) ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Saved in Review</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>+ Add to SRS Review</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* On-demand Hanzi-Writer Modal */}
      <HanziWriteModal
        target={writeTarget}
        onClose={() => setWriteTarget(null)}
      />
    </div>
  );
};
