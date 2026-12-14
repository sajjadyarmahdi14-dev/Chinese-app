import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Loader2,
  PenTool,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { LessonData } from '../../types/curriculum';
import { useApp } from '../../context/AppContext';
import { AudioButtons, SpeakPracticeButton } from '../common/AudioButtons';
import { HanziStudio } from '../hanzi/HanziStudio';
import { DrillStage } from './DrillStage';
import {
  markCharacterPracticed,
  saveLessonCompletion,
  unlockCharacters,
} from '../../db/storage';
import { pushLessonToSRS } from '../../services/srsService';
import { explainMandarinGrammar, isAIConfigured } from '../../services/aiService';

type Stage = 1 | 2 | 3 | 4 | 5;

const STAGE_LABELS: Record<Stage, string> = {
  1: 'Intro & Grammar',
  2: 'Vocabulary',
  3: 'Hanzi Studio',
  4: 'Interactive Drills',
  5: 'Summary & SRS',
};

export const LessonRunner: React.FC<{
  lesson: LessonData;
  onExit: () => void;
}> = ({ lesson, onExit }) => {
  const {
    settings,
    aiConfig,
    addXP,
    refreshData,
    showToast,
    setActiveTab,
  } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  const [stage, setStage] = useState<Stage>(1);
  const [charIdx, setCharIdx] = useState(0);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnsweredCurrent, setDrillAnsweredCurrent] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedTerms, setMissedTerms] = useState<string[]>([]);
  const [srsQueuedCount, setSrsQueuedCount] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);
  const [savingSummary, setSavingSummary] = useState(false);

  // Inline AI Explainer modal state
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTargetSentence, setAiTargetSentence] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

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

  const progressPct = ((stage - 1) / 4) * 100;

  const finishLesson = async (finalCorrect: number, finalMissed: string[]) => {
    setSavingSummary(true);
    setStage(5);

    const totalDrills = Math.max(1, lesson.drills.length);
    const accuracy = Math.round((finalCorrect / totalDrills) * 100);
    const bonusXp = accuracy >= 80 ? 10 : 0;
    const totalXp = lesson.xpReward + bonusXp;

    await saveLessonCompletion(lesson.id, accuracy, totalXp);
    await unlockCharacters(lesson.characters, lesson.id);
    const queued = await pushLessonToSRS(lesson, finalMissed);
    addXP(totalXp);
    await refreshData();

    setEarnedXP(totalXp);
    setSrsQueuedCount(queued);
    setSavingSummary(false);
  };

  const currentChar = lesson.characters[charIdx];
  const currentDrill = lesson.drills[drillIdx];

  const handleDrillAnswered = (correct: boolean, missedText?: string) => {
    setDrillAnsweredCurrent(true);
    if (correct) {
      setCorrectCount((c) => c + 1);
    } else if (missedText) {
      setMissedTerms((prev) => [...prev, missedText]);
    }
  };

  const handleNextDrill = () => {
    if (drillIdx + 1 < lesson.drills.length) {
      setDrillIdx((i) => i + 1);
      setDrillAnsweredCurrent(false);
    } else {
      void finishLesson(correctCount, missedTerms);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Progress Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit</span>
          </button>

          <div className="text-center">
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Stage {stage}/5 • {STAGE_LABELS[stage]}
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-none">
              {lesson.title}
            </div>
          </div>

          <span className="rounded-lg bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
            +{lesson.xpReward} XP
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
            style={{ width: `${Math.max(12, progressPct)}%` }}
          />
        </div>
      </div>

      {/* STAGE 1: INTRO & GRAMMAR CARD */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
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
              {lesson.introCard.grammarPoints.map((gp, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white font-hanzi">
                      {gp.pattern}
                    </span>
                    {showPinyin && (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {gp.pinyin}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {gp.explanation}
                  </p>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2">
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
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Ask AI</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {lesson.introCard.culturalNote && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Cultural Tip: </span>
                  {lesson.introCard.culturalNote}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setStage(2)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
          >
            <span>Continue to Vocabulary ({lesson.vocabulary.length} words)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* STAGE 2: VOCABULARY CARDS */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Core Vocabulary ({lesson.vocabulary.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Listen at normal & slow speeds, inspect character breakdowns, and practice speaking.
            </p>
          </div>

          <div className="space-y-3">
            {lesson.vocabulary.map((word) => (
              <div
                key={word.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-2xl font-bold font-hanzi text-slate-900 dark:text-white">
                        {word.hanzi}
                      </span>
                      {showPinyin && (
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {word.pinyin}
                        </span>
                      )}
                      {word.partOfSpeech && (
                        <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                          {word.partOfSpeech}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {word.english}
                    </div>
                  </div>
                  <AudioButtons text={word.hanzi} compact />
                </div>

                {(word.literalBreakdown || word.radicalHint) && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-2.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {word.literalBreakdown && (
                      <div>
                        <span className="font-semibold">Breakdown:</span> {word.literalBreakdown}
                      </div>
                    )}
                    {word.radicalHint && (
                      <div>
                        <span className="font-semibold">Radical clue:</span> {word.radicalHint}
                      </div>
                    )}
                  </div>
                )}

                {word.exampleSentence && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2 text-xs">
                    <div>
                      <span className="font-hanzi font-semibold text-slate-800 dark:text-slate-100">
                        {word.exampleSentence.hanzi}
                      </span>
                      {showPinyin && (
                        <span className="ml-2 text-emerald-600 dark:text-emerald-400">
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
                  <SpeakPracticeButton expectedHanzi={word.hanzi} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStage(1)}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                setCharIdx(0);
                setStage(3);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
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
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Character {charIdx + 1} of {lesson.characters.length}
              </span>
              <div className="flex gap-1.5">
                {lesson.characters.map((ch, idx) => (
                  <button
                    key={ch.char}
                    type="button"
                    onClick={() => setCharIdx(idx)}
                    className={`h-8 w-8 rounded-lg text-sm font-bold font-hanzi transition ${
                      idx === charIdx
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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
                void markCharacterPracticed(currentChar.char, true);
                showToast(`Nice strokes on ${currentChar.char}!`);
              }}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (charIdx > 0) setCharIdx(charIdx - 1);
                else setStage(2);
              }}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              Back
            </button>
            {charIdx + 1 < lesson.characters.length ? (
              <button
                type="button"
                onClick={() => setCharIdx(charIdx + 1)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
              >
                <span>Next Character ({lesson.characters[charIdx + 1].char})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDrillIdx(0);
                  setDrillAnsweredCurrent(false);
                  setCorrectCount(0);
                  setMissedTerms([]);
                  setStage(4);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
              >
                <span>Start Interactive Drills ({lesson.drills.length})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 4: MIXED INTERACTIVE DRILLS */}
      {stage === 4 && currentDrill && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>
                Drill {drillIdx + 1} of {lesson.drills.length}
              </span>
              <span>
                Correct so far: {correctCount}
              </span>
            </div>

            <DrillStage
              drill={currentDrill}
              onAnswered={handleDrillAnswered}
              onAskAI={(s, c) => void handleAskAI(s, c)}
            />
          </div>

          {drillAnsweredCurrent && (
            <button
              type="button"
              onClick={handleNextDrill}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
            >
              <span>
                {drillIdx + 1 < lesson.drills.length
                  ? 'Continue to Next Drill'
                  : 'Complete Lesson & Save to SRS'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* STAGE 5: SUMMARY & SRS INTEGRATION */}
      {stage === 5 && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-6 shadow-md text-center space-y-5">
          {savingSummary ? (
            <div className="py-8 flex flex-col items-center gap-2 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
              <span className="text-sm font-semibold">Saving progress & scheduling SRS cards...</span>
            </div>
          ) : (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg">
                <Trophy className="h-8 w-8" />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Lesson Complete! 太棒了!
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {lesson.title} finished — all vocabulary & Hanzi added to your Review queue.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 p-3">
                  <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {Math.round((correctCount / Math.max(1, lesson.drills.length)) * 100)}%
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">Accuracy</div>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 p-3">
                  <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                    +{earnedXP}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">XP Earned</div>
                </div>
                <div className="rounded-xl bg-sky-50 dark:bg-sky-950/50 p-3">
                  <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400">
                    {srsQueuedCount}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">SRS Cards</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 text-left">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                  <Award className="h-4 w-4 text-emerald-500" />
                  <span>Unlocked Characters ({lesson.characters.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lesson.characters.map((ch) => (
                    <span
                      key={ch.char}
                      className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-bold"
                    >
                      <span className="font-hanzi text-base">{ch.char}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{ch.pinyin}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onExit();
                    setActiveTab('review');
                  }}
                  className="flex-1 rounded-xl border border-emerald-500 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                >
                  Practice in Review Tab
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Back to Skill Tree</span>
                </button>
              </div>
            </>
          )}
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
                  AI explanations are optional and disabled until you add a free BYOK OpenAI-compatible API key (e.g. OpenRouter free models or Groq) in Profile & Settings.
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
