import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  MessageSquareHeart,
  PenTool,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PHRASEBOOK_CATEGORIES,
  PHRASEBOOK_ENTRIES,
  type PhrasebookCategory,
  type PhrasebookEntry,
} from '../../data/phrasebookData';
import { addWordToSRS, db } from '../../db/storage';
import {
  extractUniqueHanzi,
  normalizeNumberedQuery,
  stripPinyinTones,
  toNumberedPinyin,
} from '../../utils/pinyinUtils';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';

const REGISTER_STYLE: Record<PhrasebookEntry['register'], string> = {
  slang: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300',
  casual: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  formal: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
};

export const PhrasebookTab: React.FC = () => {
  const { settings, refreshData, showToast } = useApp();
  const globalShowPinyin = settings.pinyinMode === 'both';

  const [selectedCategory, setSelectedCategory] = useState<'all' | PhrasebookCategory>('all');
  const [query, setQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());
  const [visibleCount, setVisibleCount] = useState(36);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  useEffect(() => {
    void (async () => {
      const cards = await db.srsCards.toArray();
      setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
    })();
  }, []);

  useEffect(() => {
    setVisibleCount(36);
  }, [selectedCategory, query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qPlain = stripPinyinTones(q);
    const qNum = normalizeNumberedQuery(q);
    const hasDigits = /\d/.test(qNum);

    return PHRASEBOOK_ENTRIES.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      if (item.hanzi.includes(query.trim())) return true;
      if (item.english.toLowerCase().includes(q)) return true;
      if (item.literalMeaning.toLowerCase().includes(q)) return true;
      if (item.culturalTip.toLowerCase().includes(q)) return true;
      if (hasDigits) {
        if (toNumberedPinyin(item.pinyin).replace(/\s+/g, '').includes(qNum)) return true;
      } else if (qPlain) {
        if (stripPinyinTones(item.pinyin).includes(qPlain)) return true;
      }
      return false;
    });
  }, [selectedCategory, query]);

  const visibleEntries = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSaveToSRS = async (item: PhrasebookEntry) => {
    const res = await addWordToSRS({
      hanzi: item.hanzi,
      pinyin: item.pinyin,
      english: item.english,
      literalBreakdown: `Lit: ${item.literalMeaning}`,
      source: 'slang',
      exampleHanzi: item.example.hanzi,
      examplePinyin: item.example.pinyin,
      exampleEnglish: item.example.english,
      usageNote: item.culturalTip,
    });
    setSavedHanzi((prev) => new Set(prev).add(item.hanzi.trim()));
    await refreshData();
    showToast(
      res === 'added'
        ? `Added "${item.hanzi}" to Daily Slang SRS Deck`
        : `"${item.hanzi}" synced in Review Deck`
    );
  };

  return (
    <div className="space-y-4">
      {/* Banner & Filter Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-fuchsia-100 dark:bg-fuchsia-950/60 text-fuchsia-700 dark:text-fuchsia-300">
                <MessageSquareHeart className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Daily Slang & Survival Phrasebook
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {PHRASEBOOK_ENTRIES.length} real-life Mandarin expressions with literal breakdowns, cultural tips, and native audio.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/40 border border-fuchsia-200 dark:border-fuchsia-800/50 px-2.5 py-1 text-[11px] font-bold text-fuchsia-700 dark:text-fuchsia-300">
            <Sparkles className="h-3 w-3" />
            <span>{filtered.length} phrases</span>
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter slang, restaurants, bargaining, Pinyin, or English..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 py-2.5 pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              selectedCategory === 'all'
                ? 'border-emerald-500 bg-emerald-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
            }`}
          >
            All ({PHRASEBOOK_ENTRIES.length})
          </button>
          {PHRASEBOOK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Phrase Cards */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No phrasebook expressions matched “{query.trim()}”.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleEntries.map((item) => {
            const isSaved = savedHanzi.has(item.hanzi.trim());
            const showPinyin = globalShowPinyin || revealedIds.has(item.id);
            const writable = extractUniqueHanzi(item.hanzi).length > 0;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          REGISTER_STYLE[item.register]
                        }`}
                      >
                        {item.register}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                      {item.hanzi}
                    </h3>
                    {showPinyin ? (
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {item.pinyin}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id)}
                        className="mt-0.5 text-[11px] font-semibold text-slate-400 underline hover:text-emerald-600"
                      >
                        Tap to reveal Pinyin
                      </button>
                    )}
                  </div>
                  <AudioButtons text={item.hanzi} />
                </div>

                <div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {item.english}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Literal: <span className="italic">{item.literalMeaning}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  <strong>Tip:</strong> {item.culturalTip}
                </div>

                {/* Example Sentence */}
                <div className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold font-hanzi text-slate-900 dark:text-white">
                      {item.example.hanzi}
                    </div>
                    {showPinyin && (
                      <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        {item.example.pinyin}
                      </div>
                    )}
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {item.example.english}
                    </div>
                  </div>
                  <AudioButtons text={item.example.hanzi} compact />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {writable && (
                    <button
                      type="button"
                      onClick={() =>
                        setWriteTarget({
                          hanzi: item.hanzi,
                          pinyin: item.pinyin,
                          english: item.english,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
                    >
                      <PenTool className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Write Hanzi</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleSaveToSRS(item)}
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
                        <span>+ Add to SRS</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}

          {filtered.length > visibleCount && (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 36)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-400 transition"
            >
              Show More Phrases ({filtered.length - visibleCount} remaining)
            </button>
          )}
        </div>
      )}

      <HanziWriteModal target={writeTarget} onClose={() => setWriteTarget(null)} />
    </div>
  );
};
