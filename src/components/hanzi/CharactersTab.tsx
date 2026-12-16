import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  PenTool,
  Search,
  Shapes,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HanziStudio } from './HanziStudio';
import { RadicalLab } from './RadicalLab';
import { markCharacterPracticed } from '../../db/storage';
import type { UnlockedCharacterRecord } from '../../types/app';

const STARTER_PREVIEW_CHARS: UnlockedCharacterRecord[] = [
  {
    char: '你',
    pinyin: 'nǐ',
    meaning: 'you',
    radical: '亻',
    radicalMeaning: 'person',
    mnemonic: 'Person radical (亻) beside 尔 — addressing the person in front of you.',
    components: ['亻', '尔'],
    lessonId: 'unit-1-lesson-1',
    practiceCount: 0,
    mastered: false,
    unlockedAt: 0,
  },
  {
    char: '好',
    pinyin: 'hǎo',
    meaning: 'good / well',
    radical: '女',
    radicalMeaning: 'woman',
    mnemonic: 'Woman (女) + child (子) together symbolizes harmony and goodness.',
    components: ['女', '子'],
    lessonId: 'unit-1-lesson-1',
    practiceCount: 0,
    mastered: false,
    unlockedAt: 0,
  },
  {
    char: '汉',
    pinyin: 'hàn',
    meaning: 'Han / Chinese language',
    radical: '氵',
    radicalMeaning: 'water',
    mnemonic: 'Three drops of water (氵) + 又 — originally named after the Han River.',
    components: ['氵', '又'],
    lessonId: 'preview',
    practiceCount: 0,
    mastered: false,
    unlockedAt: 0,
  },
  {
    char: '水',
    pinyin: 'shuǐ',
    meaning: 'water',
    radical: '水',
    radicalMeaning: 'water',
    mnemonic: 'Pictograph of a flowing river with splashes on both sides.',
    components: ['水'],
    lessonId: 'unit-3-lesson-1',
    practiceCount: 0,
    mastered: false,
    unlockedAt: 0,
  },
];

function stripPinyinTones(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const CharactersTab: React.FC = () => {
  const { unlockedCharacters, refreshData, addXP, showToast, setActiveTab } = useApp();
  const [query, setQuery] = useState('');
  const [viewTab, setViewTab] = useState<'dictionary' | 'radicals'>('dictionary');
  const [filterMode, setFilterMode] = useState<'all' | 'mastered' | 'learning'>('all');
  const [selectedChar, setSelectedChar] = useState<UnlockedCharacterRecord | null>(null);
  const [customInput, setCustomInput] = useState('');
  const [customPracticeChar, setCustomPracticeChar] = useState<string | null>(null);

  const usingPreview = unlockedCharacters.length === 0;
  const sourceList = usingPreview ? STARTER_PREVIEW_CHARS : unlockedCharacters;

  const filteredList = useMemo(() => {
    const q = stripPinyinTones(query.trim());
    return sourceList.filter((item) => {
      if (filterMode === 'mastered' && !item.mastered) return false;
      if (filterMode === 'learning' && item.mastered) return false;
      if (!q) return true;
      return (
        item.char.includes(q) ||
        stripPinyinTones(item.pinyin).includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.radical.includes(q) ||
        item.radicalMeaning.toLowerCase().includes(q)
      );
    });
  }, [sourceList, query, filterMode]);

  const masteredCount = unlockedCharacters.filter((c) => c.mastered).length;

  const handleOpenCustomPad = (e: React.FormEvent) => {
    e.preventDefault();
    const match = customInput.match(/[\u4e00-\u9fff]/);
    if (!match) {
      showToast('Enter any Chinese character (e.g. 爱, 茶, 人)');
      return;
    }
    setSelectedChar(null);
    setCustomPracticeChar(match[0]);
  };

  const handleQuizSuccess = async (char: string) => {
    await markCharacterPracticed(char, true);
    addXP(5);
    await refreshData();
    showToast(`+5 XP • Practiced ${char}!`);
  };

  const viewSwitcher = (
    <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 p-1">
      <button
        type="button"
        onClick={() => setViewTab('dictionary')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-extrabold transition ${
          viewTab === 'dictionary'
            ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <PenTool className="h-3.5 w-3.5" />
        <span>Hanzi Studio & List</span>
      </button>
      <button
        type="button"
        onClick={() => setViewTab('radicals')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-extrabold transition ${
          viewTab === 'radicals'
            ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Shapes className="h-3.5 w-3.5" />
        <span>Radical Etymology Lab</span>
      </button>
    </div>
  );

  if (viewTab === 'radicals') {
    return (
      <div className="space-y-4">
        {viewSwitcher}
        <RadicalLab />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {viewSwitcher}
      {/* Header Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Hanzi Character Dictionary
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {usingPreview
                ? 'Showing starter preview characters. Complete lessons to unlock your personal Hanzi collection!'
                : `${unlockedCharacters.length} unlocked • ${masteredCount} mastered`}
            </p>
          </div>
          {usingPreview && (
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Start Lesson 1</span>
            </button>
          )}
        </div>

        {/* Search & Filter */}
        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Hanzi, pinyin, meaning, or radical..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {!usingPreview && (
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['all', 'learning', 'mastered'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize transition ${
                    filterMode === m
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* On-Demand Quick Practice Pad */}
        <form onSubmit={handleOpenCustomPad} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            maxLength={4}
            placeholder="Quick practice any Hanzi (e.g. 龙, 爱)"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition"
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>Open Practice Pad</span>
          </button>
        </form>
      </div>

      {/* Active Studio Panel */}
      {(selectedChar || customPracticeChar) && (
        <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 p-4 shadow-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              On-Demand Writing Pad
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedChar(null);
                setCustomPracticeChar(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600"
              aria-label="Close practice pad"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedChar ? (
            <HanziStudio
              key={selectedChar.char}
              character={selectedChar.char}
              pinyin={selectedChar.pinyin}
              meaning={selectedChar.meaning}
              radical={selectedChar.radical}
              radicalMeaning={selectedChar.radicalMeaning}
              mnemonic={selectedChar.mnemonic}
              initialMode="demo"
              onQuizComplete={() => void handleQuizSuccess(selectedChar.char)}
            />
          ) : (
            customPracticeChar && (
              <HanziStudio
                key={customPracticeChar}
                character={customPracticeChar}
                meaning="Custom character practice"
                initialMode="demo"
                onQuizComplete={() => addXP(5)}
              />
            )
          )}
        </div>
      )}

      {/* Character Grid */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            No matching characters found.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing your search filter or use the Quick Practice box above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredList.map((item) => {
            const isSelected = selectedChar?.char === item.char;
            return (
              <button
                key={item.char}
                type="button"
                onClick={() => {
                  setCustomPracticeChar(null);
                  setSelectedChar(item);
                }}
                className={`group relative flex flex-col rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-bold font-hanzi text-slate-900 dark:text-white">
                    {item.char}
                  </span>
                  <div className="flex flex-col items-end gap-1">
                    {item.mastered ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        Mastered
                      </span>
                    ) : usingPreview ? (
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        Preview
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        <Award className="h-2.5 w-2.5" />
                        {item.practiceCount}x
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2">
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {item.pinyin}
                  </div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {item.meaning}
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    Radical: <strong className="font-hanzi text-slate-700 dark:text-slate-200">{item.radical}</strong> ({item.radicalMeaning})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
