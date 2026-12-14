import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  Database,
  Globe,
  Loader2,
  PenTool,
  Plus,
  Search,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  addWordToSRS,
  db,
  getCachedDictionaryEntries,
  saveDictionaryEntryToCache,
} from '../../db/storage';
import { isAIConfigured, lookupDictionaryWordAI } from '../../services/aiService';
import {
  getOfflineDictionaryEntries,
  searchDictionaryEntries,
  type DictionarySourceFilter,
} from '../../services/dictionaryService';
import type { DictionaryEntry } from '../../types/app';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';

const QUICK_SUGGESTIONS = [
  '你好',
  'ni3 hao3',
  'coffee',
  '加油',
  'thank you',
  'subway',
  '因为',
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
  'ai-cached': 'AI Cached',
};

export const DictionaryTab: React.FC = () => {
  const { aiConfig, isOnline, refreshData, setActiveTab, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<DictionarySourceFilter>('all');
  const [visibleLimit, setVisibleLimit] = useState(40);
  const [cachedEntries, setCachedEntries] = useState<DictionaryEntry[]>([]);
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [latestAiEntry, setLatestAiEntry] = useState<DictionaryEntry | null>(null);

  const offlineEntries = useMemo(() => getOfflineDictionaryEntries(), []);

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

  // Combine offline dictionary with IndexedDB-cached AI lookups cleanly
  const combinedEntries = useMemo(() => {
    if (cachedEntries.length === 0) return offlineEntries;
    const seen = new Set(cachedEntries.map((e) => e.hanzi));
    return [...cachedEntries, ...offlineEntries.filter((e) => !seen.has(e.hanzi))];
  }, [cachedEntries, offlineEntries]);

  const allMatches = useMemo(() => {
    return searchDictionaryEntries(combinedEntries, query, sourceFilter, 400);
  }, [combinedEntries, query, sourceFilter]);

  const visibleResults = useMemo(
    () => allMatches.slice(0, visibleLimit),
    [allMatches, visibleLimit]
  );

  useEffect(() => {
    setVisibleLimit(40);
  }, [query, sourceFilter]);

  const handleAddToSRS = async (entry: DictionaryEntry) => {
    const firstEx = entry.examples[0];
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
    await refreshData();
    showToast(
      res === 'added'
        ? `Added "${entry.hanzi}" to Review Deck`
        : `"${entry.hanzi}" updated in Review Deck`
    );
  };

  const handleDeepAILookup = async () => {
    const trimmed = query.trim();
    if (!trimmed || aiLoading) return;
    setAiError(null);

    if (!isOnline) {
      setAiError('You are currently offline. Connect to the internet to run Deep AI Lookup.');
      return;
    }
    if (!isAIConfigured(aiConfig)) {
      setActiveTab('profile');
      showToast('Configure a free OpenAI-compatible AI key in Profile to use Deep AI Lookup.');
      return;
    }

    setAiLoading(true);
    try {
      const entry = await lookupDictionaryWordAI(aiConfig, trimmed);
      await saveDictionaryEntryToCache(entry);
      await loadLocalState();
      setLatestAiEntry(entry);
      showToast(`Cached "${entry.hanzi}" into your offline dictionary!`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI lookup failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const filterCounts = useMemo(() => {
    const counts = {
      all: combinedEntries.length,
      curriculum: 0,
      slang: 0,
      core: 0,
      'ai-cached': 0,
    };
    for (const e of combinedEntries) {
      counts[e.source] = (counts[e.source] ?? 0) + 1;
    }
    return counts;
  }, [combinedEntries]);

  return (
    <div className="space-y-4">
      {/* Header & Search Box */}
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
              Search offline across English, Hanzi, or Pinyin (marks, plain, or tone numbers like{' '}
              <code className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[11px]">
                ni3 hao3
              </code>
              ).
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <Database className="h-3 w-3" />
            <span>{combinedEntries.length.toLocaleString()} entries offline</span>
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLatestAiEntry(null);
              setAiError(null);
            }}
            placeholder="Search English ('coffee'), Pinyin ('ni3 hao3', 'nihao'), or 汉字 ('你好')..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 py-3 pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLatestAiEntry(null);
                setAiError(null);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Quick Search Chips */}
        {!query && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Try:</span>
            {QUICK_SUGGESTIONS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Source Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${filterCounts.all})` },
              { id: 'curriculum', label: `HSK 1–9 (${filterCounts.curriculum})` },
              { id: 'slang', label: `Daily Slang (${filterCounts.slang})` },
              { id: 'core', label: `Core (${filterCounts.core})` },
              ...(filterCounts['ai-cached'] > 0
                ? [{ id: 'ai-cached', label: `AI Cached (${filterCounts['ai-cached']})` }]
                : []),
            ] as { id: DictionarySourceFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSourceFilter(f.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                sourceFilter === f.id
                  ? 'border-emerald-500 bg-emerald-600 text-white'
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
        <div className="rounded-2xl border border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              New AI Lookup Saved Offline
            </span>
            <button
              type="button"
              onClick={() => setLatestAiEntry(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Dismiss
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white mr-2">
                {latestAiEntry.hanzi}
              </span>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {latestAiEntry.pinyin}
              </span>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {latestAiEntry.english}
              </div>
            </div>
            <AudioButtons text={latestAiEntry.hanzi} />
          </div>
        </div>
      )}

      {/* Search Count & Deep AI Lookup Prompt */}
      {query.trim().length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Found {allMatches.length} offline {allMatches.length === 1 ? 'entry' : 'entries'} for “
            {query.trim()}”
          </span>
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => void handleDeepAILookup()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-50 transition"
          >
            {aiLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : !isOnline ? (
              <WifiOff className="h-3.5 w-3.5" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            <span>
              {isAIConfigured(aiConfig)
                ? `Deep AI Lookup “${query.trim()}”`
                : 'Setup AI Lookup'}
            </span>
          </button>
        </div>
      )}

      {aiError && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-700 dark:text-rose-300">
          {aiError}
        </div>
      )}

      {/* Results List */}
      {visibleResults.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800 dark:text-white">
            No exact offline match for “{query.trim()}”
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try searching without tone marks, by numbered Pinyin (e.g. <span className="font-mono">xie4xie</span>), or run a{' '}
            <strong>Deep AI Lookup</strong> to generate and cache this word offline.
          </p>
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => void handleDeepAILookup()}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>
              {isAIConfigured(aiConfig)
                ? `Deep AI Lookup “${query.trim()}” & Cache Offline`
                : 'Configure Free AI Provider'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleResults.map((entry) => {
            const isSaved = savedHanzi.has(entry.hanzi.trim());
            const writable = extractUniqueHanzi(entry.hanzi).length > 0;
            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-3"
              >
                {/* Top row: Hanzi + Pinyin + Audio */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                        {entry.hanzi}
                      </span>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {entry.pinyin}
                      </span>
                      {entry.partOfSpeech && (
                        <span className="text-[11px] italic text-slate-400">
                          {entry.partOfSpeech}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {entry.hskLevel && (
                        <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          HSK {entry.hskLevel}
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                        {SOURCE_LABEL[entry.source]}
                      </span>
                      {entry.register && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            REGISTER_BADGE[entry.register]
                          }`}
                        >
                          {entry.register}
                        </span>
                      )}
                      {entry.category && (
                        <span className="rounded-md bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          {entry.category}
                        </span>
                      )}
                    </div>
                  </div>
                  <AudioButtons text={entry.hanzi} />
                </div>

                {/* Definition */}
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {entry.english}
                </p>

                {/* Usage Note */}
                {entry.usageNote && (
                  <p className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                    {entry.usageNote}
                  </p>
                )}

                {/* Example Sentences */}
                {entry.examples.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                    {entry.examples.slice(0, 2).map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold font-hanzi text-slate-900 dark:text-white">
                            {ex.hanzi}
                          </div>
                          {ex.pinyin && (
                            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              {ex.pinyin}
                            </div>
                          )}
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {ex.english}
                          </div>
                        </div>
                        <AudioButtons text={ex.hanzi} compact />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {writable && (
                    <button
                      type="button"
                      onClick={() =>
                        setWriteTarget({
                          hanzi: entry.hanzi,
                          pinyin: entry.pinyin,
                          english: entry.english,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
                    >
                      <PenTool className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Practice Writing</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleAddToSRS(entry)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      isSaved
                        ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900 dark:bg-emerald-600 text-white hover:opacity-90'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>In Review Deck</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>+ Add to SRS Review</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}

          {allMatches.length > visibleLimit && (
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 40)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-400 transition"
            >
              Show More ({allMatches.length - visibleLimit} remaining)
            </button>
          )}
        </div>
      )}

      <HanziWriteModal target={writeTarget} onClose={() => setWriteTarget(null)} />
    </div>
  );
};
