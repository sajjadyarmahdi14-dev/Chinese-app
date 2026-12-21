import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Brain,
  CheckCircle2,
  Eye,
  Filter,
  Flame,
  Layers,
  Loader2,
  Mic,
  MicOff,
  PenTool,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SRSCard, SRSDeckFilter, SRSRating, SRSReviewMode } from '../../types/app';
import {
  computeNextSM2State,
  getAllSRSCards,
  getDueSRSCards,
  recordSRSReview,
} from '../../services/srsService';
import { addWordToSRS, db } from '../../db/storage';
import {
  generateCustomPracticeForWords,
  isAIConfigured,
  type CustomPracticeItem,
} from '../../services/aiService';
import { getOfflineDictionaryEntries } from '../../services/dictionaryService';
import { PHRASEBOOK_ENTRIES } from '../../data/phrasebookData';
import {
  isSpeechRecognitionSupported,
  startMandarinSpeechCheck,
  type SpeechSessionHandle,
} from '../../services/speechService';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import {
  buildClozeExercise,
  evaluateShadowing,
  type ShadowingEvaluation,
} from '../../utils/studyHelpers';
import { AudioButtons } from '../common/AudioButtons';
import { HanziStudio } from '../hanzi/HanziStudio';
import { MultiLangReviewView } from './MultiLangReviewView';

const STARTER_WORDS: {
  hanzi: string;
  pinyin: string;
  english: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleEnglish: string;
}[] = [
  {
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    english: 'hello',
    exampleHanzi: '你好，请问你叫什么名字？',
    examplePinyin: 'Nǐ hǎo, qǐngwèn nǐ jiào shénme míngzi?',
    exampleEnglish: 'Hello, may I ask what your name is?',
  },
  {
    hanzi: '谢谢',
    pinyin: 'xièxie',
    english: 'thank you',
    exampleHanzi: '谢谢你的帮助！',
    examplePinyin: 'Xièxie nǐ de bāngzhù!',
    exampleEnglish: 'Thank you for your help!',
  },
  {
    hanzi: '再见',
    pinyin: 'zàijiàn',
    english: 'goodbye',
    exampleHanzi: '明天见，再见！',
    examplePinyin: 'Míngtiān jiàn, zàijiàn!',
    exampleEnglish: 'See you tomorrow, goodbye!',
  },
  {
    hanzi: '对不起',
    pinyin: 'duìbuqǐ',
    english: 'sorry / excuse me',
    exampleHanzi: '对不起，我来晚了。',
    examplePinyin: 'Duìbuqǐ, wǒ lái wǎn le.',
    exampleEnglish: 'Sorry, I arrived late.',
  },
  {
    hanzi: '咖啡',
    pinyin: 'kāfēi',
    english: 'coffee',
    exampleHanzi: '我想要一杯冰咖啡。',
    examplePinyin: 'Wǒ xiǎng yào yì bēi bīng kāfēi.',
    exampleEnglish: 'I would like an iced coffee.',
  },
  {
    hanzi: '多少钱',
    pinyin: 'duōshao qián',
    english: 'how much money',
    exampleHanzi: '请问这杯茶多少钱？',
    examplePinyin: 'Qǐngwèn zhè bēi chá duōshao qián?',
    exampleEnglish: 'Excuse me, how much is this cup of tea?',
  },
];

const MODE_OPTIONS: {
  id: SRSReviewMode;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'meaning', label: 'Hanzi → Eng', icon: BookOpen },
  { id: 'reverse', label: 'Eng → Hanzi', icon: RotateCcw },
  { id: 'listening', label: 'Listening', icon: Volume2 },
  { id: 'cloze', label: 'Cloze', icon: Layers },
  { id: 'writing', label: 'Writing', icon: PenTool },
  { id: 'shadowing', label: 'Shadowing', icon: Mic },
];

function cardMatchesHskLevel(card: SRSCard, level: number): boolean {
  if (card.hskLevel === level) return true;
  const m = card.lessonId.match(/^u(\d+)-/);
  if (!m) return false;
  const unitNum = Number(m[1]);
  return Math.ceil(unitNum / 5) === level;
}

