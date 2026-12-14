import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudRain,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLessonsByHSKLevel } from '../../data/curriculum';
import type { HSKLevel } from '../../types/curriculum';
import {
  RADICAL_PUZZLES,
  TONE_META,
  TONE_RUSH_ITEMS,
  type RadicalPuzzle,
  type ToneRushItem,
} from '../../data/arcadeData';
import { loadArcadeScores, saveArcadeScore } from '../../db/storage';
import { speakChinese } from '../../services/ttsService';
import type { ArcadeHighScores } from '../../types/app';
import { AudioButtons } from '../common/AudioButtons';

type ActiveGame = 'hub' | 'tone-rush' | 'hanzi-rain' | 'radical-match';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ============================================================================
// GAME 1: TONE RUSH
// ============================================================================
const ToneRushGame: React.FC<{
  highScore: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, onScoreUpdate, onBack }) => {
  const { settings, addXP, showToast } = useApp();
  const [zenMode, setZenMode] = useState(false);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [current, setCurrent] = useState<ToneRushItem>(
    () => TONE_RUSH_ITEMS[Math.floor(Math.random() * TONE_RUSH_ITEMS.length)]
  );
  const [feedback, setFeedback] = useState<{
    chosen: 1 | 2 | 3 | 4 | 5;
    correct: boolean;
  } | null>(null);

  const pickNext = useCallback(() => {
    const next = TONE_RUSH_ITEMS[Math.floor(Math.random() * TONE_RUSH_ITEMS.length)];
    setCurrent(next);
    setFeedback(null);
    void speakChinese(next.hanzi, {
      speed: settings.ttsSpeed,
      voiceURI: settings.ttsVoiceURI,
    });
  }, [settings.ttsSpeed, settings.ttsVoiceURI]);

  const finishGame = useCallback(
    (finalScore: number, totalCorrect: number) => {
      setPhase('done');
      const updated = saveArcadeScore('toneRush', finalScore);
      onScoreUpdate(updated);
      const earnedXp = Math.max(5, Math.min(60, Math.round(totalCorrect * 4 + finalScore / 20)));
      if (totalCorrect > 0) {
        addXP(earnedXp);
        showToast(`Tone Rush complete! +${earnedXp} XP`);
      }
    },
    [addXP, onScoreUpdate, showToast]
  );

  useEffect(() => {
    if (phase !== 'playing' || zenMode) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, zenMode]);

  useEffect(() => {
    if (phase === 'playing' && !zenMode && timeLeft === 0) {
      finishGame(score, correctCount);
    }
  }, [phase, zenMode, timeLeft, score, correctCount, finishGame]);

  const startGame = () => {
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setRoundsPlayed(0);
    setCorrectCount(0);
    setTimeLeft(45);
    setPhase('playing');
    pickNext();
  };

  const handleGuess = (tone: 1 | 2 | 3 | 4 | 5) => {
    if (phase !== 'playing' || feedback) return;
    const isCorrect = tone === current.tone;
    setFeedback({ chosen: tone, correct: isCorrect });
    setRoundsPlayed((r) => r + 1);

    if (isCorrect) {
      const nextCombo = combo + 1;
      const pts = 10 + Math.min(20, combo * 3);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + pts);
    } else {
      setCombo(0);
    }

    setTimeout(() => {
      setFeedback(null);
      pickNext();
    }, 850);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          ← All Arcade Games
        </button>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-amber-700 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" /> Best: {Math.max(highScore, score)}
          </span>
          {phase === 'playing' && !zenMode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 text-rose-600 dark:text-rose-300">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {phase === 'ready' && (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            <Zap className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Tone Rush</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Hear a Mandarin syllable, spot whether it is 1st, 2nd, 3rd, 4th, or Neutral tone, and chain streaks for bonus points!
            </p>
          </div>

          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setZenMode(false)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                !zenMode
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              45s Arcade Rush
            </button>
            <button
              type="button"
              onClick={() => setZenMode(true)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                zenMode
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Zen Practice (No Timer)
            </button>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Tone Rush</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Score
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">{score}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Combo
              </div>
              <div className="inline-flex items-center gap-1 text-base font-extrabold text-amber-600 dark:text-amber-400">
                <Flame className="h-4 w-4" /> x{combo}
              </div>
            </div>
            {zenMode && (
              <button
                type="button"
                onClick={() => finishGame(score, correctCount)}
                className="rounded-xl bg-slate-900 dark:bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                Finish & Claim XP
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-6 text-center space-y-3">
            <div className="text-xs font-semibold text-slate-400">Listen & identify the tone</div>
            <div className="text-4xl font-extrabold tracking-wide text-slate-900 dark:text-white">
              {feedback ? (
                <span>
                  <span className="font-hanzi mr-2">{current.hanzi}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{current.pinyin}</span>
                </span>
              ) : (
                <span>{current.syllableBase}</span>
              )}
            </div>
            {feedback && (
              <div
                className={`text-xs font-bold ${
                  feedback.correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                }`}
              >
                {feedback.correct ? 'Exact Tone!' : `Correct: ${TONE_META[current.tone].numberLabel} Tone (${current.pinyin})`} — “{current.english}”
              </div>
            )}
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() =>
                  void speakChinese(current.hanzi, {
                    speed: settings.ttsSpeed,
                    voiceURI: settings.ttsVoiceURI,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                <Volume2 className="h-4 w-4" />
                <span>Replay Audio</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {([1, 2, 3, 4, 5] as const).map((t) => {
              const meta = TONE_META[t];
              const isChosen = feedback?.chosen === t;
              const isRight = feedback && current.tone === t;
              return (
                <button
                  key={t}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleGuess(t)}
                  className={`rounded-2xl border p-3 text-left transition active:scale-95 ${
                    feedback
                      ? isRight
                        ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 ring-2 ring-emerald-400'
                        : isChosen
                          ? 'border-rose-500 bg-rose-100 dark:bg-rose-950'
                          : 'border-slate-200 dark:border-slate-800 opacity-50'
                      : meta.colorClass
                  }`}
                >
                  <div className="text-xs font-extrabold">{meta.numberLabel}</div>
                  <div className="text-[11px] font-bold">{meta.name}</div>
                  <div className="text-[10px] opacity-80">{meta.contour}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="py-6 text-center space-y-4">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Final Score: {score}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {correctCount} / {roundsPlayed} accurate · Best Combo x{bestCombo}
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME 2: HANZI RAIN
// ============================================================================
interface RainDrop {
  uid: string;
  hanzi: string;
  pinyin: string;
  english: string;
  xPct: number;
  yPct: number;
  speed: number;
}

const HanziRainGame: React.FC<{
  highScore: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, onScoreUpdate, onBack }) => {
  const { settings, addXP, showToast } = useApp();
  const [level, setLevel] = useState<HSKLevel>(1);
  const [matchBy, setMatchBy] = useState<'english' | 'pinyin'>('english');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [solvedCount, setSolvedCount] = useState(0);
  const [drops, setDrops] = useState<RainDrop[]>([]);

  const pool = useMemo(() => {
    const lessons = getLessonsByHSKLevel(level);
    const items = lessons.flatMap((l) => l.vocabulary);
    const unique = new Map<string, { hanzi: string; pinyin: string; english: string }>();
    for (const v of items) {
      if (!unique.has(v.hanzi)) {
        unique.set(v.hanzi, { hanzi: v.hanzi, pinyin: v.pinyin, english: v.english });
      }
    }
    return Array.from(unique.values());
  }, [level]);

  const dropsRef = useRef<RainDrop[]>([]);
  const scoreRef = useRef(0);
  const heartsRef = useRef(3);
  const solvedRef = useRef(0);

  const spawnDrop = useCallback((): RainDrop => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return {
      uid: `drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      hanzi: pick.hanzi,
      pinyin: pick.pinyin,
      english: pick.english,
      xPct: 14 + Math.random() * 72,
      yPct: 4,
      speed: 8.5 + Math.min(12, solvedRef.current * 0.45),
    };
  }, [pool]);

  const finishRain = useCallback(() => {
    setPhase('done');
    const updated = saveArcadeScore('hanziRain', scoreRef.current);
    onScoreUpdate(updated);
    const xp = Math.max(5, Math.min(60, Math.round(solvedRef.current * 3)));
    if (solvedRef.current > 0) {
      addXP(xp);
      showToast(`Hanzi Rain complete! +${xp} XP`);
    }
  }, [addXP, onScoreUpdate, showToast]);

  const startRain = () => {
    scoreRef.current = 0;
    heartsRef.current = 3;
    solvedRef.current = 0;
    setScore(0);
    setHearts(3);
    setSolvedCount(0);
    const initial = [spawnDrop()];
    dropsRef.current = initial;
    setDrops(initial);
    setPhase('playing');
  };

  // Animation loop while playing
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let lastTs = performance.now();
    let spawnAccumulator = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      spawnAccumulator += dt;

      let nextDrops = dropsRef.current.map((d) => ({
        ...d,
        yPct: d.yPct + d.speed * dt,
      }));

      let lostHearts = 0;
      nextDrops = nextDrops.filter((d) => {
        if (d.yPct >= 92) {
          lostHearts += 1;
          return false;
        }
        return true;
      });

      if (lostHearts > 0) {
        heartsRef.current = Math.max(0, heartsRef.current - lostHearts);
        setHearts(heartsRef.current);
        if (heartsRef.current <= 0) {
          dropsRef.current = [];
          setDrops([]);
          finishRain();
          return;
        }
      }

      if (nextDrops.length === 0 || (nextDrops.length < 3 && spawnAccumulator >= 2.6)) {
        nextDrops.push(spawnDrop());
        spawnAccumulator = 0;
      }

      dropsRef.current = nextDrops;
      setDrops(nextDrops);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, spawnDrop, finishRain]);

  // Lowest drop is active target drop
  const targetDrop = useMemo(() => {
    if (drops.length === 0) return null;
    return drops.reduce((lowest, d) => (d.yPct > lowest.yPct ? d : lowest), drops[0]);
  }, [drops]);

  // Generate 4 stable answer choices tied to current targetDrop uid
  const targetOptions = useMemo(() => {
    if (!targetDrop) return [];
    const distractors = shuffleArray(
      pool.filter((p) => p.hanzi !== targetDrop.hanzi)
    ).slice(0, 3);
    return shuffleArray([
      {
        hanzi: targetDrop.hanzi,
        pinyin: targetDrop.pinyin,
        english: targetDrop.english,
      },
      ...distractors,
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDrop?.uid]);

  const handleAnswerTap = (chosenHanzi: string) => {
    if (phase !== 'playing' || !targetDrop) return;
    if (chosenHanzi === targetDrop.hanzi) {
      void speakChinese(targetDrop.hanzi, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });
      const remaining = dropsRef.current.filter((d) => d.uid !== targetDrop.uid);
      if (remaining.length === 0) {
        remaining.push(spawnDrop());
      }
      dropsRef.current = remaining;
      setDrops(remaining);

      scoreRef.current += 10;
      solvedRef.current += 1;
      setScore(scoreRef.current);
      setSolvedCount(solvedRef.current);
    } else {
      heartsRef.current = Math.max(0, heartsRef.current - 1);
      setHearts(heartsRef.current);
      if (heartsRef.current <= 0) {
        dropsRef.current = [];
        setDrops([]);
        finishRain();
      }
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          ← All Arcade Games
        </button>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
          <Trophy className="h-3.5 w-3.5" /> Best: {Math.max(highScore, score)}
        </span>
      </div>

      {phase === 'ready' && (
        <div className="py-4 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
            <CloudRain className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Hanzi Rain</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Catch falling words before they hit the ground! Tap the match for the glowing green target drop.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Select Difficulty (HSK 1–9)
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {([1, 2, 3, 4, 5, 6, 7, 8, 9] as HSKLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-xl border px-3 py-1 text-xs font-bold transition ${
                    level === lvl
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  HSK {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setMatchBy('english')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                matchBy === 'english'
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Match English
            </button>
            <button
              type="button"
              onClick={() => setMatchBy('pinyin')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                matchBy === 'pinyin'
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Match Pinyin
            </button>
          </div>

          <button
            type="button"
            onClick={startRain}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-sky-700 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start HSK {level} Rain</span>
          </button>
        </div>
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-2">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Score: <span className="text-sky-600 dark:text-sky-400">{score}</span> · HSK {level}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-rose-500">
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-4 w-4 ${i < hearts ? 'fill-current' : 'opacity-25'}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300"
              >
                {phase === 'playing' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Rain Arena */}
          <div className="relative h-64 sm:h-72 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-sky-950 shadow-inner">
            {phase === 'paused' && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => setPhase('playing')}
                  className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white"
                >
                  Resume Game
                </button>
              </div>
            )}

            {drops.map((d) => {
              const isTarget = d.uid === targetDrop?.uid;
              return (
                <div
                  key={d.uid}
                  style={{
                    left: `${d.xPct}%`,
                    top: `${d.yPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute rounded-2xl px-3.5 py-2 text-lg font-extrabold font-hanzi shadow-lg transition-transform ${
                    isTarget
                      ? 'bg-emerald-500 text-white ring-4 ring-emerald-300/40 scale-105 z-10'
                      : 'bg-slate-800/95 text-slate-200 border border-slate-700'
                  }`}
                >
                  {d.hanzi}
                </div>
              );
            })}

            <div className="absolute inset-x-0 bottom-0 h-1 bg-rose-500/70" />
          </div>

          {/* 4 Answer Tiles */}
          {targetDrop && (
            <div className="space-y-1.5">
              <div className="text-center text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Match glowing drop: <span className="font-hanzi text-sm text-emerald-600 dark:text-emerald-400">{targetDrop.hanzi}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {targetOptions.map((opt) => (
                  <button
                    key={opt.hanzi}
                    type="button"
                    disabled={phase !== 'playing'}
                    onClick={() => handleAnswerTap(opt.hanzi)}
                    className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-400 active:scale-95 transition"
                  >
                    {matchBy === 'english' ? opt.english : opt.pinyin}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="py-6 text-center space-y-4">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Score: {score}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Caught {solvedCount} words in HSK {level}
            </p>
          </div>
          <button
            type="button"
            onClick={startRain}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-sky-700 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME 3: RADICAL MATCH
// ============================================================================
const RadicalMatchGame: React.FC<{
  highScore: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, onScoreUpdate, onBack }) => {
  const { settings, addXP, showToast } = useApp();
  const [boardPuzzles, setBoardPuzzles] = useState<RadicalPuzzle[]>([]);
  const [rightOptions, setRightOptions] = useState<RadicalPuzzle[]>([]);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [selectedLeft, setSelectedLeft] = useState<RadicalPuzzle | null>(null);
  const [selectedRight, setSelectedRight] = useState<RadicalPuzzle | null>(null);
  const [forgedBanner, setForgedBanner] = useState<RadicalPuzzle | null>(null);
  const [errorPair, setErrorPair] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  const loadNewBoard = useCallback(() => {
    // Ensure distinct left & right glyphs on each 4-pair board so every match is unambiguous
    const shuffled = shuffleArray(RADICAL_PUZZLES);
    const chosen: RadicalPuzzle[] = [];
    const usedLeft = new Set<string>();
    const usedRight = new Set<string>();
    for (const p of shuffled) {
      if (!usedLeft.has(p.left) && !usedRight.has(p.right)) {
        chosen.push(p);
        usedLeft.add(p.left);
        usedRight.add(p.right);
      }
      if (chosen.length === 4) break;
    }
    setBoardPuzzles(chosen);
    setRightOptions(shuffleArray(chosen));
    setSolvedIds(new Set());
    setSelectedLeft(null);
    setSelectedRight(null);
    setShowHint(false);
  }, []);

  useEffect(() => {
    loadNewBoard();
  }, [loadNewBoard]);

  const tryForge = (leftItem: RadicalPuzzle, rightItem: RadicalPuzzle) => {
    if (leftItem.id === rightItem.id) {
      const nextSolved = new Set(solvedIds).add(leftItem.id);
      const nextScore = score + 15 + combo * 5;
      setSolvedIds(nextSolved);
      setScore(nextScore);
      setCombo((c) => c + 1);
      setForgedBanner(leftItem);
      setSelectedLeft(null);
      setSelectedRight(null);

      const updated = saveArcadeScore('radicalMatch', nextScore);
      onScoreUpdate(updated);
      addXP(5);

      void speakChinese(leftItem.result, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });

      if (nextSolved.size === boardPuzzles.length) {
        showToast('Board forged! +10 bonus XP');
        addXP(10);
        setTimeout(() => {
          loadNewBoard();
        }, 1200);
      }
    } else {
      setErrorPair(true);
      setCombo(0);
      setTimeout(() => {
        setErrorPair(false);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 450);
    }
  };

  const handleLeftClick = (item: RadicalPuzzle) => {
    if (solvedIds.has(item.id) || errorPair) return;
    setSelectedLeft(item);
    if (selectedRight) {
      tryForge(item, selectedRight);
    }
  };

  const handleRightClick = (item: RadicalPuzzle) => {
    if (solvedIds.has(item.id) || errorPair) return;
    setSelectedRight(item);
    if (selectedLeft) {
      tryForge(selectedLeft, item);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          ← All Arcade Games
        </button>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-amber-700 dark:text-amber-300">
            Best: {Math.max(highScore, score)}
          </span>
          <span className="rounded-full bg-purple-50 dark:bg-purple-950/40 px-2.5 py-1 text-purple-700 dark:text-purple-300">
            Score: {score}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Radical Match Forge
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tap a left component + right component to forge a real Hanzi (e.g. 女 + 子 = 好).
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHint ? 'Hide Hints' : 'Hints'}</span>
          </button>
          <button
            type="button"
            onClick={loadNewBoard}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {/* Forged Result Banner */}
      {forgedBanner && (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <span className="font-hanzi">{forgedBanner.left}</span>
              <span>+</span>
              <span className="font-hanzi">{forgedBanner.right}</span>
              <span>=</span>
              <span className="text-2xl font-hanzi text-emerald-700 dark:text-emerald-300">
                {forgedBanner.result}
              </span>
              <span className="text-sm text-emerald-600 dark:text-emerald-400">
                ({forgedBanner.pinyin} · {forgedBanner.english})
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {forgedBanner.explanation}
            </p>
          </div>
          <AudioButtons text={forgedBanner.result} compact />
        </div>
      )}

      {/* Two-column Forge Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            Left / Radical
          </div>
          {boardPuzzles.map((p) => {
            const isSolved = solvedIds.has(p.id);
            const isSel = selectedLeft?.id === p.id;
            return (
              <button
                key={`L-${p.id}`}
                type="button"
                disabled={isSolved}
                onClick={() => handleLeftClick(p)}
                className={`w-full rounded-2xl border p-3 text-center transition ${
                  isSolved
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 opacity-45'
                    : isSel && errorPair
                      ? 'border-rose-500 bg-rose-100 dark:bg-rose-950'
                      : isSel
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/50 ring-2 ring-purple-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-purple-400'
                }`}
              >
                <div className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {p.left}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {p.leftMeaning}
                </div>
                {showHint && !isSolved && (
                  <div className="mt-1 text-[10px] font-bold text-purple-600 dark:text-purple-400">
                    → {p.english}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            Right / Component
          </div>
          {rightOptions.map((p) => {
            const isSolved = solvedIds.has(p.id);
            const isSel = selectedRight?.id === p.id;
            return (
              <button
                key={`R-${p.id}`}
                type="button"
                disabled={isSolved}
                onClick={() => handleRightClick(p)}
                className={`w-full rounded-2xl border p-3 text-center transition ${
                  isSolved
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 opacity-45'
                    : isSel && errorPair
                      ? 'border-rose-500 bg-rose-100 dark:bg-rose-950'
                      : isSel
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/50 ring-2 ring-purple-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-purple-400'
                }`}
              >
                <div className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {p.right}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {p.rightMeaning}
                </div>
                {showHint && !isSolved && (
                  <div className="mt-1 text-[10px] font-bold text-purple-600 dark:text-purple-400">
                    → {p.result} ({p.pinyin})
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ARCADE HUB
// ============================================================================
export const ArcadeTab: React.FC = () => {
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub');
  const [highScores, setHighScores] = useState<ArcadeHighScores>(() => loadArcadeScores());

  if (activeGame === 'tone-rush') {
    return (
      <ToneRushGame
        highScore={highScores.toneRush}
        onScoreUpdate={setHighScores}
        onBack={() => setActiveGame('hub')}
      />
    );
  }
  if (activeGame === 'hanzi-rain') {
    return (
      <HanziRainGame
        highScore={highScores.hanziRain}
        onScoreUpdate={setHighScores}
        onBack={() => setActiveGame('hub')}
      />
    );
  }
  if (activeGame === 'radical-match') {
    return (
      <RadicalMatchGame
        highScore={highScores.radicalMatch}
        onScoreUpdate={setHighScores}
        onBack={() => setActiveGame('hub')}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
            <Gamepad2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Language Arcade
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Train tones, fast character recognition, and radical alchemy offline to earn XP.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveGame('tone-rush')}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-emerald-400 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <Zap className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <Trophy className="h-3 w-3" /> {highScores.toneRush}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
              Tone Rush
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hear Mandarin audio and tap the exact tone (1–4 or Neutral) before time expires.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveGame('hanzi-rain')}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-sky-400 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
                <CloudRain className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <Trophy className="h-3 w-3" /> {highScores.hanziRain}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-sky-600 transition">
              Hanzi Rain
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Catch falling HSK 1–9 characters by matching their meaning or Pinyin before impact.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 dark:text-sky-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveGame('radical-match')}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-purple-400 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                <Puzzle className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <Trophy className="h-3 w-3" /> {highScores.radicalMatch}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-purple-600 transition">
              Radical Match
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Combine components like 女 + 子 = 好 to forge real Hanzi with instant audio & logic.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-purple-600 dark:text-purple-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>
      </div>
    </div>
  );
};
