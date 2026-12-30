import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Heart,
  HelpCircle,
  Lightbulb,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCourseForPair, getLanguagePack } from '../../data/languages/registry';
import type { CourseExercise, CourseLesson, UnitTeachingGuide } from '../../data/languages/types';
import { speakText, stopSpeaking } from '../../services/ttsService';
import {
  evaluateSpeech,
  startSpeechCheck,
} from '../../services/speechService';
import {
  playComboSound,
  playCorrectSound,
  playCardFlipSound,
  playGuideOpenSound,
  playStreakFireSound,
  playLessonCompleteSound,
  playMicStartSound,
  playPairMatchSound,
  playTapSound,
  playWrongBuzzSound,
} from '../../services/soundService';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { ToneContourSVG } from './ToneContourSVG';
import { JellyMascot } from '../common/JellyMascot';
import { VocabSticker, matchVocabStickerKey } from '../common/VocabSticker';
import { pickDistinctStickersForOptions, pickLessonSceneTheme } from '../../utils/lessonThemes';
import { recordDailyQuestProgress } from '../../services/dailyQuestsService';
import { UnitGuideSheet } from './UnitGuideSheet';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { getTargetTextDir, splitBidiSegments } from '../../utils/bidiUtils';
import {
  clearLessonCheckpoint,
  loadLessonCheckpoint,
  saveLessonCheckpoint,
} from '../../services/lessonCheckpointService';

interface GamifiedLessonPlayerProps {
  lesson: CourseLesson;
  onExit: () => void;
  onNextLesson?: () => void;
  nextLessonTitle?: string;
  unitGuide?: UnitTeachingGuide;
}

