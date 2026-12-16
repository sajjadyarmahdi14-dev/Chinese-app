import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  PenTool,
  Play,
  Plus,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getChapterHanziCount,
  type GradedNovel,
  type NovelChapter,
} from '../../data/novelsData';
import { addWordToSRS, db, markNovelChapterCompleted } from '../../db/storage';
import {
  buildHanziLookupMap,
  getOfflineDictionaryEntries,
  loadFullDictionaryEntries,
  lookupOrSynthesizeWord,
  tokenizeMandarinSentence,
} from '../../services/dictionaryService';
import {
  playCorrectSound,
  playLessonCompleteSound,
  playMistakeSound,
  playTapSound,
} from '../../services/soundService';
import { speakChinese, stopSpeaking } from '../../services/ttsService';
import type { DictionaryEntry } from '../../types/app';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { Mascot } from '../common/Mascot';

const TONE_1 = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2 = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3 = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4 = /[àèìòùǜÀÈÌÒÙǛ]/;

function getToneClass(syllable: string): string {
  if (TONE_1.test(syllable)) return 'text-rose-600 dark:text-rose-400';
  if (TONE_2.test(syllable)) return 'text-amber-600 dark:text-amber-400';
  if (TONE_3.test(syllable)) return 'text-emerald-600 dark:text-emerald-400';
  if (TONE_4.test(syllable)) return 'text-sky-600 dark:text-sky-400';
  return 'text-slate-500 dark:text-slate-400';
}

