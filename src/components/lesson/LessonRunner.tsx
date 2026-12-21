import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  Loader2,
  Mic,
  NotebookPen,
  PenTool,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { DrillItem, LessonData } from '../../types/curriculum';
import { useApp } from '../../context/AppContext';
import { AudioButtons, SpeakPracticeButton } from '../common/AudioButtons';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { Mascot, type MascotMood } from '../common/Mascot';
import { HanziStudio } from '../hanzi/HanziStudio';
import { DrillStage, type DrillAnswerResult } from './DrillStage';
import {
  markCharacterPracticed,
  saveLessonCompletion,
  unlockCharacters,
} from '../../db/storage';
import { pushLessonToSRS } from '../../services/srsService';
import { explainMandarinGrammar, isAIConfigured } from '../../services/aiService';
import { matchGrammarGuideForPattern } from '../../data/grammarGuides';
import {
  playComboSound,
  playCorrectSound,
  playLessonCompleteSound,
  playMicStartSound,
  playMistakeSound,
  playTapSound,
  playXpSparkleSound,
} from '../../services/soundService';
import { speakChinese, stopSpeaking } from '../../services/ttsService';
import {
  evaluateMandarinSpeech,
  isSpeechRecognitionSupported,
  startMandarinSpeechCheck,
  type SpeechEvaluationResult,
  type SpeechSessionHandle,
} from '../../services/speechService';

type Stage = 1 | 2 | 3 | 4 | 5 | 6;

const STAGE_LABELS: Record<Stage, string> = {
  1: 'Intro & Grammar',
  2: 'Vocabulary',
  3: 'Hanzi Studio',
  4: 'Interactive Drills',
  5: 'Speak with Bao',
  6: 'Summary & SRS',
};

const MAX_HEARTS = 5;

function getPreDrillBaoPrompt(drill?: DrillItem): { bubble: string; mood: MascotMood } {
  if (!drill) return { bubble: "Let's practice together! 加油!", mood: 'idle' };
  switch (drill.type) {
    case 'listening':
      return { bubble: 'Listen carefully! Need slower? Tap the 🐢 turtle!', mood: 'thinking' };
    case 'tone':
      return { bubble: 'Match Bao’s voice to the right tone contour!', mood: 'thinking' };
    case 'sentence-builder':
      return { bubble: 'Tap the Mandarin word tiles in natural order!', mood: 'idle' };
    case 'matching':
      return { bubble: 'Pair every Mandarin word with its English twin!', mood: 'idle' };
    case 'fill-blank':
      return { bubble: 'Which piece fits best into the sentence?', mood: 'thinking' };
  }
}