export const ReviewTab: React.FC = () => {
  const { settings, aiConfig, addXP, refreshData, setActiveTab, showToast, targetLang } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  const [allCards, setAllCards] = useState<SRSCard[]>([]);
  const [dueCards, setDueCards] = useState<SRSCard[]>([]);
  const [deckFilter, setDeckFilter] = useState<SRSDeckFilter>('due');
  const [selectedHsk, setSelectedHsk] = useState<number>(1);
  const [mode, setMode] = useState<SRSReviewMode>('meaning');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);

  // Interactive check states per card
  const [recallChoice, setRecallChoice] = useState<string | null>(null);
  const [clozeChoice, setClozeChoice] = useState<string | null>(null);
  const [showClozeHint, setShowClozeHint] = useState(true);
  const [shadowRecording, setShadowRecording] = useState(false);
  const [shadowEval, setShadowEval] = useState<ShadowingEvaluation | null>(null);
  const [shadowError, setShadowError] = useState<string | null>(null);
  const [manualShadowInput, setManualShadowInput] = useState('');
  const shadowSessionRef = useRef<SpeechSessionHandle | null>(null);

  useEffect(() => {
    return () => {
      shadowSessionRef.current?.stop();
    };
  }, []);

  // Optional AI Custom Practice state
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceError, setPracticeError] = useState<string | null>(null);
  const [practiceItems, setPracticeItems] = useState<CustomPracticeItem[]>([]);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});

  const offlineDict = useMemo(() => getOfflineDictionaryEntries(), []);

  const loadDecks = useCallback(async () => {
    const [due, all] = await Promise.all([getDueSRSCards(), getAllSRSCards()]);
    setDueCards(due);
    setAllCards(all);
  }, []);

  useEffect(() => {
    void loadDecks();
  }, [loadDecks]);

  // Reset per-card interactive state cleanly when changing card, deck, or mode
  useEffect(() => {
    setFlipped(false);
    setRecallChoice(null);
    setClozeChoice(null);
    setShadowEval(null);
    setShadowError(null);
    setManualShadowInput('');
  }, [currentIndex, deckFilter, mode]);

  // Build active study queue for the chosen Deck Selector
  const { activeQueue, isVirtualDeck } = useMemo(() => {
    if (deckFilter === 'due') {
      return { activeQueue: dueCards, isVirtualDeck: false };
    }
    if (deckFilter === 'all') {
      return { activeQueue: allCards, isVirtualDeck: false };
    }
    if (deckFilter === 'saved') {
      const saved = allCards.filter(
        (c) =>
          c.source === 'dictionary' ||
          c.source === 'story' ||
          c.source === 'custom' ||
          c.lessonId === 'custom'
      );
      return { activeQueue: saved, isVirtualDeck: false };
    }
    if (deckFilter === 'slang') {
      const savedSlang = allCards.filter(
        (c) => c.source === 'slang' || c.lessonId === 'slang'
      );
      if (savedSlang.length > 0) {
        return { activeQueue: savedSlang, isVirtualDeck: false };
      }
      const previewSlang: SRSCard[] = PHRASEBOOK_ENTRIES.slice(0, 20).map((p) => ({
        id: `vocab:${p.hanzi}`,
        itemType: 'vocab',
        hanzi: p.hanzi,
        pinyin: p.pinyin,
        english: p.english,
        literalBreakdown: `Lit: ${p.literalMeaning}`,
        lessonId: 'slang',
        source: 'slang',
        exampleHanzi: p.example.hanzi,
        examplePinyin: p.example.pinyin,
        exampleEnglish: p.example.english,
        usageNote: p.culturalTip,
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: Date.now(),
        lapses: 0,
        createdAt: Date.now(),
      }));
      return { activeQueue: previewSlang, isVirtualDeck: true };
    }

    // HSK 1-9 deck filter
    const lvl = Number(deckFilter.replace('hsk-', '')) || 1;
    const matchedSaved = allCards.filter((c) => cardMatchesHskLevel(c, lvl));
    if (matchedSaved.length > 0) {
      return { activeQueue: matchedSaved, isVirtualDeck: false };
    }
    const previewHsk: SRSCard[] = offlineDict
      .filter((d) => d.hskLevel === lvl)
      .slice(0, 20)
      .map((d) => ({
        id: `vocab:${d.hanzi}`,
        itemType: 'vocab',
        hanzi: d.hanzi,
        pinyin: d.pinyin,
        english: d.english,
        lessonId: `u${(lvl - 1) * 5 + 1}-l1`,
        source: 'lesson',
        hskLevel: lvl,
        exampleHanzi: d.examples[0]?.hanzi,
        examplePinyin: d.examples[0]?.pinyin,
        exampleEnglish: d.examples[0]?.english,
        usageNote: d.usageNote,
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: Date.now(),
        lapses: 0,
        createdAt: Date.now(),
      }));
    return { activeQueue: previewHsk, isVirtualDeck: true };
  }, [deckFilter, dueCards, allCards, offlineDict]);

  const currentCard = activeQueue[currentIndex] ?? activeQueue[0] ?? null;

  useEffect(() => {
    if (currentIndex >= activeQueue.length && activeQueue.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeQueue.length, currentIndex]);

  // Recall 4-option choices for English -> Hanzi mode
  const recallOptions = useMemo(() => {
    if (!currentCard || mode !== 'reverse') return [];
    const pool = [...activeQueue, ...allCards].filter(
      (c) => c.hanzi !== currentCard.hanzi
    );
    const uniqueDistractors = Array.from(new Set(pool.map((c) => c.hanzi)))
      .slice(0, 30)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    if (uniqueDistractors.length < 3) {
      for (const d of offlineDict) {
        if (d.hanzi !== currentCard.hanzi && !uniqueDistractors.includes(d.hanzi)) {
          uniqueDistractors.push(d.hanzi);
          if (uniqueDistractors.length === 3) break;
        }
      }
    }
    return [currentCard.hanzi, ...uniqueDistractors].sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, mode]);

  // Cloze exercise for current card
  const clozeExercise = useMemo(() => {
    if (!currentCard || mode !== 'cloze') return null;
    return buildClozeExercise(currentCard, activeQueue, offlineDict);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, mode]);

  const handleSeedStarterDeck = async () => {
    let added = 0;
    for (const w of STARTER_WORDS) {
      const res = await addWordToSRS({
        ...w,
        lessonId: 'starter',
        source: 'lesson',
        hskLevel: 1,
      });
      if (res === 'added') added++;
    }
    await loadDecks();
    await refreshData();
    showToast(
      added > 0
        ? `Added ${added} starter flashcards to SRS!`
        : 'Starter flashcards are already in your deck.'
    );
  };

  const handleImportPreviewDeck = async () => {
    let count = 0;
    for (const card of activeQueue) {
      const res = await addWordToSRS({
        hanzi: card.hanzi,
        pinyin: card.pinyin,
        english: card.english,
        literalBreakdown: card.literalBreakdown,
        lessonId: card.lessonId,
        source: card.source ?? 'custom',
        hskLevel: card.hskLevel,
        exampleHanzi: card.exampleHanzi,
        examplePinyin: card.examplePinyin,
        exampleEnglish: card.exampleEnglish,
        usageNote: card.usageNote,
      });
      if (res === 'added') count++;
    }
    await loadDecks();
    await refreshData();
    showToast(`Saved ${count} new card(s) to persistent SM-2 review queue!`);
  };

  const handleRate = async (rating: SRSRating) => {
    if (!currentCard) return;

    // If studying a virtual HSK/Slang preview card, persist it seamlessly on rate
    await addWordToSRS({
      hanzi: currentCard.hanzi,
      pinyin: currentCard.pinyin,
      english: currentCard.english,
      literalBreakdown: currentCard.literalBreakdown,
      lessonId: currentCard.lessonId,
      source: currentCard.source ?? 'custom',
      hskLevel: currentCard.hskLevel,
      exampleHanzi: currentCard.exampleHanzi,
      examplePinyin: currentCard.examplePinyin,
      exampleEnglish: currentCard.exampleEnglish,
      usageNote: currentCard.usageNote,
    });

    const persistedCard = (await db.srsCards.get(currentCard.id)) ?? currentCard;
    await recordSRSReview(persistedCard, rating);
    const xpGain = rating >= 3 ? 5 : 2;
    addXP(xpGain);
    setSessionReviewed((r) => r + 1);
    setSessionXp((x) => x + xpGain);

    await loadDecks();
    await refreshData();

    if (deckFilter === 'due') {
      setCurrentIndex(0);
    } else {
      setCurrentIndex((prev) =>
        activeQueue.length > 1 ? (prev + 1) % activeQueue.length : 0
      );
    }
    setFlipped(false);
  };

  const handleShadowRecord = (targetSentence: string) => {
    if (shadowRecording) {
      shadowSessionRef.current?.stop();
      setShadowRecording(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) return;
    setShadowError(null);
    setShadowRecording(true);
    shadowSessionRef.current = startMandarinSpeechCheck({
      onResult: (transcript) => {
        const result = evaluateShadowing(targetSentence, transcript);
        setShadowEval(result);
        if (result.accuracy >= 75) {
          addXP(5);
          showToast(`Shadowing ${result.accuracy}% match! +5 XP`);
        }
      },
      onError: (msg) => {
        setShadowError(msg);
      },
      onEnd: () => {
        setShadowRecording(false);
        shadowSessionRef.current = null;
      },
    });
  };

  const strugglingCards = useMemo(
    () =>
      allCards
        .filter((c) => c.lapses > 0 || c.repetitions <= 1)
        .slice(0, 6),
    [allCards]
  );

  const handleGenerateCustomPractice = async () => {
    if (!isAIConfigured(aiConfig)) {
      setActiveTab('profile');
      showToast('Configure a free OpenAI-compatible provider in Profile first.');
      return;
    }
    const sourceCards = strugglingCards.length > 0 ? strugglingCards : allCards.slice(0, 5);
    if (sourceCards.length === 0) return;

    setPracticeLoading(true);
    setPracticeError(null);
    try {
      const items = await generateCustomPracticeForWords(
        aiConfig,
        sourceCards.map((c) => ({
          hanzi: c.hanzi,
          pinyin: c.pinyin,
          english: c.english,
        }))
      );
      setPracticeItems(items);
      setPracticeAnswers({});
    } catch (err) {
      setPracticeError(
        err instanceof Error ? err.message : 'Failed to generate custom practice.'
      );
    } finally {
      setPracticeLoading(false);
    }
  };

  const ratingButtons: {
    rating: SRSRating;
    label: string;
    color: string;
  }[] = [
    {
      rating: 1,
      label: 'Again',
      color:
        'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
    },
    {
      rating: 2,
      label: 'Hard',
      color:
        'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    },
    {
      rating: 3,
      label: 'Good',
      color:
        'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    {
      rating: 4,
      label: 'Easy',
      color:
        'border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
    },
  ];

  const targetShadowText = currentCard
    ? currentCard.exampleHanzi || currentCard.hanzi
    : '';
  const targetShadowPinyin = currentCard
    ? currentCard.exampleHanzi
      ? currentCard.examplePinyin || ''
      : currentCard.pinyin
    : '';
  const targetShadowEnglish = currentCard
    ? currentCard.exampleHanzi
      ? currentCard.exampleEnglish || currentCard.english
      : currentCard.english
    : '';

  const writableChars = currentCard ? extractUniqueHanzi(currentCard.hanzi) : [];

  if (targetLang !== 'zh') {
    return <MultiLangReviewView targetLang={targetLang} />;
  }

  return (
    <div className="space-y-5">
      {/* Studio Stats & Header */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Pro Flashcard Studio (SM-2)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dueCards.length} due now · {allCards.length} total cards · {sessionReviewed} reviewed today (+{sessionXp} XP)
              </p>
            </div>
          </div>

          {allCards.length === 0 && (
            <button
              type="button"
              onClick={() => void handleSeedStarterDeck()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Load Starter Deck
            </button>
          )}
        </div>

        {/* Deck Selector Bar */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span>Deck Selector</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDeckFilter('due');
                setCurrentIndex(0);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                deckFilter === 'due'
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Due Queue ({dueCards.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setDeckFilter('all');
                setCurrentIndex(0);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                deckFilter === 'all'
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              All Saved ({allCards.length})
            </button>

            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setDeckFilter(`hsk-${selectedHsk}` as SRSDeckFilter);
                  setCurrentIndex(0);
                }}
                className={`px-2.5 py-1.5 text-xs font-bold transition ${
                  deckFilter.startsWith('hsk-')
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                HSK
              </button>
              <select
                aria-label="Filter SRS by HSK Level"
                value={selectedHsk}
                onChange={(e) => {
                  const lvl = Number(e.target.value);
                  setSelectedHsk(lvl);
                  setDeckFilter(`hsk-${lvl}` as SRSDeckFilter);
                  setCurrentIndex(0);
                }}
                className="bg-transparent px-2 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => (
                  <option key={lvl} value={lvl} className="dark:bg-slate-900">
                    Level {lvl}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setDeckFilter('slang');
                setCurrentIndex(0);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                deckFilter === 'slang'
                  ? 'border-fuchsia-500 bg-fuchsia-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Daily Slang
            </button>

            <button
              type="button"
              onClick={() => {
                setDeckFilter('saved');
                setCurrentIndex(0);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                deckFilter === 'saved'
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              User Saved
            </button>
          </div>

          {isVirtualDeck && activeQueue.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 px-3 py-2 text-xs text-indigo-800 dark:text-indigo-200">
              <span>
                Studying built-in preview cards ({activeQueue.length}). Rating any card saves it to your SRS queue!
              </span>
              <button
                type="button"
                onClick={() => void handleImportPreviewDeck()}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3 w-3" /> Save All {activeQueue.length} to SRS
              </button>
            </div>
          )}
        </div>

        {/* 6 Study Mode Tabs */}
        <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Study Mode
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`flex items-center justify-center gap-1 rounded-xl border py-2 px-2 text-xs font-bold transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty Queue State */}
      {!currentCard ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {deckFilter === 'due'
              ? allCards.length > 0
                ? 'All Due Reviews Caught Up!'
                : 'Your Review Queue Is Empty'
              : deckFilter === 'saved'
                ? 'No User-Saved Cards Yet'
                : 'No Cards in This Filter Yet'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {deckFilter === 'saved'
              ? 'Open Dictionary, Phrasebook, or Stories and tap "+ Add to SRS" on any word you want to drill.'
              : allCards.length > 0
                ? 'Switch to All Saved, HSK 1–9, or Daily Slang above to keep practicing right away!'
                : 'Complete a lesson in Learn, save words from Dictionary, or load the starter deck below.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {allCards.length === 0 && (
              <button
                type="button"
                onClick={() => void handleSeedStarterDeck()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Load Starter Words
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('dictionary')}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Browse Dictionary
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE FLASHCARD WORKSPACE */
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
          {/* Card Progress Bar */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>
              Card {currentIndex + 1} / {activeQueue.length}
            </span>
            <div className="flex items-center gap-2">
              {currentCard.hskLevel && (
                <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                  HSK {currentCard.hskLevel}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Rep {currentCard.repetitions}
              </span>
            </div>
          </div>

          {/* ================= MODE 1: HANZI -> ENGLISH ================= */}
          {mode === 'meaning' && (
            <div className="text-center space-y-3 py-3">
              <div className="text-4xl sm:text-5xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                {currentCard.hanzi}
              </div>
              {showPinyin && (
                <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {currentCard.pinyin}
                </div>
              )}
              <div className="flex justify-center">
                <AudioButtons text={currentCard.hanzi} />
              </div>
            </div>
          )}

          {/* ================= MODE 2: ENGLISH -> HANZI (ACTIVE RECALL) ================= */}
          {mode === 'reverse' && (
            <div className="text-center space-y-4 py-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Recall · Select or Recall the Mandarin Hanzi
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {currentCard.english}
              </div>
              {showPinyin && !flipped && (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Hint: {currentCard.pinyin}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
                {recallOptions.map((opt) => {
                  const chosen = recallChoice === opt;
                  const isRight = opt === currentCard.hanzi;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setRecallChoice(opt);
                        setFlipped(true);
                      }}
                      className={`rounded-2xl border py-3 px-2 text-lg font-extrabold font-hanzi transition ${
                        recallChoice
                          ? isRight
                            ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                            : chosen
                              ? 'border-rose-500 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                              : 'border-slate-200 dark:border-slate-800 opacity-50'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {flipped && (
                <div className="flex items-center justify-center gap-3 pt-1">
                  <span className="text-3xl font-extrabold font-hanzi text-emerald-700 dark:text-emerald-300">
                    {currentCard.hanzi}
                  </span>
                  <AudioButtons text={currentCard.hanzi} compact />
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 3: AUDIO LISTENING ================= */}
          {mode === 'listening' && (
            <div className="text-center space-y-4 py-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Listening Comprehension · Listen & Recall Meaning
              </div>
              <div className="flex justify-center">
                <AudioButtons text={currentCard.hanzi} />
              </div>
              {flipped && (
                <div className="pt-2 space-y-1">
                  <div className="text-3xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                    {currentCard.hanzi}
                  </div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.pinyin}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 4: CLOZE FILL-IN-THE-BLANK ================= */}
          {mode === 'cloze' && clozeExercise && (
            <div className="space-y-4 py-2 text-center">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Sentence Cloze · Fill the Blank
                </span>
                <button
                  type="button"
                  onClick={() => setShowClozeHint((v) => !v)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 underline"
                >
                  {showClozeHint ? 'Hide Clue' : 'Show Clue'}
                </button>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1.5">
                <div className="text-xl sm:text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {clozeChoice ? clozeExercise.fullHanzi : clozeExercise.maskedHanzi}
                </div>
                {(showClozeHint || clozeChoice) && (
                  <>
                    {showPinyin && clozeExercise.pinyinHint && (
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {clozeChoice
                          ? clozeExercise.pinyinHint
                          : `Meaning of missing word: “${currentCard.english}”`}
                      </div>
                    )}
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {clozeExercise.englishHint}
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
                {clozeExercise.options.map((opt) => {
                  const chosen = clozeChoice === opt;
                  const isRight = opt === currentCard.hanzi.trim();
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setClozeChoice(opt);
                        setFlipped(true);
                      }}
                      className={`rounded-2xl border py-3 px-2 text-base font-extrabold font-hanzi transition ${
                        clozeChoice
                          ? isRight
                            ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                            : chosen
                              ? 'border-rose-500 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                              : 'border-slate-200 dark:border-slate-800 opacity-50'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {clozeChoice && (
                <div className="flex justify-center">
                  <AudioButtons text={clozeExercise.fullHanzi} />
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 5: WRITING ================= */}
          {mode === 'writing' && (
            <div className="space-y-3">
              <div className="text-center">
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {currentCard.english}
                </div>
                {showPinyin && (
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.pinyin}
                  </div>
                )}
              </div>
              {writableChars[0] ? (
                <HanziStudio
                  key={`srs-write-${currentCard.id}`}
                  character={writableChars[0]}
                  pinyin={currentCard.pinyin}
                  meaning={currentCard.english}
                  size={210}
                  initialMode="guided"
                  onQuizComplete={() => setFlipped(true)}
                />
              ) : (
                <div className="text-center text-xs text-slate-400">
                  No stroke character found for this card.
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 6: SHADOWING PRACTICE ================= */}
          {mode === 'shadowing' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-center space-y-2">
                <span className="inline-block rounded-full bg-indigo-100 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Shadowing Mode · Listen, Echo Native Rhythm & Score
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {targetShadowText}
                </div>
                {showPinyin && targetShadowPinyin && (
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {targetShadowPinyin}
                  </div>
                )}
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {targetShadowEnglish}
                </div>
                <div className="flex justify-center pt-1">
                  <AudioButtons text={targetShadowText} />
                </div>
              </div>

              {isSpeechRecognitionSupported() ? (
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShadowRecord(targetShadowText)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white transition ${
                      shadowRecording
                        ? 'bg-rose-600 animate-pulse'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                    <span>
                      {shadowRecording ? 'Listening (Tap to Finish)...' : 'Record Shadowing'}
                    </span>
                  </button>
                  {shadowError && (
                    <span className="text-xs text-rose-500 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> {shadowError}
                    </span>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200">
                    <MicOff className="h-4 w-4 shrink-0" />
                    <span>
                      Speech Recognition (`zh-CN`) is unsupported in this WebView/browser.
                    </span>
                  </div>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Play audio at 0.6x & 1.0x above, shadow aloud, or optionally test recognition by typing Hanzi/characters below:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualShadowInput}
                      onChange={(e) => setManualShadowInput(e.target.value)}
                      placeholder="Optional: type or paste dictation..."
                      className="flex-1 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!manualShadowInput.trim()) return;
                        setShadowEval(evaluateShadowing(targetShadowText, manualShadowInput));
                        setFlipped(true);
                      }}
                      className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Compare
                    </button>
                  </div>
                </div>
              )}

              {shadowEval && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Spoken: <span className="font-hanzi text-slate-900 dark:text-white">“{shadowEval.spoken}”</span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        shadowEval.accuracy >= 75
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : shadowEval.accuracy >= 45
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {shadowEval.accuracy}% Match
                    </span>
                  </div>

                  {/* Visual progress bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full transition-all ${
                        shadowEval.accuracy >= 75
                          ? 'bg-emerald-500'
                          : shadowEval.accuracy >= 45
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${shadowEval.accuracy}%` }}
                    />
                  </div>

                  {/* Per-character match chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {shadowEval.charMatches.map((cm, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border text-base font-bold font-hanzi ${
                          cm.matched
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                        }`}
                      >
                        {cm.char}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Always let users rate Shadowing card smoothly */}
              {!flipped && (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-emerald-600 py-3 text-sm font-extrabold text-white"
                >
                  Grade Self & Continue →
                </button>
              )}
            </div>
          )}

          {/* ANSWER BACK & SM-2 RATINGS */}
          {!flipped && mode !== 'shadowing' ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:opacity-95 transition"
            >
              <Eye className="h-4 w-4" />
              <span>Show Answer</span>
            </button>
          ) : flipped ? (
            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-center space-y-1.5">
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {currentCard.english}
                </div>
                {(!showPinyin || mode === 'listening') && (
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.pinyin}
                  </div>
                )}
                {currentCard.literalBreakdown && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentCard.literalBreakdown}
                  </p>
                )}
                {currentCard.radicalHint && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentCard.radicalHint}
                  </p>
                )}
                {currentCard.exampleHanzi && (
                  <div className="mt-2 border-t border-slate-200 dark:border-slate-700 pt-2 text-xs">
                    <span className="font-hanzi font-bold text-slate-800 dark:text-slate-200 mr-1.5">
                      {currentCard.exampleHanzi}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      ({currentCard.exampleEnglish})
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {ratingButtons.map((btn) => {
                  const preview = computeNextSM2State(currentCard, btn.rating);
                  return (
                    <button
                      key={btn.rating}
                      type="button"
                      onClick={() => void handleRate(btn.rating)}
                      className={`flex flex-col items-center rounded-xl border py-2.5 transition active:scale-95 ${btn.color}`}
                    >
                      <span className="text-xs font-extrabold">{btn.label}</span>
                      <span className="text-[10px] font-semibold opacity-80">
                        {preview.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Optional AI Custom Practice Generator for Struggling Words */}
      {allCards.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <span>Custom Practice Generator (Optional AI)</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {strugglingCards.length > 0
                  ? `Focus on ${strugglingCards.length} tricky word(s) (${strugglingCards.map((c) => c.hanzi).join('、')}).`
                  : 'Generate extra contextual example sentences and mini-quizzes from your deck.'}
              </p>
            </div>
            <button
              type="button"
              disabled={practiceLoading}
              onClick={() => void handleGenerateCustomPractice()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              {practiceLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{isAIConfigured(aiConfig) ? 'Generate Practice' : 'Setup AI Key'}</span>
            </button>
          </div>

          {practiceError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-300">
              {practiceError}
            </div>
          )}

          {practiceItems.length > 0 && (
            <div className="space-y-3 pt-1">
              {practiceItems.map((item, idx) => {
                const chosen = practiceAnswers[idx];
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                          {item.hanzi}
                        </div>
                        {showPinyin && (
                          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {item.pinyin}
                          </div>
                        )}
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {item.english}
                        </div>
                      </div>
                      <AudioButtons text={item.hanzi} compact />
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                        Quiz: {item.quizQuestion}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.options.map((opt) => {
                          const isSelected = chosen === opt;
                          const isCorrect = opt === item.correctAnswer;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setPracticeAnswers((prev) => ({ ...prev, [idx]: opt }))
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                chosen
                                  ? isCorrect
                                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                                    : isSelected
                                      ? 'border-rose-500 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                                      : 'border-slate-200 dark:border-slate-700 opacity-60'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