const MAX_HEARTS = 5;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const GamifiedLessonPlayer: React.FC<GamifiedLessonPlayerProps> = ({
  lesson,
  onExit,
  onNextLesson,
  nextLessonTitle,
  unitGuide: unitGuideProp,
}) => {
  const {
    nativeLang,
    targetLang,
    t,
    isRTL,
    settings,
    completeCourseLesson,
    openPracticeSection,
    hearts,
    setHearts,
  } = useApp();

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [lesson.id]);

  const targetPack = getLanguagePack(targetLang);
  const targetDir = getTargetTextDir(targetLang);

  const renderBidi = (text?: string): React.ReactNode => {
    if (!text) return null;
    const segs = splitBidiSegments(text, targetLang);
    return segs.map((seg, i) =>
      seg.dir ? (
        <bdi key={i} dir={seg.dir} style={{ unicodeBidi: 'isolate' }}>
          {seg.text}
        </bdi>
      ) : (
        <React.Fragment key={i}>{seg.text}</React.Fragment>
      )
    );
  };

  const skipStageLabel =
    nativeLang === 'fa'
      ? 'یاد گرفتم، رد کردن مرحله'
      : nativeLang === 'zh'
        ? '已掌握，跳过'
        : 'Learned — Skip Stage';
  const restartStageLabel =
    nativeLang === 'fa'
      ? 'شروع از اول'
      : nativeLang === 'zh'
        ? '重新开始'
        : 'Restart Stage';
  const resolvedUnit = useMemo(
    () => getCourseForPair(nativeLang, targetLang).units.find((u) => u.id === lesson.unitId),
    [nativeLang, targetLang, lesson.unitId]
  );
  const unitGuide = unitGuideProp ?? resolvedUnit?.unitGuide;
  const sceneTheme = useMemo(() => pickLessonSceneTheme(lesson.title, lesson.id), [lesson.title, lesson.id]);

  // Dynamic queue supports Duolingo-style "Review Your Mistakes" loop
  const [queue, setQueue] = useState<CourseExercise[]>(lesson.exercises);
  const [isReviewRound, setIsReviewRound] = useState(false);
  const [missedExercises, setMissedExercises] = useState<CourseExercise[]>([]);
  const [showPreLessonGuide, setShowPreLessonGuide] = useState<boolean>(Boolean(unitGuide));
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  const gotItNextLabel =
    nativeLang === 'fa'
      ? 'یاد گرفتم، بریم بعدی'
      : nativeLang === 'zh'
        ? '懂了，下一课'
        : 'Got it — Next';

  const vocabByTarget = useMemo(() => {
    const map = new Map<string, { transliteration?: string; native?: string }>();
    for (const v of lesson.vocab ?? []) {
      map.set(v.target.trim(), { transliteration: v.transliteration, native: v.native });
    }
    return map;
  }, [lesson.vocab]);

  const getOptionPinyin = (opt: string): string | undefined => {
    if (targetLang !== 'zh') return undefined;
    const hit = vocabByTarget.get(opt.trim());
    return hit?.transliteration;
  };

  const openStrokePractice = (text?: string, translit?: string, meaning?: string) => {
    if (!text) return;
    const firstHanzi = Array.from(text).find((ch) => /[\u4e00-\u9fff]/.test(ch));
    if (!firstHanzi) return;
    playTapSound();
    setWriteTarget({
      hanzi: firstHanzi,
      pinyin: translit ?? vocabByTarget.get(text.trim())?.transliteration ?? '',
      english: meaning ?? vocabByTarget.get(text.trim())?.native ?? '',
    });
  };

  const [resumedFromStep, setResumedFromStep] = useState<number | null>(null);

  useEffect(() => {
    const saved = loadLessonCheckpoint(targetLang, lesson.id);
    if (saved) {
      const byId = new Map(lesson.exercises.map((ex) => [ex.id, ex]));
      const restoredMissed = saved.missedExerciseIds
        .map((id) => byId.get(id))
        .filter((ex): ex is CourseExercise => Boolean(ex));
      const restoredQueue =
        saved.isReviewRound && restoredMissed.length > 0 ? restoredMissed : lesson.exercises;
      const safeIndex = Math.min(Math.max(0, saved.stepIndex), Math.max(0, restoredQueue.length - 1));
      setQueue(restoredQueue);
      setIsReviewRound(saved.isReviewRound && restoredMissed.length > 0);
      setMissedExercises(saved.isReviewRound ? [] : restoredMissed);
      setStepIndex(safeIndex);
      setCombo(saved.combo ?? 0);
      setBonusXp(saved.bonusXp ?? 0);
      setCorrectCount(saved.correctCount ?? 0);
      setAnsweredTotal(saved.answeredTotal ?? 0);
      setCompleted(false);
      setShowPreLessonGuide(false);
      setResumedFromStep(safeIndex + 1);
      return;
    }
    setQueue(lesson.exercises);
    setIsReviewRound(false);
    setMissedExercises([]);
    setStepIndex(0);
    setCombo(0);
    setBonusXp(0);
    setCorrectCount(0);
    setAnsweredTotal(0);
    setCompleted(false);
    setResumedFromStep(null);
    setShowPreLessonGuide(Boolean(unitGuideProp ?? resolvedUnit?.unitGuide));
  }, [lesson.id, targetLang]);

  const exercises = queue;

  const [stepIndex, setStepIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bonusXp, setBonusXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Instant feedback sheet state
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message?: string;
    correctAnswer?: string;
  } | null>(null);

  // Exercise-specific states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedTone, setSelectedTone] = useState<number | null>(null);

  // Word-bank state
  const [chosenTokens, setChosenTokens] = useState<{ token: string; bankIdx: number }[]>([]);

  // Pair-match state
  const [selectedTargetPairId, setSelectedTargetPairId] = useState<string | null>(null);
  const [selectedNativePairId, setSelectedNativePairId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongFlashPair, setWrongFlashPair] = useState<string | null>(null);

  // Speaking state
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [typedFallback, setTypedFallback] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);

  const current = exercises[stepIndex];

  const shuffledBank = useMemo(() => {
    if (!current || current.type !== 'word-bank' || !current.wordBank) return [];
    return shuffle(current.wordBank);
  }, [current?.id]);

  const shuffledNativePairs = useMemo(() => {
    if (!current || current.type !== 'pair-match' || !current.pairs) return [];
    return shuffle(current.pairs);
  }, [current?.id]);

  const playAudio = useCallback(
    (text?: string, speed: 'normal' | 'slow' = 'normal') => {
      if (!text) return;
      void speakText(text, targetPack.ttsLang, { speed });
    },
    [targetPack.ttsLang]
  );

  // Reset per-step state & auto-play audio for listening / tone trainer
  useEffect(() => {
    setFeedback(null);
    setSelectedOption(null);
    setIsFlipped(false);
    setSelectedTone(null);
    setChosenTokens([]);
    setSelectedTargetPairId(null);
    setSelectedNativePairId(null);
    setMatchedPairIds([]);
    setWrongFlashPair(null);
    setIsListening(false);
    setInterimText('');
    setTypedFallback('');
    setSpeechError(null);

    if (current && (current.type === 'listening' || current.type === 'tone-trainer') && current.audioText) {
      const timer = setTimeout(() => playAudio(current.audioText, 'normal'), 250);
      return () => clearTimeout(timer);
    }
  }, [current?.id, playAudio]);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (completed || showPreLessonGuide) return;
    if (stepIndex > 0 || isReviewRound || missedExercises.length > 0) {
      saveLessonCheckpoint({
        targetLang,
        lessonId: lesson.id,
        stepIndex,
        isReviewRound,
        missedExerciseIds: missedExercises.map((m) => m.id),
        correctCount,
        answeredTotal,
        bonusXp,
        combo,
        totalSteps: exercises.length,
        updatedAt: Date.now(),
      });
    }
  }, [
    targetLang,
    lesson.id,
    stepIndex,
    isReviewRound,
    missedExercises,
    correctCount,
    answeredTotal,
    bonusXp,
    combo,
    exercises.length,
    completed,
    showPreLessonGuide,
  ]);

  const recordOutcome = useCallback(
    (isCorrect: boolean, message?: string, correctAnswer?: string) => {
      setAnsweredTotal((n) => n + 1);
      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        recordDailyQuestProgress({ maxCombo: nextCombo });
        setCorrectCount((n) => n + 1);
        if (nextCombo >= 3 && nextCombo % 2 === 1) {
          setBonusXp((x) => x + 5);
          playStreakFireSound(); playComboSound(nextCombo);
        } else {
          playCorrectSound(nextCombo);
        }
        setFeedback({ correct: true, message });
      } else {
        setCombo(0);
        playWrongBuzzSound();
        if (!settings.unlimitedHearts) {
          setHearts((h) => Math.max(0, h - 1));
        }
        if (current) {
          setMissedExercises((prev) =>
            prev.some((item) => item.id === current.id) ? prev : [...prev, current]
          );
        }
        setFeedback({ correct: false, message, correctAnswer });
      }
    },
    [combo, settings.unlimitedHearts, current]
  );

  const finishLessonNow = useCallback(() => {
    clearLessonCheckpoint(targetLang, lesson.id);
    setResumedFromStep(null);
    const accuracy =
      answeredTotal > 0 ? Math.round((correctCount / answeredTotal) * 100) : 100;
    const totalXp = lesson.xpReward + bonusXp;
    completeCourseLesson(lesson.id, accuracy, totalXp, lesson.unitId);
    recordDailyQuestProgress({ lessonsDelta: 1, todayXp: totalXp });
    playLessonCompleteSound();
    setCompleted(true);
  }, [targetLang, answeredTotal, correctCount, lesson.xpReward, lesson.id, lesson.unitId, bonusXp, completeCourseLesson]);

  const restartStage = useCallback(() => {
    playTapSound();
    clearLessonCheckpoint(targetLang, lesson.id);
    setResumedFromStep(null);
    setQueue(lesson.exercises);
    setIsReviewRound(false);
    setMissedExercises([]);
    setStepIndex(0);
    setCombo(0);
    setBonusXp(0);
    setCorrectCount(0);
    setAnsweredTotal(0);
    setFeedback(null);
    setSelectedOption(null);
    setChosenTokens([]);
    setCompleted(false);
    setShowPreLessonGuide(false);
  }, [targetLang, lesson.id, lesson.exercises]);

  const handleContinue = () => {
    playTapSound();
    if (stepIndex + 1 >= exercises.length) {
      // If any exercises were answered incorrectly in this round, re-queue them
      if (missedExercises.length > 0) {
        setQueue(missedExercises);
        setMissedExercises([]);
        setIsReviewRound(true);
        setStepIndex(0);
        return;
      }
      finishLessonNow();
      return;
    }
    setStepIndex((i) => i + 1);
  };

  // Pair matching evaluation
  useEffect(() => {
    if (!selectedTargetPairId || !selectedNativePairId || !current || current.type !== 'pair-match') return;

    if (selectedTargetPairId === selectedNativePairId) {
      const nextMatched = [...matchedPairIds, selectedTargetPairId];
      setMatchedPairIds(nextMatched);
      setSelectedTargetPairId(null);
      setSelectedNativePairId(null);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      playPairMatchSound(nextCombo);

      if (current.pairs && nextMatched.length === current.pairs.length) {
        recordOutcome(true, current.explanation);
      }
    } else {
      playWrongBuzzSound();
      setWrongFlashPair(`${selectedTargetPairId}|${selectedNativePairId}`);
      setCombo(0);
      const timer = setTimeout(() => {
        setSelectedTargetPairId(null);
        setSelectedNativePairId(null);
        setWrongFlashPair(null);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [selectedTargetPairId, selectedNativePairId]);

  const handleStartSpeak = () => {
    if (!current || !current.expectedSpeech) return;
    setSpeechError(null);
    setInterimText('');
    playMicStartSound();
    setIsListening(true);

    startSpeechCheck({
      lang: targetPack.ttsLang,
      onInterim: (text) => setInterimText(text),
      onResult: (transcript) => {
        setIsListening(false);
        const evalRes = evaluateSpeech({ spokenText: transcript, expectedText: current.expectedSpeech ?? '', lang: targetPack.ttsLang, expectedPinyin: current.transliteration });
        recordOutcome(
          evalRes.matched,
          current.explanation ?? `${Math.round(evalRes.score * 100)}% match ("${transcript}")`,
          `${current.targetText ?? ''} ${current.transliteration ? `(${current.transliteration})` : ''}`
        );
      },
      onError: (err) => {
        setIsListening(false);
        setSpeechError(err);
      },
      onEnd: () => setIsListening(false),
    });
  };

  // Out of hearts screen
  if (!settings.unlimitedHearts && hearts === 0 && !completed) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 p-7 text-center shadow-lg space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-500">
          <Heart className="h-8 w-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {t.heartsEmptyTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.heartsEmptyDesc}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              playCorrectSound(2);
              setHearts(MAX_HEARTS);
            }}
            className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow hover:bg-emerald-500 transition"
          >
            {t.refillHearts}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300"
          >
            {t.backToPath}
          </button>
        </div>
      </div>
    );
  }

  // Lesson complete celebration screen
  if (completed) {
    const accuracy =
      answeredTotal > 0 ? Math.round((correctCount / answeredTotal) * 100) : 100;
    const totalXp = lesson.xpReward + bonusXp;

    const nextLabel = isRTL
      ? 'درس بعدی ←'
      : 'Next Lesson →';

    return (
      <div className="duo-card relative overflow-hidden mx-auto max-w-md p-7 text-center space-y-5">
        <ConfettiBurst active />
        <div className="flex justify-center pt-1">
          <JellyMascot mood="cheering" size={120} />
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {t.lessonComplete}
          </h2>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{lesson.title}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#ffc800] bg-[#ffc800]/10 p-4">
            <div className="text-[11px] font-black uppercase tracking-wider text-[#e5b400] dark:text-[#ffd84d]">
              {t.xpEarnedLabel}
            </div>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              +{totalXp} XP
            </div>
          </div>
          <div className="rounded-2xl border-2 border-[#58cc02] bg-[#58cc02]/10 p-4">
            <div className="text-[11px] font-black uppercase tracking-wider text-[#46a302] dark:text-[#7ee834]">
              {t.accuracyLabel}
            </div>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {accuracy}%
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          {onNextLesson && (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onNextLesson();
              }}
              className="duo-btn duo-btn-green w-full py-3.5 text-base"
            >
              <span>{nextLabel}</span>
              {nextLessonTitle && (
                <span className="truncate max-w-[160px] text-xs opacity-90 font-bold">
                  ({nextLessonTitle})
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onExit();
            }}
            className={`duo-btn w-full py-3 text-sm ${onNextLesson ? 'duo-btn-ghost' : 'duo-btn-green'}`}
          >
            {t.backToPath}
          </button>
        </div>
      </div>
    );
  }

  if (showPreLessonGuide && unitGuide && !completed) {
    return (
      <div className="mx-auto max-w-xl space-y-3 pb-10">
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={onExit}
            aria-label={t.exitLesson}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 truncate max-w-[70%]">
            {lesson.title}
          </span>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setShowPreLessonGuide(false);
            }}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline px-2 py-1"
          >
            {nativeLang === 'fa' ? 'رد شدن' : nativeLang === 'zh' ? '跳过' : 'Skip'}
          </button>
        </div>
        <UnitGuideSheet
          guide={unitGuide}
          vocab={lesson.vocab}
          ttsLang={targetPack.ttsLang}
          nativeLang={nativeLang}
          unitTitle={resolvedUnit ? `${resolvedUnit.emoji} ${resolvedUnit.title}` : lesson.title}
          mode="pre-lesson"
          onContinue={() => setShowPreLessonGuide(false)}
        />
      </div>
    );
  }

  if (!current) return null;

  const progressPct = Math.round(((stepIndex + (feedback ? 1 : 0)) / Math.max(1, exercises.length)) * 100);

  return (
    <div className="mx-auto max-w-xl space-y-5 pt-2 pb-10 scroll-mt-24">
      {/* Top Lesson HUD */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label={t.exitLesson}
          className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-[#37464f]">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300 relative"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {combo >= 2 && (
          <span className="animate-combo-pop inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-400">
            <Flame className="h-3.5 w-3.5 fill-current" />
            {t.comboLabel(combo)}
          </span>
        )}

        {unitGuide && (
          <button
            type="button"
            onClick={() => {
              playGuideOpenSound();
              setShowGuideModal(true);
            }}
            aria-label="Unit Guide"
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-300 hover:bg-amber-100 transition shrink-0"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{nativeLang === 'fa' ? 'راهنما' : nativeLang === 'zh' ? '指南' : 'Guide'}</span>
          </button>
        )}

        <div className="flex items-center gap-1 text-rose-500 font-extrabold text-sm">
          <Heart className="h-4 w-4 fill-current" />
          <span>{settings.unlimitedHearts ? '∞' : hearts}</span>
        </div>
      </div>

      {/* Persistent Resume Indicator + Two Clear Stage Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/50 px-3 py-2">
        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          {resumedFromStep !== null ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 dark:bg-sky-900/50 px-2 py-0.5 text-sky-700 dark:text-sky-300">
              {nativeLang === 'fa'
                ? `ادامه از ${resumedFromStep}/${exercises.length}`
                : nativeLang === 'zh'
                  ? `已从 ${resumedFromStep}/${exercises.length} 继续`
                  : `Resumed from ${resumedFromStep}/${exercises.length}`}
            </span>
          ) : (
            <span>
              {stepIndex + 1}/{exercises.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={restartStage}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{restartStageLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              finishLessonNow();
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-extrabold text-white transition"
          >
            <CheckCircle2 className="h-3 w-3" />
            <span>{skipStageLabel}</span>
          </button>
        </div>
      </div>

      {/* Duolingo "Review Your Mistakes" Round Banner */}
      {isReviewRound && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 shrink-0 text-amber-500" />
            <p className="text-xs sm:text-sm font-extrabold">
              {nativeLang === 'fa'
                ? 'بیا اشتباهاتت رو دوباره مرور کنیم!'
                : nativeLang === 'zh'
                  ? '一起来复习错题吧！'
                  : "Let's review the ones you missed!"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              finishLessonNow();
            }}
            className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition shrink-0"
          >
            {gotItNextLabel} →
          </button>
        </div>
      )}

      {showGuideModal && unitGuide && (
        <UnitGuideSheet
          guide={unitGuide}
          vocab={lesson.vocab}
          ttsLang={targetPack.ttsLang}
          nativeLang={nativeLang}
          unitTitle={resolvedUnit ? `${resolvedUnit.emoji} ${resolvedUnit.title}` : lesson.title}
          mode="modal"
          onContinue={() => setShowGuideModal(false)}
          onClose={() => setShowGuideModal(false)}
        />
      )}

      {/* Dynamic Lesson Scene Theme Banner */}
      <div className={`rounded-2xl border ${sceneTheme.border} bg-gradient-to-r ${sceneTheme.gradient} px-3.5 py-2 flex items-center justify-between gap-2`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">{sceneTheme.emoji}</span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
              {sceneTheme.label}
            </p>
            <p className="text-xs font-extrabold text-slate-800 dark:text-white truncate">
              {lesson.title}
            </p>
          </div>
        </div>
        <VocabSticker sticker={sceneTheme.sticker} size={32} />
      </div>

      {/* Cute Expressive Mascot & Sticker Strip */}
      {(() => {
        const mood = feedback
          ? feedback.correct
            ? combo >= 3
              ? 'cheering'
              : 'happy'
            : 'sad'
          : 'thinking';
        const stickerKey = matchVocabStickerKey(
          current.targetText || current.audioText || current.prompt
        );
        return (
          <div className="flex items-center justify-between gap-3 px-1">
            <JellyMascot
              mood={mood}
              size={64}
              speechBubble={
                feedback
                  ? feedback.correct
                    ? combo >= 3
                      ? `COMBO ×${combo}!`
                      : t.correctTitle
                    : t.wrongTitle
                  : undefined
              }
            />
            {stickerKey && (
              <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464f] bg-white dark:bg-[#202f36] p-2 shadow-sm">
                <VocabSticker sticker={stickerKey} size={46} />
              </div>
            )}
          </div>
        );
      })()}

      {/* Exercise Card */}
      <div key={current.id} className="animate-duo-slide-in rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {current.type.replace('-', ' ')} · {stepIndex + 1}/{exercises.length}
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {current.prompt}
          </h2>
        </div>

        {/* Audio Bar (when audioText exists and not flashcard/pair-match) */}
        {current.audioText && current.type !== 'pair-match' && current.type !== 'flashcard' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => playAudio(current.audioText, 'normal')}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-sky-400 active:scale-95 transition"
            >
              <Volume2 className="h-4 w-4" />
              {t.listenNormal}
            </button>
            <button
              type="button"
              onClick={() => playAudio(current.audioText, 'slow')}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-3.5 py-2.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition"
            >
              <Turtle className="h-4 w-4" />
              {t.listenSlow}
            </button>
          </div>
        )}

        {/* 1. 3D Flip Flashcard */}
        {current.type === 'flashcard' && (
          <div className="space-y-4">
            <div
              onClick={() => {
                playCardFlipSound();
                setIsFlipped((f) => !f);
              }}
              className="flip-card cursor-pointer select-none"
            >
              <div className={`flip-inner ${isFlipped ? 'is-flipped' : ''}`} style={{ minHeight: 200 }}>
                {/* Front */}
                <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-6 text-center space-y-2">
                  {current.article && (
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white ${
                        current.article === 'der' || current.article === 'le' || current.article === 'un'
                          ? 'bg-sky-500'
                          : current.article === 'die' || current.article === 'la' || current.article === 'une'
                            ? 'bg-rose-500'
                            : 'bg-emerald-500'
                      }`}
                    >
                      {current.article}
                    </span>
                  )}
                  <div dir={targetDir} className="text-4xl font-extrabold text-slate-900 dark:text-white font-hanzi">
                    {current.targetText}
                  </div>
                  {current.transliteration && (
                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      {current.transliteration}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playAudio(current.audioText ?? current.targetText, 'normal');
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-sm"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> {t.listenNormal}
                  </button>
                  {targetLang === 'zh' && /[\u4e00-\u9fff]/.test(current.targetText ?? '') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openStrokePractice(current.targetText, current.transliteration);
                      }}
                      className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 px-3 py-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-300"
                    >
                      <PenTool className="h-3 w-3" />
                      {nativeLang === 'fa' ? 'تمرین نوشتن' : nativeLang === 'zh' ? '笔顺练习' : 'Stroke Order'}
                    </button>
                  )}
                  <p className="text-[11px] text-slate-400 pt-2">{t.tapToFlip}</p>
                </div>

                {/* Back */}
                <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/40 p-5 text-center space-y-2">
                  <div className="text-2xl font-extrabold text-sky-900 dark:text-sky-100">
                    {current.options?.[0]}
                  </div>
                  {current.exampleTarget && (
                    <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 p-2.5 text-xs space-y-0.5 w-full">
                      <div className="font-bold text-slate-800 dark:text-slate-100 font-hanzi">
                        {current.exampleTarget}
                      </div>
                      {current.exampleTranslit && (
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          {current.exampleTranslit}
                        </div>
                      )}
                      {current.exampleNative && (
                        <div className="text-slate-500 dark:text-slate-400">
                          {current.exampleNative}
                        </div>
                      )}
                    </div>
                  )}
                  {current.mnemonic && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                      💡 {current.mnemonic}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {current.strokeChar && (
                <button
                  type="button"
                  onClick={() => openPracticeSection('hanzi')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-400 transition"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  {t.strokePracticeBtn} ({current.strokeChar})
                </button>
              )}
            </div>

            {isFlipped && !feedback && (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => recordOutcome(true, current.mnemonic)}
                  className="rounded-2xl bg-amber-100 dark:bg-amber-950/60 py-2.5 text-xs font-extrabold text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition"
                >
                  {t.hardBtn}
                </button>
                <button
                  type="button"
                  onClick={() => recordOutcome(true, current.mnemonic)}
                  className="rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 py-2.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 transition"
                >
                  {t.goodBtn}
                </button>
                <button
                  type="button"
                  onClick={() => recordOutcome(true, current.mnemonic)}
                  className="rounded-2xl bg-sky-100 dark:bg-sky-950/60 py-2.5 text-xs font-extrabold text-sky-700 dark:text-sky-300 hover:bg-sky-200 transition"
                >
                  {t.easyBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. Multiple Choice & Listening Quiz */}
        {(current.type === 'multiple-choice' || current.type === 'listening') && (
          <div className="space-y-4">
            {current.type === 'multiple-choice' && current.targetText && (
              <div dir={targetDir} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 text-center">
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-hanzi">
                  {current.targetText}
                </div>
                {(current.transliteration || vocabByTarget.get(current.targetText.trim())?.transliteration) && (
                  <div className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {current.transliteration || vocabByTarget.get(current.targetText.trim())?.transliteration}
                  </div>
                )}
                {targetLang === 'zh' && /[\u4e00-\u9fff]/.test(current.targetText) && (
                  <button
                    type="button"
                    onClick={() => openStrokePractice(current.targetText, current.transliteration)}
                    className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                  >
                    <PenTool className="h-3 w-3" />
                    {nativeLang === 'fa' ? 'تمرین نوشتن' : nativeLang === 'zh' ? '笔顺练习' : 'Stroke Order'}
                  </button>
                )}
              </div>
            )}

            {(() => {
              const opts = current.options ?? [];
              const optionStickers = current.type === 'multiple-choice' && opts.length === 4
                ? pickDistinctStickersForOptions(opts)
                : [];
              const matchedCount = optionStickers.filter(Boolean).length;
              // Strict v8.0 rule: only show 2x2 illustrated sticker grid when >= 3 options have TRUE matches!
              const useStickerGrid = current.type === 'multiple-choice' && opts.length === 4 && matchedCount >= 3;
              return (
                <div className={useStickerGrid ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col gap-2.5'}>
                  {opts.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isRight = idx === current.correctIndex;
                    const stickerKey = useStickerGrid ? optionStickers[idx] : null;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400';
                    let anim = '';
                    if (feedback) {
                      if (isRight) {
                        cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300';
                        anim = 'animate-duo-bounce-correct';
                      } else if (isSelected) {
                        cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300';
                        anim = 'animate-duo-shake-wrong';
                      }
                    } else if (isSelected) {
                      cls = 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          playTapSound();
                          setSelectedOption(idx);
                        }}
                        className={`duo-tile duo-press-bounce p-3 text-sm font-bold transition flex ${
                          useStickerGrid
                            ? 'flex-col items-center justify-center gap-2 text-center min-h-[108px]'
                            : 'items-center justify-between gap-3 text-start px-4 py-3.5'
                        } ${cls} ${anim}`}
                      >
                        {stickerKey && <VocabSticker sticker={stickerKey} size={42} />}
                        <span className="flex flex-col items-start">
                          <span dir={targetDir} style={{ unicodeBidi: 'isolate' }} className={targetLang === 'zh' && /[\u4e00-\u9fff]/.test(opt) ? 'font-hanzi text-base' : ''}>{renderBidi(opt)}</span>
                          {getOptionPinyin(opt) && (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                              {getOptionPinyin(opt)}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {!feedback && (
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => {
                  const ok = selectedOption === current.correctIndex;
                  recordOutcome(
                    ok,
                    current.explanation,
                    current.correctIndex !== undefined ? current.options?.[current.correctIndex] : undefined
                  );
                }}
                className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow disabled:opacity-40 hover:bg-emerald-500 transition"
              >
                {t.check}
              </button>
            )}
          </div>
        )}

        {/* 3. HelloChinese-style Tone & Pinyin Trainer */}
        {current.type === 'tone-trainer' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.pickToneHint}</p>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 text-center">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-hanzi">
                {current.targetText}
              </div>
              <div className="text-sm font-bold text-slate-500 mt-1">
                {current.syllable} (?)
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {([1, 2, 3, 4] as const).map((toneNum) => {
                const isSelected = selectedTone === toneNum;
                const isRight = current.correctTone === toneNum;
                let cls =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400';
                if (feedback) {
                  if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50';
                  else if (isSelected) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50';
                } else if (isSelected) {
                  cls = 'border-sky-500 bg-sky-50 dark:bg-sky-950/50';
                }

                return (
                  <button
                    key={toneNum}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      playTapSound();
                      setSelectedTone(toneNum);
                      const ok = toneNum === current.correctTone;
                      recordOutcome(
                        ok,
                        current.explanation,
                        current.correctTone ? t.toneLabel(current.correctTone) : undefined
                      );
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition ${cls}`}
                  >
                    <ToneContourSVG tone={toneNum} className="h-10 w-16" />
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                      {t.toneLabel(toneNum)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}


        {/* 3b. Gender / Article Trainer (German der/die/das, French le/la/les) */}
        {current.type === 'article-trainer' && current.articleOptions && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.pickArticleHint}</p>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5 text-center">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {current.targetText}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {current.articleOptions.map((art) => {
                const isRight = art === current.correctArticle;
                const badgeColor =
                  art === 'der' || art === 'le' || art === 'un'
                    ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                    : art === 'die' || art === 'la' || art === 'une'
                      ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
                const stateCls = feedback
                  ? isRight
                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-900/60 scale-[1.03]'
                    : 'opacity-45 border-slate-200 dark:border-slate-700'
                  : `${badgeColor} hover:scale-[1.03]`;

                return (
                  <button
                    key={art}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      playTapSound();
                      const ok = art === current.correctArticle;
                      recordOutcome(ok, current.explanation, current.correctArticle);
                    }}
                    className={`rounded-2xl border-2 py-4 text-lg font-extrabold shadow-xs transition ${stateCls}`}
                  >
                    {art}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. Tap-the-Pair Matching Game */}
        {current.type === 'pair-match' && current.pairs && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.matchPairsHint}</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {t.matchedCount}: {matchedPairIds.length}/{current.pairs.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Target Column */}
              <div className="space-y-2">
                {current.pairs.map((p) => {
                  const matched = matchedPairIds.includes(p.id);
                  const selected = selectedTargetPairId === p.id;
                  const wrong = wrongFlashPair?.startsWith(`${p.id}|`);
                  return (
                    <button
                      key={`t-${p.id}`}
                      type="button"
                      disabled={matched}
                      onClick={() => {
                        playTapSound();
                        setSelectedTargetPairId(p.id);
                        if (p.audioText) playAudio(p.audioText, 'normal');
                      }}
                      className={`w-full rounded-2xl border-2 px-3 py-3 text-center transition ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50/50 text-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/30 opacity-50'
                          : wrong
                            ? 'animate-card-shake border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                            : selected
                              ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 scale-[1.02]'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      <div dir={targetDir} className="text-base font-extrabold text-slate-900 dark:text-white font-hanzi">
                        {p.target}
                      </div>
                      {p.translit && (
                        <div className="text-[11px] font-semibold text-slate-400">
                          {p.translit}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Native Column */}
              <div className="space-y-2">
                {shuffledNativePairs.map((p) => {
                  const matched = matchedPairIds.includes(p.id);
                  const selected = selectedNativePairId === p.id;
                  const wrong = wrongFlashPair?.endsWith(`|${p.id}`);
                  return (
                    <button
                      key={`n-${p.id}`}
                      type="button"
                      disabled={matched}
                      onClick={() => {
                        playTapSound();
                        setSelectedNativePairId(p.id);
                      }}
                      className={`w-full rounded-2xl border-2 px-3 py-4 text-sm font-bold text-center transition ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50/50 text-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/30 opacity-50'
                          : wrong
                            ? 'animate-card-shake border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                            : selected
                              ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 scale-[1.02]'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {p.native}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 5. Word Bank Sentence Builder */}
        {current.type === 'word-bank' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.buildSentenceHint}</span>
              {chosenTokens.length > 0 && !feedback && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setChosenTokens([]);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-rose-500"
                >
                  <RotateCcw className="h-3 w-3" /> {t.clearTiles}
                </button>
              )}
            </div>

            {current.hint && (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-800 dark:text-amber-300">
                <HelpCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{current.hint}</span>
              </div>
            )}

            {/* Answer Tray */}
            <div dir={targetDir} className="min-h-[64px] flex flex-wrap items-center justify-start gap-2 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3">
              {chosenTokens.map((item, idx) => (
                <button
                  key={`${item.bankIdx}-${idx}`}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => {
                    playTapSound();
                    setChosenTokens((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="rounded-xl border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-500 transition font-hanzi"
                >
                  {item.token}
                </button>
              ))}
            </div>

            {/* Word Bank Pool */}
            <div dir={targetDir} className="flex flex-wrap justify-start gap-2">
              {shuffledBank.map((token, bankIdx) => {
                const used = chosenTokens.some((c) => c.bankIdx === bankIdx);
                return (
                  <button
                    key={`${token}-${bankIdx}`}
                    type="button"
                    disabled={used || Boolean(feedback)}
                    onClick={() => {
                      playTapSound();
                      setChosenTokens((prev) => [...prev, { token, bankIdx }]);
                    }}
                    className={`rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition font-hanzi ${
                      used
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-transparent cursor-default'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-400 shadow-xs'
                    }`}
                  >
                    {token}
                  </button>
                );
              })}
            </div>

            {!feedback && (
              <button
                type="button"
                disabled={chosenTokens.length === 0}
                onClick={() => {
                  const built = chosenTokens.map((c) => c.token).join('');
                  const expected = (current.answerTokens ?? []).join('');
                  const ok = built === expected;
                  recordOutcome(ok, current.explanation, (current.answerTokens ?? []).join(' '));
                }}
                className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow disabled:opacity-40 hover:bg-emerald-500 transition"
              >
                {t.check}
              </button>
            )}
          </div>
        )}

        {/* 6. Speaking / Pronunciation Practice */}
        {current.type === 'speaking' && (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-hanzi">
                {current.targetText}
              </div>
              {current.transliteration && (
                <div className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {current.transliteration}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={handleStartSpeak}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition ${
                  isListening
                    ? 'bg-rose-500 animate-mic-ripple'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
              </button>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {isListening ? t.listeningNow : t.tapToSpeak}
              </span>
              {interimText && (
                <p className="text-sm font-bold text-sky-600 dark:text-sky-400">
                  “{interimText}”
                </p>
              )}
              {speechError && (
                <p className="text-xs text-rose-500">{speechError}</p>
              )}
            </div>

            {/* Typing Fallback */}
            {!feedback && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <input
                  type="text"
                  value={typedFallback}
                  onChange={(e) => setTypedFallback(e.target.value)}
                  placeholder={t.typeAnswerFallback}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!typedFallback.trim()}
                    onClick={() => {
                      const res = evaluateSpeech({
                        spokenText: typedFallback,
                        expectedText: current.expectedSpeech ?? current.targetText ?? '',
                        lang: targetPack.ttsLang,
                        expectedPinyin: current.transliteration,
                      });
                      recordOutcome(res.matched, current.explanation, current.targetText);
                    }}
                    className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white disabled:opacity-40"
                  >
                    {t.check}
                  </button>
                  <button
                    type="button"
                    onClick={() => recordOutcome(true, current.explanation)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-500"
                  >
                    {t.skipSpeaking}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Instant Feedback Sheet */}
      {feedback && (
        <div
          className={`animate-sheet-slide-up rounded-3xl border-2 p-5 space-y-3 shadow-lg ${
            feedback.correct
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 dark:border-emerald-700'
              : 'border-rose-400 bg-rose-50 dark:bg-rose-950/60 dark:border-rose-700'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.correct ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <div className="space-y-1 text-sm">
              <div
                className={`font-extrabold ${
                  feedback.correct
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-rose-800 dark:text-rose-200'
                }`}
              >
                {feedback.correct ? t.correctTitle : t.wrongTitle}
              </div>
              {!feedback.correct && feedback.correctAnswer && (
                <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  {t.correctAnswerLabel}: <bdi dir={targetDir} style={{ unicodeBidi: 'isolate' }}>{feedback.correctAnswer}</bdi>
                </div>
              )}
              {feedback.message && (
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {renderBidi(feedback.message)}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleContinue}
              className={`duo-btn flex-1 py-3.5 text-sm uppercase tracking-wider ${
                feedback.correct ? 'duo-btn-green' : 'duo-btn-red'
              }`}
            >
              {t.continueBtn}
            </button>
            {(isReviewRound || missedExercises.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  finishLessonNow();
                }}
                className="duo-btn duo-btn-ghost py-3.5 px-4 text-xs sm:text-sm font-extrabold shrink-0"
              >
                {gotItNextLabel}
              </button>
            )}
          </div>
        </div>
      )}

      <HanziWriteModal
        target={writeTarget}
        onClose={() => setWriteTarget(null)}
      />
    </div>
  );
};
