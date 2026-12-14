import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Ear,
  Eye,
  Loader2,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SRSCard, SRSReviewMode, SRSRating } from '../../types/app';
import {
  computeNextSM2State,
  getAllSRSCards,
  getDueSRSCards,
  recordSRSReview,
} from '../../services/srsService';
import { AudioButtons } from '../common/AudioButtons';
import { HanziStudio } from '../hanzi/HanziStudio';
import { speakChinese } from '../../services/ttsService';
import { db, incrementReviewCount } from '../../db/storage';
import {
  generateCustomPracticeForWords,
  isAIConfigured,
  type CustomPracticeItem,
} from '../../services/aiService';

export const ReviewTab: React.FC = () => {
  const {
    settings,
    aiConfig,
    addXP,
    refreshData,
    showToast,
    setActiveTab,
  } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  const [mode, setMode] = useState<SRSReviewMode>('meaning');
  const [dueCards, setDueCards] = useState<SRSCard[]>([]);
  const [allCards, setAllCards] = useState<SRSCard[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [writingCharIdx, setWritingCharIdx] = useState(0);

  // AI Custom Practice state
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceItems, setPracticeItems] = useState<CustomPracticeItem[]>([]);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceError, setPracticeError] = useState<string | null>(null);

  const loadDeck = useCallback(async () => {
    setLoading(true);
    const [due, all] = await Promise.all([getDueSRSCards(), getAllSRSCards()]);
    setDueCards(due);
    setAllCards(all);
    setFlipped(false);
    setWritingCharIdx(0);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDeck();
  }, [loadDeck]);

  const currentCard = dueCards[0] ?? null;

  const cardHanziChars = useMemo(() => {
    if (!currentCard) return [];
    const matches = currentCard.hanzi.match(/[\u4e00-\u9fff]/g);
    return matches ? Array.from(new Set(matches)) : [];
  }, [currentCard]);

  // Auto-play audio when entering listening card
  useEffect(() => {
    if (currentCard && mode === 'listening' && !flipped) {
      speakChinese(currentCard.hanzi, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });
    }
  }, [currentCard, mode, flipped, settings.ttsSpeed, settings.ttsVoiceURI]);

  const handleRate = async (rating: SRSRating) => {
    if (!currentCard) return;
    await recordSRSReview(currentCard, rating);
    incrementReviewCount();
    addXP(rating === 1 ? 2 : 5);
    await refreshData();
    await loadDeck();
  };

  const handleSeedStarterDeck = async () => {
    const now = Date.now();
    const starters: SRSCard[] = [
      {
        id: 'vocab:你好',
        itemType: 'vocab',
        hanzi: '你好',
        pinyin: 'nǐ hǎo',
        english: 'Hello / Hi',
        literalBreakdown: '你 (you) + 好 (good)',
        lessonId: 'u1-l1',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: now,
        lapses: 0,
        createdAt: now,
      },
      {
        id: 'vocab:谢谢',
        itemType: 'vocab',
        hanzi: '谢谢',
        pinyin: 'xièxie',
        english: 'Thank you',
        literalBreakdown: 'Doubled 谢 (thank)',
        lessonId: 'u1-l1',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: now,
        lapses: 0,
        createdAt: now,
      },
      {
        id: 'vocab:再见',
        itemType: 'vocab',
        hanzi: '再见',
        pinyin: 'zàijiàn',
        english: 'Goodbye',
        literalBreakdown: '再 (again) + 见 (see)',
        lessonId: 'u1-l1',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: now,
        lapses: 0,
        createdAt: now,
      },
      {
        id: 'vocab:水',
        itemType: 'vocab',
        hanzi: '水',
        pinyin: 'shuǐ',
        english: 'water',
        lessonId: 'u3-l1',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: now,
        lapses: 0,
        createdAt: now,
      },
      {
        id: 'vocab:茶',
        itemType: 'vocab',
        hanzi: '茶',
        pinyin: 'chá',
        english: 'tea',
        lessonId: 'u3-l1',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: now,
        lapses: 0,
        createdAt: now,
      },
    ];
    await db.srsCards.bulkPut(starters);
    await refreshData();
    await loadDeck();
    showToast('Added 5 starter flashcards to your review queue!');
  };

  const masteredCount = allCards.filter((c) => c.intervalDays >= 6).length;
  const strugglingCards = useMemo(
    () =>
      [...allCards]
        .filter((c) => c.lapses > 0 || c.easeFactor < 2.4)
        .sort((a, b) => b.lapses - a.lapses)
        .slice(0, 6),
    [allCards]
  );

  const handleGenerateCustomPractice = async () => {
    if (!isAIConfigured(aiConfig)) {
      setActiveTab('profile');
      showToast('Configure a free AI provider in Settings first.');
      return;
    }
    const targetWords = strugglingCards.length > 0 ? strugglingCards : allCards.slice(0, 5);
    if (targetWords.length === 0) {
      showToast('Complete a lesson or add cards first!');
      return;
    }

    setPracticeLoading(true);
    setPracticeError(null);
    setPracticeItems([]);
    setPracticeAnswers({});
    try {
      const items = await generateCustomPracticeForWords(aiConfig, targetWords);
      setPracticeItems(items);
    } catch (err) {
      setPracticeError(err instanceof Error ? err.message : 'Failed to generate custom practice.');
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
      color: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300',
    },
    {
      rating: 2,
      label: 'Hard',
      color: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300',
    },
    {
      rating: 3,
      label: 'Good',
      color: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300',
    },
    {
      rating: 4,
      label: 'Easy',
      color: 'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Spaced Repetition Review (SM-2)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reviews adapt to how confidently you recall each word and character.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-xl bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 text-rose-600 dark:text-rose-300">
              Due: {dueCards.length}
            </span>
            <span className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-emerald-600 dark:text-emerald-300">
              Mastered: {masteredCount}
            </span>
            <span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-slate-600 dark:text-slate-300">
              Deck: {allCards.length}
            </span>
          </div>
        </div>

        {/* Review Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('meaning');
              setFlipped(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'meaning'
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            <span>Meaning</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('listening');
              setFlipped(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'listening'
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Ear className="h-3.5 w-3.5" />
            <span>Listening</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('writing');
              setFlipped(false);
              setWritingCharIdx(0);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'writing'
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>Writing</span>
          </button>
        </div>
      </div>

      {/* Main Flashcard Stage */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-emerald-500" />
        </div>
      ) : allCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <BookOpen className="mx-auto h-10 w-10 text-emerald-500" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Your SRS Deck is Empty
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Complete any lesson in the Learn tab to automatically add words & characters here, or load 5 starter flashcards to test review right away.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              Go to Lessons
            </button>
            <button
              type="button"
              onClick={() => void handleSeedStarterDeck()}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Load 5 Starter Cards
            </button>
          </div>
        </div>
      ) : !currentCard ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            All Caught Up! 辛苦了!
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            You have 0 due cards right now across your {allCards.length}-card deck. Come back later or complete another lesson!
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Learn More Words
            </button>
            <button
              type="button"
              onClick={() => void loadDeck()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span className="uppercase tracking-wider">
              {currentCard.itemType === 'character' ? 'Hanzi Character' : 'Vocabulary'} • Rep{' '}
              {currentCard.repetitions}
            </span>
            <span>Ease {currentCard.easeFactor.toFixed(2)}</span>
          </div>

          {/* CARD FRONT BY MODE */}
          {mode === 'meaning' && (
            <div className="py-4 text-center space-y-3">
              <div className="text-5xl font-bold font-hanzi text-slate-900 dark:text-white">
                {currentCard.hanzi}
              </div>
              {showPinyin && (
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {currentCard.pinyin}
                </div>
              )}
              <div>
                <AudioButtons text={currentCard.hanzi} />
              </div>
            </div>
          )}

          {mode === 'listening' && (
            <div className="py-4 text-center space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Listen & Recall Meaning
              </p>
              <button
                type="button"
                onClick={() =>
                  speakChinese(currentCard.hanzi, {
                    speed: 'normal',
                    voiceURI: settings.ttsVoiceURI,
                  })
                }
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 active:scale-95 transition"
              >
                <Volume2 className="h-7 w-7" />
              </button>
              <div>
                <AudioButtons text={currentCard.hanzi} compact />
              </div>
              {flipped && (
                <div className="pt-2">
                  <div className="text-3xl font-bold font-hanzi text-slate-900 dark:text-white">
                    {currentCard.hanzi}
                  </div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.pinyin}
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'writing' && (
            <div className="space-y-3">
              <div className="text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Write the Hanzi from Memory
                </div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  {currentCard.english}
                </div>
                {showPinyin && (
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.pinyin}
                  </div>
                )}
              </div>

              {cardHanziChars.length > 1 && (
                <div className="flex justify-center gap-1.5">
                  {cardHanziChars.map((ch, i) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setWritingCharIdx(i)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        i === writingCharIdx
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Char {i + 1}
                    </button>
                  ))}
                </div>
              )}

              {cardHanziChars[writingCharIdx] && (
                <HanziStudio
                  key={`${currentCard.id}-${cardHanziChars[writingCharIdx]}`}
                  character={cardHanziChars[writingCharIdx]}
                  size={210}
                  initialMode="blind"
                  onQuizComplete={() => setFlipped(true)}
                />
              )}
            </div>
          )}

          {/* ANSWER BACK */}
          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:opacity-95 transition"
            >
              <Eye className="h-4 w-4" />
              <span>Show Answer</span>
            </button>
          ) : (
            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-center space-y-1">
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {currentCard.english}
                </div>
                {!showPinyin && (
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
              </div>

              {/* SM-2 Rating Buttons */}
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
          )}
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