export const LessonRunner: React.FC<{
  lesson: LessonData;
  onExit: () => void;
}> = ({ lesson, onExit }) => {
  const {
    settings,
    updateSettings,
    aiConfig,
    addXP,
    refreshData,
    showToast,
    setActiveTab,
    openGrammarGuide,
  } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  const [stage, setStage] = useState<Stage>(1);
  const [charIdx, setCharIdx] = useState(0);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState<DrillAnswerResult | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedTerms, setMissedTerms] = useState<string[]>([]);

  // Gamification state: Hearts & Combos
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [outOfHeartsModal, setOutOfHeartsModal] = useState(false);
  const [comboCount, setComboCount] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);

  const [comboBonusXp, setComboBonusXp] = useState(0);
  const [floatingXpKey, setFloatingXpKey] = useState(0);

  // End-of-lesson "Repeat after Bao" Speaking Stage (Stage 5)
  const [speakingListening, setSpeakingListening] = useState(false);
  const [speakingInterim, setSpeakingInterim] = useState('');
  const [speakingTranscript, setSpeakingTranscript] = useState<string | null>(null);
  const [speakingMatched, setSpeakingMatched] = useState<boolean | null>(null);
  const [speakingEval, setSpeakingEval] = useState<SpeechEvaluationResult | null>(null);
  const [speakingError, setSpeakingError] = useState<string | null>(null);
  const [speakingFallbackInput, setSpeakingFallbackInput] = useState('');
  const [showSpeakingFallback, setShowSpeakingFallback] = useState(false);
  const [speakingBonusXp, setSpeakingBonusXp] = useState(0);
  const speechSessionRef = useRef<SpeechSessionHandle | null>(null);

  useEffect(() => {
    return () => {
      speechSessionRef.current?.stop();
    };
  }, []);

  // Summary state (Stage 6)
  const [srsQueuedCount, setSrsQueuedCount] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);
  const [savingSummary, setSavingSummary] = useState(false);

  // Inline AI Explainer modal state
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTargetSentence, setAiTargetSentence] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const speakingTarget = useMemo(() => {
    const withEx = lesson.vocabulary.find((v) => v.exampleSentence?.hanzi);
    if (withEx?.exampleSentence) {
      return {
        hanzi: withEx.exampleSentence.hanzi,
        pinyin: withEx.exampleSentence.pinyin,
        english: withEx.exampleSentence.english,
      };
    }
    const first = lesson.vocabulary[0];
    return {
      hanzi: first?.hanzi ?? '你好',
      pinyin: first?.pinyin ?? 'nǐ hǎo',
      english: first?.english ?? 'Hello',
    };
  }, [lesson]);

  useEffect(() => {
    return () => {
      speechSessionRef.current?.stop();
    };
  }, []);

  // Auto-speak Bao's phrase when entering Stage 5 Speaking Test
  useEffect(() => {
    if (stage === 5) {
      setSpeakingListening(false);
      setSpeakingInterim('');
      setSpeakingTranscript(null);
      setSpeakingMatched(null);
      setSpeakingEval(null);
      setSpeakingError(null);
      setSpeakingFallbackInput('');
      setShowSpeakingFallback(false);
      speakChinese(speakingTarget.hanzi, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });
    }
  }, [stage, speakingTarget.hanzi, settings.ttsSpeed, settings.ttsVoiceURI]);

  const handleAskAI = async (sentence: string, context: string) => {
    setAiTargetSentence(sentence);
    setAiResponse(null);
    setAiError(null);
    setAiModalOpen(true);

    if (!isAIConfigured(aiConfig)) {
      return;
    }

    setAiLoading(true);
    try {
      const answer = await explainMandarinGrammar(aiConfig, sentence, context);
      setAiResponse(answer);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to reach AI provider.');
    } finally {
      setAiLoading(false);
    }
  };

  const progressPct = (() => {
    if (stage === 1) return 10;
    if (stage === 2) return 24;
    if (stage === 3) {
      const charFrac = (charIdx + 1) / Math.max(1, lesson.characters.length);
      return 28 + charFrac * 18;
    }
    if (stage === 4) {
      const drillFrac = (drillIdx + (drillFeedback ? 1 : 0)) / Math.max(1, lesson.drills.length);
      return 48 + drillFrac * 40;
    }
    if (stage === 5) return 92;
    return 100;
  })();

  const finishLesson = async (
    finalCorrect: number,
    finalMissed: string[],
    bonusSpeakXp: number
  ) => {
    setSavingSummary(true);
    setStage(6);

    const totalDrills = Math.max(1, lesson.drills.length);
    const accuracy = Math.round((finalCorrect / totalDrills) * 100);
    const bonusAccXp = accuracy >= 80 ? 10 : 0;
    const totalXp = lesson.xpReward + bonusAccXp + bonusSpeakXp + comboBonusXp;

    await saveLessonCompletion(lesson.id, accuracy, totalXp);
    await unlockCharacters(lesson.characters, lesson.id);
    const queued = await pushLessonToSRS(lesson, finalMissed);
    addXP(totalXp);
    await refreshData();

    setEarnedXP(totalXp);
    setSrsQueuedCount(queued);
    setSavingSummary(false);
    playLessonCompleteSound();
  };

  const currentChar = lesson.characters[charIdx];
  const currentDrill = lesson.drills[drillIdx];

  const handleDrillAnswered = (result: DrillAnswerResult) => {
    setDrillFeedback(result);

    if (result.isCorrect) {
      const nextCombo = comboCount + 1;
      setComboCount(nextCombo);
      setBestCombo((prev) => Math.max(prev, nextCombo));
      setCorrectCount((c) => c + 1);
      playCorrectSound(nextCombo);
      if (nextCombo >= 3) {
        setComboBonusXp((b) => b + 2);
        setFloatingXpKey((k) => k + 1);
      }
      if (nextCombo === 3 || nextCombo === 5 || (nextCombo > 5 && nextCombo % 3 === 0)) {
        playComboSound(nextCombo);
        playXpSparkleSound();
      }
    } else {
      setComboCount(0);
      playMistakeSound();
      if (result.missedText) {
        setMissedTerms((prev) => [...prev, result.missedText!]);
      }
      if (!settings.unlimitedHearts) {
        setHearts((prev) => {
          const next = Math.max(0, prev - 1);
          if (next === 0) {
            setOutOfHeartsModal(true);
          }
          return next;
        });
      }
    }
  };

  const handleNextDrill = () => {
    playTapSound();
    setDrillFeedback(null);
    if (drillIdx + 1 < lesson.drills.length) {
      setDrillIdx((i) => i + 1);
    } else {
      setStage(5);
    }
  };

  const handleRepeatAfterBaoMic = () => {
    if (speakingListening) {
      speechSessionRef.current?.stop();
      setSpeakingListening(false);
      return;
    }
    stopSpeaking();
    playMicStartSound();
    setSpeakingError(null);
    setSpeakingInterim('');
    setSpeakingTranscript(null);
    setSpeakingMatched(null);
    setSpeakingEval(null);
    setSpeakingListening(true);

    speechSessionRef.current = startMandarinSpeechCheck({
      onInterim: (partial) => {
        setSpeakingInterim(partial);
      },
      onResult: (transcript) => {
        setSpeakingInterim('');
        const evaluation = evaluateMandarinSpeech(
          transcript,
          speakingTarget.hanzi,
          speakingTarget.pinyin
        );
        setSpeakingTranscript(transcript);
        setSpeakingEval(evaluation);
        setSpeakingMatched(evaluation.matched);
        if (evaluation.matched) {
          setSpeakingBonusXp(5);
          playCorrectSound(3);
          playXpSparkleSound();
        } else {
          playMistakeSound();
        }
      },
      onError: (msg) => {
        setSpeakingInterim('');
        setSpeakingError(msg);
        setShowSpeakingFallback(true);
      },
      onEnd: () => {
        setSpeakingListening(false);
        speechSessionRef.current = null;
      },
    });
  };

  const handleSpeakingFallbackCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = speakingFallbackInput.trim();
    if (!cleaned) return;
    const evaluation = evaluateMandarinSpeech(
      cleaned,
      speakingTarget.hanzi,
      speakingTarget.pinyin
    );
    setSpeakingTranscript(cleaned);
    setSpeakingEval(evaluation);
    setSpeakingMatched(evaluation.matched);
    setSpeakingError(null);
    if (evaluation.matched) {
      setSpeakingBonusXp(5);
      playCorrectSound(3);
      playXpSparkleSound();
    } else {
      playMistakeSound();
    }
  };

  const preDrillPrompt = getPreDrillBaoPrompt(currentDrill);
  const drillMascotMood: MascotMood = drillFeedback
    ? drillFeedback.isCorrect
      ? comboCount >= 3
        ? 'celebrating'
        : 'happy'
      : 'encouraging'
    : preDrillPrompt.mood;

  const drillMascotBubble = drillFeedback
    ? drillFeedback.isCorrect
      ? comboCount >= 5
        ? `UNSTOPPABLE! ${comboCount} in a row! 🚀`
        : comboCount >= 3
          ? `COMBO x${comboCount}! You're on fire! 🔥`
          : 'Woohoo! Nailed it! 太棒了!'
      : "No worries! Review Bao's tip below — you've got the next one!"
    : preDrillPrompt.bubble;

  const speechSupported = isSpeechRecognitionSupported();

  return (
    <div className={`space-y-4 ${stage === 4 && drillFeedback ? 'pb-48' : ''}`}>
      {/* Top Duolingo-Style Gamified Progress Bar + Hearts + SFX Mute */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onExit();
            }}
            className="inline-flex items-center gap-1 rounded-2xl border-2 border-b-[3px] border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-extrabold text-slate-600 dark:text-slate-300 hover:bg-slate-100 active:translate-y-[1px] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit</span>
          </button>

          <div className="flex-1 h-3.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 transition-all duration-300"
              style={{ width: `${Math.max(10, progressPct)}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Sound Mute Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = settings.soundEffectsEnabled === false;
                updateSettings({ soundEffectsEnabled: next });
                if (next) playTapSound();
              }}
              aria-label={settings.soundEffectsEnabled === false ? 'Unmute sounds' : 'Mute sounds'}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {settings.soundEffectsEnabled === false ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
              )}
            </button>

            {/* Hearts Display / Free Unlimited Toggle */}
            <button
              type="button"
              onClick={() => {
                playTapSound();
                const next = !settings.unlimitedHearts;
                updateSettings({ unlimitedHearts: next });
                if (next) setOutOfHeartsModal(false);
                showToast(next ? 'Unlimited Hearts enabled! 💖' : '5 Hearts mode active! ❤️');
              }}
              title="Tap to toggle 5 Hearts / Unlimited Hearts"
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 text-xs font-extrabold text-rose-600 dark:text-rose-300"
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
              {settings.unlimitedHearts ? (
                <InfinityIcon className="h-3.5 w-3.5" />
              ) : (
                <span>{hearts}</span>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 dark:text-slate-400 px-0.5">
          <span className="text-emerald-600 dark:text-emerald-400">
            Stage {stage}/6 • {STAGE_LABELS[stage]}
          </span>
          <span className="truncate max-w-[180px] sm:max-w-none">{lesson.title}</span>
          <span className="text-amber-600 dark:text-amber-400">+{lesson.xpReward} XP</span>
        </div>
      </div>

      {/* STAGE 1: INTRO & GRAMMAR CARD */}
      {stage === 1 && (
        <div className="space-y-4">
          <Mascot
            mood="happy"
            size="sm"
            speechBubble={`Ready for "${lesson.title}"? Let's peek at the key Mandarin grammar first!`}
            speechSubtext="Bao • Tip"
          />

          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <BookOpen className="h-4 w-4" />
              <span>Grammar & Concept Intro</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {lesson.introCard.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lesson.introCard.summary}
            </p>

            <div className="space-y-3">
              {lesson.introCard.grammarPoints.map((gp, i) => {
                const matchedGuide = matchGrammarGuideForPattern(
                  `${gp.pattern} ${gp.explanation} ${lesson.title}`
                );
                return (
                <div
                  key={i}
                  className="rounded-2xl border-2 border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white font-hanzi">
                      {gp.pattern}
                    </span>
                    <div className="flex items-center gap-2">
                      {showPinyin && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {gp.pinyin}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          playTapSound();
                          openGrammarGuide(matchedGuide?.id);
                        }}
                        title={
                          matchedGuide
                            ? `Open visual guide: ${matchedGuide.title}`
                            : "Browse Teacher's Grammar Notebook"
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300 hover:border-indigo-400 transition"
                      >
                        <NotebookPen className="h-3 w-3" />
                        <span>Grammar Note</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {gp.explanation}
                  </p>
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                        {gp.example.hanzi}
                      </div>
                      {showPinyin && (
                        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {gp.example.pinyin}
                        </div>
                      )}
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {gp.example.english}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <AudioButtons text={gp.example.hanzi} compact />
                      <button
                        type="button"
                        onClick={() => void handleAskAI(gp.example.hanzi, gp.explanation)}
                        className="inline-flex items-center gap-1 rounded-xl border-2 border-b-[3px] border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:translate-y-[1px] transition"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Ask AI</span>
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            {lesson.introCard.culturalNote && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200/80 dark:border-amber-800/50 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold">Cultural Tip: </span>
                  {lesson.introCard.culturalNote}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              playTapSound();
              setStage(2);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-4 text-sm font-extrabold text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
          >
            <span>Continue to Vocabulary ({lesson.vocabulary.length} words)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* STAGE 2: VOCABULARY CARDS */}
      {stage === 2 && (
        <div className="space-y-4">
          <Mascot
            mood="speaking"
            size="sm"
            speechBubble="Tap Normal (1.0x) or 🐢 Turtle (0.65x) to master every tone!"
            speechSubtext={`${lesson.vocabulary.length} Core Words`}
          />

          <div className="space-y-3">
            {lesson.vocabulary.map((word) => (
              <div
                key={word.id}
                className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                        {word.hanzi}
                      </span>
                      {showPinyin && (
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {word.pinyin}
                        </span>
                      )}
                      {word.partOfSpeech && (
                        <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                          {word.partOfSpeech}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                      {word.english}
                    </div>
                  </div>
                  <AudioButtons text={word.hanzi} compact />
                </div>

                {(word.literalBreakdown || word.radicalHint) && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {word.literalBreakdown && (
                      <div>
                        <span className="font-bold">Breakdown:</span> {word.literalBreakdown}
                      </div>
                    )}
                    {word.radicalHint && (
                      <div>
                        <span className="font-bold">Radical clue:</span> {word.radicalHint}
                      </div>
                    )}
                  </div>
                )}

                {word.exampleSentence && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs">
                    <div>
                      <span className="font-hanzi font-bold text-slate-800 dark:text-slate-100">
                        {word.exampleSentence.hanzi}
                      </span>
                      {showPinyin && (
                        <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                          {word.exampleSentence.pinyin}
                        </span>
                      )}
                      <div className="text-slate-500 dark:text-slate-400">
                        {word.exampleSentence.english}
                      </div>
                    </div>
                    <AudioButtons text={word.exampleSentence.hanzi} compact />
                  </div>
                )}

                <div className="pt-1">
                  <SpeakPracticeButton expectedHanzi={word.hanzi} expectedPinyin={word.pinyin} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setStage(1);
              }}
              className="rounded-2xl border-2 border-b-[4px] border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm font-extrabold text-slate-700 dark:text-slate-200 active:translate-y-[1px] transition"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setCharIdx(0);
                setStage(3);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
            >
              <PenTool className="h-4 w-4" />
              <span>Open Hanzi Writing Studio ({lesson.characters.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: HANZI WRITING STUDIO */}
      {stage === 3 && currentChar && (
        <div className="space-y-4">
          <Mascot
            mood="idle"
            size="sm"
            speechBubble={`Follow the stroke order for 「${currentChar.char}」 (${currentChar.pinyin})!`}
            speechSubtext={currentChar.meaning}
          />

          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Character {charIdx + 1} of {lesson.characters.length}
              </span>
              <div className="flex gap-1.5">
                {lesson.characters.map((ch, idx) => (
                  <button
                    key={ch.char}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setCharIdx(idx);
                    }}
                    className={`h-8 w-8 rounded-xl border-b-2 text-sm font-extrabold font-hanzi transition ${
                      idx === charIdx
                        ? 'border-emerald-700 bg-emerald-500 text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ch.char}
                  </button>
                ))}
              </div>
            </div>

            <HanziStudio
              key={currentChar.char}
              character={currentChar.char}
              pinyin={currentChar.pinyin}
              meaning={currentChar.meaning}
              radical={currentChar.radical}
              radicalMeaning={currentChar.radicalMeaning}
              mnemonic={currentChar.mnemonic}
              initialMode="demo"
              onQuizComplete={() => {
                playCorrectSound(2);
                void markCharacterPracticed(currentChar.char, true);
                showToast(`Bao loves your strokes on ${currentChar.char}!`);
              }}
            />
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                if (charIdx > 0) setCharIdx(charIdx - 1);
                else setStage(2);
              }}
              className="rounded-2xl border-2 border-b-[4px] border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm font-extrabold text-slate-700 dark:text-slate-200 active:translate-y-[1px] transition"
            >
              Back
            </button>
            {charIdx + 1 < lesson.characters.length ? (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setCharIdx(charIdx + 1);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
              >
                <span>Next Character ({lesson.characters[charIdx + 1].char})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setDrillIdx(0);
                  setDrillFeedback(null);
                  setCorrectCount(0);
                  setMissedTerms([]);
                  setHearts(MAX_HEARTS);
                  setComboCount(0);
                  setBestCombo(0);
                  setComboBonusXp(0);
                  setOutOfHeartsModal(false);
                  setStage(4);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
              >
                <span>Start Interactive Drills ({lesson.drills.length})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 4: GAMIFIED INTERACTIVE DRILLS */}
      {stage === 4 && currentDrill && (
        <div className="space-y-4">
          {/* Combo Streak Celebratory Banner */}
          {comboCount >= 2 && (
            <div
              key={`combo-${comboCount}`}
              className="animate-combo-pop flex items-center justify-between rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-4 py-2 text-white shadow-md"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold tracking-wide">
                <Flame className="h-4 w-4 fill-current animate-bounce" />
                <span>COMBO x{comboCount}</span>
                {comboCount >= 5 && <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px]">SUPER STREAK!</span>}
                {comboCount === 3 && <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px]">ON FIRE!</span>}
              </div>
              <div className="flex items-center gap-2">
                {comboCount >= 3 && (
                  <span
                    key={`xp-${floatingXpKey}`}
                    className="animate-xp-float rounded-full bg-white/30 px-2 py-0.5 text-[11px] font-extrabold"
                  >
                    +2 Bonus XP
                  </span>
                )}
                <span className="text-xs font-extrabold">{correctCount}/{lesson.drills.length}</span>
              </div>
            </div>
          )}

          {/* Bao Companion + Speech Bubble */}
          <Mascot
            mood={drillMascotMood}
            size="sm"
            speechBubble={drillMascotBubble}
            speechSubtext={`Drill ${drillIdx + 1} of ${lesson.drills.length}`}
          />

          <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <DrillStage
              drill={currentDrill}
              disabled={outOfHeartsModal}
              onAnswered={handleDrillAnswered}
            />
          </div>
        </div>
      )}

      {/* STAGE 5: END-OF-LESSON SPEAKING TEST ("Repeat after Bao") */}
      {stage === 5 && (
        <div className="space-y-4">
          <div className="rounded-3xl border-2 border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-md space-y-5">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Speaking Checkpoint
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Repeat After Bao!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Say this Mandarin phrase out loud for +5 Bonus XP, or skip anytime.
              </p>
            </div>

            <div className="flex justify-center">
              <Mascot
                mood={
                  speakingMatched
                    ? 'celebrating'
                    : speakingMatched === false
                      ? 'encouraging'
                      : speakingListening
                        ? 'thinking'
                        : 'speaking'
                }
                size="md"
                speechBubble={speakingTarget.hanzi}
                speechSubtext={
                  showPinyin
                    ? `${speakingTarget.pinyin} — "${speakingTarget.english}"`
                    : `"${speakingTarget.english}"`
                }
              />
            </div>

            {/* Listen Again Controls (1.0x + Turtle 0.65x) */}
            <div className="flex items-center justify-center">
              <AudioButtons text={speakingTarget.hanzi} />
            </div>

            {/* Big Microphone Button */}
            <div className="flex flex-col items-center gap-3 pt-1">
              <button
                type="button"
                disabled={!speechSupported}
                onClick={handleRepeatAfterBaoMic}
                aria-label={speakingListening ? 'Stop microphone' : 'Tap to speak Mandarin'}
                className={`relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-b-[6px] text-white shadow-lg transition-all active:translate-y-[2px] active:border-b-2 ${
                  !speechSupported
                    ? 'border-slate-400 bg-slate-300 dark:bg-slate-700 cursor-not-allowed opacity-60'
                    : speakingListening
                      ? 'border-rose-700 bg-rose-500 animate-pulse ring-4 ring-rose-300/60'
                      : speakingMatched
                        ? 'border-emerald-700 bg-emerald-500'
                        : 'border-sky-700 bg-sky-500 hover:bg-sky-400'
                }`}
              >
                {speakingListening && (
                  <span
                    aria-hidden="true"
                    className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full border-4 border-rose-400"
                  />
                )}
                <Mic className="relative z-10 h-10 w-10" />
              </button>

              <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                {!speechSupported
                  ? 'Speech recognition unavailable — use the Type / Self-Check fallback below'
                  : speakingListening
                    ? speakingInterim
                      ? `Hearing: 「${speakingInterim}」...`
                      : 'Bao is listening closely... (zh-CN)'
                    : speakingMatched
                      ? 'Awesome pronunciation! +5 Bonus XP unlocked!'
                      : 'Tap the Microphone and speak clearly'}
              </div>

              {speakingTranscript && (
                <div
                  className={`w-full rounded-2xl border-2 px-4 py-3 text-center text-xs font-bold ${
                    speakingMatched
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'animate-card-shake border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                  }`}
                >
                  <div>
                    Heard: <span className="font-hanzi text-sm">「{speakingTranscript}」</span>
                    {speakingEval && (
                      <span className="ml-2 rounded-full bg-white/70 dark:bg-slate-900/60 px-2 py-0.5 text-[10px]">
                        {Math.round(speakingEval.score * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5">
                    {speakingEval?.feedback ??
                      (speakingMatched
                        ? 'Great tones and clarity! 太棒了!'
                        : 'Close! Tap the Turtle 🐢 button to hear Bao again, or try once more.')}
                  </div>
                </div>
              )}

              {speakingError && (
                <div className="w-full rounded-xl bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-center text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {speakingError}
                </div>
              )}

              {/* Offline / Fallback Type Pinyin or Hanzi input */}
              <div className="w-full pt-1">
                {!showSpeakingFallback && speechSupported ? (
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setShowSpeakingFallback(true);
                    }}
                    className="mx-auto block text-[11px] font-bold text-slate-400 hover:text-emerald-600 underline underline-offset-2"
                  >
                    Mic not working? Type Pinyin or Hanzi instead
                  </button>
                ) : (
                  <form onSubmit={handleSpeakingFallbackCheck} className="flex gap-2">
                    <input
                      type="text"
                      value={speakingFallbackInput}
                      onChange={(e) => setSpeakingFallbackInput(e.target.value)}
                      placeholder="Type Hanzi or Pinyin (e.g. ni hao)"
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                    >
                      Check
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  speechSessionRef.current?.stop();
                  void finishLesson(correctCount, missedTerms, speakingBonusXp);
                }}
                className="flex-1 rounded-2xl border-2 border-b-[4px] border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-3.5 text-xs font-extrabold text-slate-600 dark:text-slate-300 hover:bg-slate-100 active:translate-y-[1px] transition"
              >
                Can&apos;t speak now (Skip)
              </button>

              {speakingMatched && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    void finishLesson(correctCount, missedTerms, speakingBonusXp);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
                >
                  <span>Finish Lesson &amp; Claim XP!</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 6: SUMMARY & SRS INTEGRATION */}
      {stage === 6 && (
        <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-6 shadow-md text-center space-y-5">
          <ConfettiBurst active={!savingSummary} />
          {savingSummary ? (
            <div className="py-8 flex flex-col items-center gap-2 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
              <span className="text-sm font-semibold">Saving progress & scheduling SRS cards...</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                <Mascot
                  mood="celebrating"
                  size="lg"
                  bubblePosition="top"
                  speechBubble="太棒了! You rocked this lesson!"
                />
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3 py-1 text-xs font-extrabold text-amber-700 dark:text-amber-300 mb-2">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Lesson Complete!</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {lesson.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Vocabulary &amp; Hanzi saved into your Review deck!
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl border-2 border-emerald-100 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/50 p-3">
                  <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {Math.round((correctCount / Math.max(1, lesson.drills.length)) * 100)}%
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Accuracy</div>
                </div>
                <div className="rounded-2xl border-2 border-amber-100 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/50 p-3">
                  <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                    +{earnedXP}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">XP Earned</div>
                </div>
                <div className="rounded-2xl border-2 border-rose-100 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/50 p-3">
                  <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
                    x{Math.max(1, bestCombo)}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Best Combo</div>
                </div>
                <div className="rounded-2xl border-2 border-sky-100 dark:border-sky-900/50 bg-sky-50 dark:bg-sky-950/50 p-3">
                  <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400">
                    {srsQueuedCount}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">SRS Cards</div>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 text-left">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                  <Award className="h-4 w-4 text-emerald-500" />
                  <span>Unlocked Characters ({lesson.characters.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lesson.characters.map((ch) => (
                    <span
                      key={ch.char}
                      className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-bold"
                    >
                      <span className="font-hanzi text-base">{ch.char}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{ch.pinyin}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onExit();
                    setActiveTab('review');
                  }}
                  className="flex-1 rounded-2xl border-2 border-b-[4px] border-emerald-500 py-3.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 active:translate-y-[1px] transition"
                >
                  Practice in Review Tab
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onExit();
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-b-[5px] border-emerald-700 bg-emerald-500 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-400 active:translate-y-[2px] transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Back to Skill Tree</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* DUOLINGO-STYLE BOTTOM FEEDBACK SHEET (Stage 4) */}
      {stage === 4 && drillFeedback && !outOfHeartsModal && (
        <div className="fixed bottom-16 sm:bottom-4 left-0 right-0 z-40 px-3 pointer-events-none">
          <div
            className={`animate-sheet-slide-up pointer-events-auto mx-auto max-w-2xl rounded-3xl border-2 border-b-[6px] p-4 shadow-2xl space-y-3 ${
              drillFeedback.isCorrect
                ? 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/95 text-emerald-950 dark:text-emerald-50'
                : 'border-rose-400 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/95 text-rose-950 dark:text-rose-50'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {drillFeedback.isCorrect ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-6 w-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="font-extrabold text-base">
                    {drillFeedback.isCorrect
                      ? comboCount >= 3
                        ? `Excellent! COMBO x${comboCount}!`
                        : 'Excellent!'
                      : `Correct solution: ${drillFeedback.correctSolution}`}
                  </div>
                  <p className="opacity-90 leading-snug text-xs">{drillFeedback.explanation}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleAskAI(drillFeedback.sentence, drillFeedback.explanation)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300/70 dark:border-slate-700 bg-white/85 dark:bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 hover:bg-white transition"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                <span>Ask AI</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNextDrill}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl border-b-[4px] py-3.5 text-sm font-extrabold text-white shadow-md active:translate-y-[1px] active:border-b-2 transition-all ${
                drillFeedback.isCorrect
                  ? 'border-emerald-700 bg-emerald-500 hover:bg-emerald-400'
                  : 'border-rose-700 bg-rose-500 hover:bg-rose-400'
              }`}
            >
              <span>
                {drillIdx + 1 < lesson.drills.length
                  ? 'Continue'
                  : 'Continue to Speaking Test!'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* FREE HEART REFILL MODAL (0 Hearts in 5-Hearts Mode — Zero Paywall!) */}
      {outOfHeartsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="animate-combo-pop w-full max-w-sm rounded-3xl border-2 border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 p-6 shadow-2xl text-center space-y-4">
            <div className="flex justify-center">
              <Mascot
                mood="encouraging"
                size="md"
                bubblePosition="top"
                speechBubble="Out of hearts! Don't worry — jellyling refills are always 100% free!"
              />
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  playCorrectSound(2);
                  setHearts(MAX_HEARTS);
                  setOutOfHeartsModal(false);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-b-[5px] border-rose-700 bg-rose-500 py-3.5 text-sm font-extrabold text-white hover:bg-rose-400 active:translate-y-[1px] transition"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Refill 5 Hearts Free ❤️</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playCorrectSound(3);
                  updateSettings({ unlimitedHearts: true });
                  setOutOfHeartsModal(false);
                  showToast('Unlimited Hearts enabled! 💖');
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-b-[4px] border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 py-3 text-xs font-extrabold text-emerald-700 dark:text-emerald-300"
              >
                <InfinityIcon className="h-4 w-4" />
                <span>Switch to Unlimited Hearts ∞</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INLINE "ASK AI" EXPLAINER MODAL */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-4 w-4" />
                <span>AI Grammar Explainer</span>
              </div>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 font-hanzi text-lg font-bold text-slate-900 dark:text-white">
              {aiTargetSentence}
            </div>

            {!isAIConfigured(aiConfig) ? (
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  AI explanations are optional and disabled until you add a free BYOK OpenAI-compatible API key (e.g. OpenRouter free models or Groq) in Profile &amp; Settings.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAiModalOpen(false);
                    onExit();
                    setActiveTab('profile');
                  }}
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Configure Free AI Provider in Settings
                </button>
              </div>
            ) : aiLoading ? (
              <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                <span>Asking {aiConfig.selectedModel}...</span>
              </div>
            ) : aiError ? (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-300">
                {aiError}
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {aiResponse}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