const ToneColoredPinyin: React.FC<{ pinyin: string; className?: string }> = ({
  pinyin,
  className = '',
}) => (
  <span className={className}>
    {pinyin.split(/(\s+|')/).map((part, idx) =>
      !part || /^\s+$/.test(part) || part === "'" ? (
        <React.Fragment key={idx}>{part}</React.Fragment>
      ) : (
        <span key={idx} className={getToneClass(part)}>
          {part}
        </span>
      )
    )}
  </span>
);

interface NovelReaderProps {
  novel: GradedNovel;
  chapter: NovelChapter;
  chapterIndex: number;
  completedChapterIds: string[];
  onBack: () => void;
  onNavigateChapter: (nextIdx: number) => void;
  onChapterCompleted: (chapterId: string) => void;
}

export const NovelReader: React.FC<NovelReaderProps> = ({
  novel,
  chapter,
  chapterIndex,
  completedChapterIds,
  onBack,
  onNavigateChapter,
  onChapterCompleted,
}) => {
  const { settings, addXP, refreshData, showToast } = useApp();

  const [dictEntries, setDictEntries] = useState<DictionaryEntry[]>(() =>
    getOfflineDictionaryEntries()
  );
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());

  const [showGlobalPinyin, setShowGlobalPinyin] = useState(
    settings.pinyinMode === 'both'
  );
  const [showGlobalEnglish, setShowGlobalEnglish] = useState(true);
  const [pinyinOverrides, setPinyinOverrides] = useState<Record<string, boolean>>({});
  const [englishOverrides, setEnglishOverrides] = useState<Record<string, boolean>>({});
  const [readerSpeed, setReaderSpeed] = useState<'normal' | 'slow'>(
    settings.ttsSpeed
  );

  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const abortPlaybackRef = useRef(false);

  const [peekEntry, setPeekEntry] = useState<DictionaryEntry | null>(null);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  // End-of-chapter Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [chapterDone, setChapterDone] = useState(() =>
    completedChapterIds.includes(chapter.id)
  );
  const [justUnlockedNext, setJustUnlockedNext] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadFullDictionaryEntries()
      .then(({ entries }) => {
        if (!cancelled) setDictEntries(entries);
      })
      .catch(() => {});
    void db.srsCards.toArray().then((cards) => {
      if (!cancelled) setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
    });
    return () => {
      cancelled = true;
      abortPlaybackRef.current = true;
      stopSpeaking();
    };
  }, []);

  // Reset per-chapter state cleanly if chapter prop changes
  useEffect(() => {
    abortPlaybackRef.current = true;
    stopSpeaking();
    setIsPlayingAll(false);
    setActiveSentenceIdx(null);
    setPeekEntry(null);
    setQuizAnswers({});
    setJustUnlockedNext(false);
    setChapterDone(completedChapterIds.includes(chapter.id));
  }, [chapter.id, completedChapterIds]);

  const lookupMap = useMemo(() => buildHanziLookupMap(dictEntries), [dictEntries]);
  const hanziCount = useMemo(() => getChapterHanziCount(chapter), [chapter]);

  const stopChapterAudio = () => {
    abortPlaybackRef.current = true;
    stopSpeaking();
    setIsPlayingAll(false);
    setActiveSentenceIdx(null);
  };

  const playFullChapter = async () => {
    if (isPlayingAll) {
      stopChapterAudio();
      return;
    }
    abortPlaybackRef.current = false;
    setIsPlayingAll(true);

    for (let i = 0; i < chapter.sentences.length; i++) {
      if (abortPlaybackRef.current) break;
      setActiveSentenceIdx(i);
      const text = chapter.sentences[i].hanzi;

      await new Promise<void>((resolve) => {
        const started = speakChinese(text, {
          speed: readerSpeed,
          voiceURI: settings.ttsVoiceURI,
          onEnd: () => resolve(),
          onError: () => resolve(),
        });
        if (!started) resolve();
      });

      if (abortPlaybackRef.current) break;
      await new Promise((r) => setTimeout(r, 240));
    }

    setIsPlayingAll(false);
    setActiveSentenceIdx(null);
  };

  const playSingleSentence = (idx: number, speed: 'normal' | 'slow') => {
    abortPlaybackRef.current = true;
    setIsPlayingAll(false);
    setActiveSentenceIdx(idx);
    speakChinese(chapter.sentences[idx].hanzi, {
      speed,
      voiceURI: settings.ttsVoiceURI,
      onEnd: () => setActiveSentenceIdx((cur) => (cur === idx ? null : cur)),
      onError: () => setActiveSentenceIdx((cur) => (cur === idx ? null : cur)),
    });
  };

  const handleSaveToSRS = async (entry: DictionaryEntry) => {
    const firstEx = entry.examples[0];
    const res = await addWordToSRS({
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      english: entry.english,
      source: 'story',
      hskLevel: entry.hskLevel ?? novel.hskLevel,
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
        ? `Added "${entry.hanzi}" to SRS Review Deck`
        : `"${entry.hanzi}" synced in SRS Review Deck`
    );
  };

  const handleSelectQuiz = (qIdx: number, optIdx: number) => {
    const q = chapter.quiz[qIdx];
    const isCorrect = optIdx === q.correctIndex;
    const next = { ...quizAnswers, [qIdx]: optIdx };
    setQuizAnswers(next);

    if (isCorrect) {
      playCorrectSound(1);
    } else {
      playMistakeSound();
    }

    const allRight =
      chapter.quiz.length > 0 &&
      chapter.quiz.every((item, i) => next[i] === item.correctIndex);

    if (allRight && !justUnlockedNext) {
      const newlyCompleted = !completedChapterIds.includes(chapter.id);
      markNovelChapterCompleted(chapter.id);
      setChapterDone(true);
      setJustUnlockedNext(true);
      onChapterCompleted(chapter.id);
      if (newlyCompleted) {
        addXP(chapter.xpReward);
        showToast(`Chapter ${chapter.chapterNumber} complete! +${chapter.xpReward} XP`);
      } else {
        addXP(5);
      }
      playLessonCompleteSound();
    }
  };

  const hasNextChapter = chapterIndex + 1 < novel.chapters.length;

  return (
    <div className="space-y-4 pb-8">
      {/* Chapter Header & Controls */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopChapterAudio();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Novels</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300">
              {novel.hskLabel}
            </span>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-slate-600 dark:text-slate-300">
              {novel.seasonLabel} • Ch. {chapter.chapterNumber}/{novel.chapters.length}
            </span>
            <span className="rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 text-amber-700 dark:text-amber-300">
              {hanziCount} chars · ~{chapter.readTimeMin}m
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {novel.title} · {novel.englishTitle}
          </p>
          <h2 className="mt-1 text-2xl font-black font-hanzi text-slate-900 dark:text-white">
            第{chapter.chapterNumber}章：{chapter.title}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
            Chapter {chapter.chapterNumber}: {chapter.englishTitle}
          </p>
        </div>

        {/* Audio & Display Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => void playFullChapter()}
            className={`inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3.5 py-2 text-xs font-extrabold text-white transition ${
              isPlayingAll
                ? 'border-rose-800 bg-rose-600 hover:bg-rose-500'
                : 'border-emerald-800 bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop Chapter Audio</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Read Chapter Aloud</span>
              </>
            )}
          </button>

          {/* Speed Selector */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setReaderSpeed('normal')}
              className={`rounded-lg px-2.5 py-1 transition ${
                readerSpeed === 'normal'
                  ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              1.0x
            </button>
            <button
              type="button"
              onClick={() => setReaderSpeed('slow')}
              className={`rounded-lg px-2.5 py-1 transition ${
                readerSpeed === 'slow'
                  ? 'bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-300 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              🐢 0.65x
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowGlobalPinyin((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              showGlobalPinyin
                ? 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {showGlobalPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Pinyin</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGlobalEnglish((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              showGlobalEnglish
                ? 'border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>English</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Tap any Chinese word below to see color-coded Pinyin, definitions, stroke practice & SRS save.
        </p>
      </div>

      {/* Story Sentences */}
      <div className="space-y-3">
        {chapter.sentences.map((sent, idx) => {
          const isCurrent = activeSentenceIdx === idx;
          const showPinyin = pinyinOverrides[sent.id] ?? showGlobalPinyin;
          const showEnglish = englishOverrides[sent.id] ?? showGlobalEnglish;
          const tokens = tokenizeMandarinSentence(sent.hanzi, lookupMap);

          return (
            <div
              key={sent.id}
              className={`rounded-2xl border p-4 transition space-y-2.5 ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm ring-1 ring-emerald-400/50'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-[220px] space-y-1.5">
                  <div className="text-lg sm:text-xl font-bold font-hanzi leading-relaxed text-slate-900 dark:text-white flex flex-wrap items-baseline">
                    {tokens.map((tok, tIdx) =>
                      tok.isChinese ? (
                        <button
                          key={`${sent.id}-${tIdx}`}
                          type="button"
                          onClick={() => {
                            playTapSound();
                            setPeekEntry(lookupOrSynthesizeWord(tok.text, lookupMap));
                          }}
                          className={`rounded px-0.5 transition hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 hover:text-emerald-700 dark:hover:text-emerald-300 underline decoration-dotted decoration-slate-300 dark:decoration-slate-700 underline-offset-4 ${
                            peekEntry?.hanzi === tok.text
                              ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                              : ''
                          }`}
                        >
                          {tok.text}
                        </button>
                      ) : (
                        <span key={`${sent.id}-${tIdx}`}>{tok.text}</span>
                      )
                    )}
                  </div>

                  {showPinyin && (
                    <p className="text-xs sm:text-sm font-semibold">
                      <ToneColoredPinyin pinyin={sent.pinyin} />
                    </p>
                  )}
                </div>

                {/* Sentence Audio & Quick Toggles */}
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => playSingleSentence(idx, 'normal')}
                      className="inline-flex items-center gap-1 rounded-xl border-b-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>1.0x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => playSingleSentence(idx, 'slow')}
                      className="inline-flex items-center gap-1 rounded-xl border-b-2 border-amber-200 dark:border-slate-700 bg-amber-50 dark:bg-slate-800 px-2 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 transition"
                    >
                      <span>🐢</span>
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setPinyinOverrides((prev) => ({ ...prev, [sent.id]: !showPinyin }))
                      }
                      className={`rounded-lg border px-1.5 py-0.5 text-[10px] font-extrabold ${
                        showPinyin
                          ? 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      拼
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEnglishOverrides((prev) => ({
                          ...prev,
                          [sent.id]: !showEnglish,
                        }))
                      }
                      className={`rounded-lg border px-1.5 py-0.5 text-[10px] font-extrabold ${
                        showEnglish
                          ? 'border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      译
                    </button>
                  </div>
                </div>
              </div>

              {showEnglish && (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                  {sent.english}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* End-of-Chapter Quiz */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <BookOpen className="h-3.5 w-3.5" />
              End-of-Chapter Quiz
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Unlock {hasNextChapter ? `Chapter ${chapter.chapterNumber + 1}` : 'Season Finale Badge'}
            </h3>
          </div>
          {chapterDone && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Chapter Mastered
            </span>
          )}
        </div>

        <div className="space-y-4">
          {chapter.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[qIdx];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={qIdx}
                className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let btnClass =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-emerald-400';
                    if (selected) {
                      btnClass = isCorrect
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-bold'
                        : 'border-rose-400 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectQuiz(qIdx, optIdx)}
                        className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition ${btnClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {chosen !== undefined && (
                  <p
                    className={`text-xs font-medium ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? '✓ ' : '✗ '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Bao Celebration & Next Chapter Button */}
        {(justUnlockedNext || chapterDone) && (
          <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-3">
            <Mascot
              mood="celebrating"
              size="sm"
              speechBubble={
                hasNextChapter
                  ? `Chapter ${chapter.chapterNumber} complete! Ready for the next clue?`
                  : `Amazing! You finished all chapters of ${novel.englishTitle}!`
              }
              speechSubtext={`+${chapter.xpReward} Reading XP`}
            />

            <div className="flex flex-wrap gap-2">
              {hasNextChapter ? (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onNavigateChapter(chapterIndex + 1);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 px-4 py-3 text-sm font-extrabold text-white transition"
                >
                  <span>Next: Chapter {chapter.chapterNumber + 1}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    stopChapterAudio();
                    onBack();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 px-4 py-3 text-sm font-extrabold text-white transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Browse More Graded Novels</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tap-Any-Word Instant Bottom Dictionary Sheet */}
      {peekEntry && (
        <div
          className="fixed bottom-16 left-0 right-0 z-40 mx-auto max-w-3xl px-3"
          role="dialog"
          aria-label={`Word lookup for ${peekEntry.hanzi}`}
        >
          <div className="rounded-3xl border-2 border-emerald-300 dark:border-emerald-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 shadow-2xl space-y-3 animate-sheet-slide-up">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-black font-hanzi text-slate-900 dark:text-white">
                    {peekEntry.hanzi}
                  </span>
                  {peekEntry.traditional && peekEntry.traditional !== peekEntry.hanzi && (
                    <span className="text-xs text-slate-400 font-hanzi">
                      (繁: {peekEntry.traditional})
                    </span>
                  )}
                  {peekEntry.pinyin && (
                    <ToneColoredPinyin
                      pinyin={peekEntry.pinyin}
                      className="text-sm font-extrabold"
                    />
                  )}
                  {peekEntry.hskLevel && (
                    <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                      HSK {peekEntry.hskLevel}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                  {peekEntry.english}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPeekEntry(null)}
                aria-label="Close word popup"
                className="rounded-xl p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AudioButtons text={peekEntry.hanzi} compact />
              <button
                type="button"
                onClick={() =>
                  setWriteTarget({
                    hanzi: peekEntry.hanzi,
                    pinyin: peekEntry.pinyin,
                    english: peekEntry.english,
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Practice Writing</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSaveToSRS(peekEntry)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  savedHanzi.has(peekEntry.hanzi.trim())
                    ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {savedHanzi.has(peekEntry.hanzi.trim()) ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved to SRS</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ Add to SRS</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stroke-Order Practice Modal (z-50 renders over bottom word popup) */}
      <HanziWriteModal
        target={writeTarget}
        onClose={() => setWriteTarget(null)}
      />
    </div>
  );
};
