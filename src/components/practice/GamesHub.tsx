import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bomb,
  CheckCircle2,
  CloudRain,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Snowflake,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLessonsByHSKLevel } from '../../data/curriculum';
import {
  RADICAL_PUZZLES,
  TONE_META,
  TONE_RUSH_ITEMS,
  type RadicalPuzzle,
  type ToneRushItem,
} from '../../data/arcadeData';
import {
  generateRadicalHuntRound,
  type RadicalHuntRound,
} from '../../data/radicalEtymology';
import {
  loadArcadeScores,
  loadDailyArcadeScores,
  saveArcadeScore,
} from '../../db/storage';
import {
  playComboSound,
  playCorrectSound,
  playLessonCompleteSound,
  playMistakeSound,
  playTapSound,
} from '../../services/soundService';
import { speakChinese } from '../../services/ttsService';
import type { ArcadeHighScores } from '../../types/app';
import type { HSKLevel } from '../../types/curriculum';
import { AudioButtons } from '../common/AudioButtons';
import { Mascot, type MascotMood } from '../common/Mascot';
import { RadicalPictographSVG } from '../hanzi/RadicalLab';

type ActiveGame =
  | 'hub'
  | 'tone-rush'
  | 'hanzi-rain'
  | 'radical-match'
  | 'radical-hunt';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getComboMultiplier(combo: number): 1 | 2 | 3 | 5 {
  if (combo >= 8) return 5;
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  return 1;
}

const ComboMultiplierBadge: React.FC<{ combo: number }> = ({ combo }) => {
  const mult = getComboMultiplier(combo);
  if (combo < 2) return null;
  return (
    <span
      key={combo}
      className={`animate-combo-pop inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black text-white shadow-sm ${
        mult >= 5
          ? 'bg-gradient-to-r from-rose-500 to-amber-500'
          : mult >= 3
            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
            : 'bg-emerald-600'
      }`}
    >
      <Flame className="h-3.5 w-3.5 fill-current" />
      <span>
        {combo} Streak{mult > 1 ? ` · x${mult}` : ''}
      </span>
    </span>
  );
};

// ============================================================================
// GAME 1: TONE RUSH (With SFX, Bao & Combo Multipliers)
// ============================================================================
const ToneRushGame: React.FC<{
  highScore: number;
  dailyBest: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, dailyBest, onScoreUpdate, onBack }) => {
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
    const next =
      TONE_RUSH_ITEMS[Math.floor(Math.random() * TONE_RUSH_ITEMS.length)];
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
      playLessonCompleteSound();
      const updated = saveArcadeScore('toneRush', finalScore);
      onScoreUpdate(updated);
      const earnedXp = Math.max(
        5,
        Math.min(60, Math.round(totalCorrect * 4 + finalScore / 25))
      );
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
    playTapSound();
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
      const mult = getComboMultiplier(nextCombo);
      const pts = 10 * mult;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + pts);
      if (nextCombo >= 3 && mult > getComboMultiplier(combo)) {
        playComboSound(nextCombo);
      } else {
        playCorrectSound(nextCombo);
      }
    } else {
      setCombo(0);
      playMistakeSound();
    }

    setTimeout(() => {
      setFeedback(null);
      pickNext();
    }, 800);
  };

  const baoMood: MascotMood =
    phase === 'done'
      ? 'celebrating'
      : feedback
        ? feedback.correct
          ? combo >= 3
            ? 'celebrating'
            : 'happy'
          : 'encouraging'
        : 'speaking';

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Games
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 text-sky-700 dark:text-sky-300">
            Today: {Math.max(dailyBest, score)}
          </span>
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
        <div className="py-5 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="happy"
              size="md"
              speechBubble="Listen closely & lock in that pitch!"
              speechSubtext="Chain streaks for x2, x3 & x5 multipliers!"
            />
          </div>

          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setZenMode(false);
              }}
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
              onClick={() => {
                playTapSound();
                setZenMode(true);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                zenMode
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Zen Practice
            </button>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Tone Rush</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Score
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white">
                  {score}
                </div>
              </div>
              <ComboMultiplierBadge combo={combo} />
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

          <Mascot
            mood={baoMood}
            size="sm"
            speechBubble={
              feedback
                ? feedback.correct
                  ? `Nailed it! ${current.pinyin} = "${current.english}"`
                  : `Close! Listen for ${TONE_META[current.tone].numberLabel} Tone (${current.pinyin})`
                : `Hear syllable "${current.syllableBase}" — which tone is playing?`
            }
          />

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5 text-center space-y-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {feedback ? (
                <span>
                  <span className="font-hanzi mr-2">{current.hanzi}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {current.pinyin}
                  </span>
                </span>
              ) : (
                <span>{current.syllableBase}</span>
              )}
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  void speakChinese(current.hanzi, {
                    speed: settings.ttsSpeed,
                    voiceURI: settings.ttsVoiceURI,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border-b-2 border-emerald-800 bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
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
                  className={`rounded-2xl border-2 border-b-4 p-3 text-left transition active:translate-y-0.5 active:border-b-2 ${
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
        <div className="py-5 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="celebrating"
              size="md"
              speechBubble={`Awesome! Score: ${score}`}
              speechSubtext={`${correctCount} / ${roundsPlayed} right • Best Streak x${bestCombo}`}
            />
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500 transition"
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
// GAME 2: HANZI RAIN (HSK 1-9, Freeze & Clear Power-Ups, Combos & SFX)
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
  dailyBest: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, dailyBest, onScoreUpdate, onBack }) => {
  const { settings, addXP, showToast } = useApp();
  const [level, setLevel] = useState<HSKLevel>(1);
  const [matchBy, setMatchBy] = useState<'english' | 'pinyin'>('english');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [solvedCount, setSolvedCount] = useState(0);
  const [drops, setDrops] = useState<RainDrop[]>([]);

  // Power-ups: Freeze slows drops for 4.5s, Clear Bombs all active drops
  const [freezeCharges, setFreezeCharges] = useState(2);
  const [bombCharges, setBombCharges] = useState(1);
  const [isFrozen, setIsFrozen] = useState(false);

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
  const comboRef = useRef(0);
  const heartsRef = useRef(3);
  const solvedRef = useRef(0);
  const frozenUntilRef = useRef(0);

  const spawnDrop = useCallback((): RainDrop => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return {
      uid: `drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      hanzi: pick.hanzi,
      pinyin: pick.pinyin,
      english: pick.english,
      xPct: 16 + Math.random() * 68,
      yPct: 4,
      speed: 8.5 + Math.min(12, solvedRef.current * 0.45),
    };
  }, [pool]);

  const finishRain = useCallback(() => {
    setPhase('done');
    setIsFrozen(false);
    playLessonCompleteSound();
    const updated = saveArcadeScore('hanziRain', scoreRef.current);
    onScoreUpdate(updated);
    const xp = Math.max(
      5,
      Math.min(60, Math.round(solvedRef.current * 3 + scoreRef.current / 30))
    );
    if (solvedRef.current > 0) {
      addXP(xp);
      showToast(`Hanzi Rain complete! +${xp} XP`);
    }
  }, [addXP, onScoreUpdate, showToast]);

  const startRain = () => {
    playTapSound();
    scoreRef.current = 0;
    comboRef.current = 0;
    heartsRef.current = 3;
    solvedRef.current = 0;
    frozenUntilRef.current = 0;
    setScore(0);
    setCombo(0);
    setHearts(3);
    setSolvedCount(0);
    setFreezeCharges(2);
    setBombCharges(1);
    setIsFrozen(false);
    const initial = [spawnDrop()];
    dropsRef.current = initial;
    setDrops(initial);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let lastTs = performance.now();
    let spawnAccumulator = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const frozen = Date.now() < frozenUntilRef.current;
      setIsFrozen(frozen);

      const moveFactor = frozen ? 0.12 : 1;
      if (!frozen) spawnAccumulator += dt;

      let nextDrops = dropsRef.current.map((d) => ({
        ...d,
        yPct: d.yPct + d.speed * dt * moveFactor,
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
        comboRef.current = 0;
        setCombo(0);
        playMistakeSound();
        heartsRef.current = Math.max(0, heartsRef.current - lostHearts);
        setHearts(heartsRef.current);
        if (heartsRef.current <= 0) {
          dropsRef.current = [];
          setDrops([]);
          finishRain();
          return;
        }
      }

      if (
        nextDrops.length === 0 ||
        (!frozen && nextDrops.length < 3 && spawnAccumulator >= 2.6)
      ) {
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

  const targetDrop = useMemo(() => {
    if (drops.length === 0) return null;
    return drops.reduce((lowest, d) => (d.yPct > lowest.yPct ? d : lowest), drops[0]);
  }, [drops]);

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
      if (remaining.length === 0) remaining.push(spawnDrop());
      dropsRef.current = remaining;
      setDrops(remaining);

      const nextCombo = comboRef.current + 1;
      const mult = getComboMultiplier(nextCombo);
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      if (nextCombo >= 3 && mult > getComboMultiplier(nextCombo - 1)) {
        playComboSound(nextCombo);
      } else {
        playCorrectSound(nextCombo);
      }

      scoreRef.current += 10 * mult;
      solvedRef.current += 1;
      setScore(scoreRef.current);
      setSolvedCount(solvedRef.current);
    } else {
      comboRef.current = 0;
      setCombo(0);
      playMistakeSound();
      heartsRef.current = Math.max(0, heartsRef.current - 1);
      setHearts(heartsRef.current);
      if (heartsRef.current <= 0) {
        dropsRef.current = [];
        setDrops([]);
        finishRain();
      }
    }
  };

  const handleUseFreeze = () => {
    if (phase !== 'playing' || freezeCharges <= 0 || isFrozen) return;
    playComboSound(3);
    setFreezeCharges((c) => c - 1);
    frozenUntilRef.current = Date.now() + 4500;
    setIsFrozen(true);
    showToast('❄️ Time Slow Activated for 4.5s!');
  };

  const handleUseBomb = () => {
    if (phase !== 'playing' || bombCharges <= 0 || dropsRef.current.length === 0) return;
    playComboSound(5);
    setBombCharges((c) => c - 1);
    const cleared = dropsRef.current.length;
    scoreRef.current += cleared * 15;
    solvedRef.current += cleared;
    setScore(scoreRef.current);
    setSolvedCount(solvedRef.current);
    const fresh = [spawnDrop()];
    dropsRef.current = fresh;
    setDrops(fresh);
    showToast(`💣 Cleared ${cleared} drop${cleared > 1 ? 's' : ''}! +${cleared * 15} pts`);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Games
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 text-sky-700 dark:text-sky-300">
            Today: {Math.max(dailyBest, score)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-amber-700 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" /> Best: {Math.max(highScore, score)}
          </span>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="py-4 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="happy"
              size="md"
              speechBubble="Catch falling Hanzi with Power-Ups!"
              speechSubtext="❄️ Freeze time or 💣 Bomb crowded drops!"
            />
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Select Difficulty Level
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {([1, 2, 3, 4, 5, 6, 7, 8, 9] as HSKLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setLevel(lvl);
                  }}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-bold transition ${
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
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-sky-800 bg-sky-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-sky-500 active:border-b-0 active:translate-y-0.5 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start HSK {level} Rain</span>
          </button>
        </div>
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                Score: <span className="text-sky-600 dark:text-sky-400">{score}</span> · HSK {level}
              </span>
              <ComboMultiplierBadge combo={combo} />
            </div>

            <div className="flex items-center gap-2">
              {/* Power-Up Buttons */}
              <button
                type="button"
                disabled={freezeCharges <= 0 || isFrozen || phase !== 'playing'}
                onClick={handleUseFreeze}
                title="Slow drops for 4.5s"
                className="inline-flex items-center gap-1 rounded-xl border border-cyan-300 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-950/60 px-2 py-1 text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300 disabled:opacity-40"
              >
                <Snowflake className="h-3 w-3" />
                <span>{freezeCharges}</span>
              </button>

              <button
                type="button"
                disabled={bombCharges <= 0 || phase !== 'playing'}
                onClick={handleUseBomb}
                title="Clear all active drops for bonus points"
                className="inline-flex items-center gap-1 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-2 py-1 text-[11px] font-extrabold text-rose-700 dark:text-rose-300 disabled:opacity-40"
              >
                <Bomb className="h-3 w-3" />
                <span>{bombCharges}</span>
              </button>

              <div className="flex items-center gap-0.5 text-rose-500">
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
                {phase === 'playing' ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div
            className={`relative h-60 sm:h-68 overflow-hidden rounded-2xl border bg-gradient-to-b shadow-inner transition ${
              isFrozen
                ? 'border-cyan-400 from-cyan-950 via-slate-900 to-sky-950'
                : 'border-slate-800 from-slate-900 via-slate-900 to-sky-950'
            }`}
          >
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

            {isFrozen && (
              <div className="absolute top-2 right-2 z-10 rounded-full bg-cyan-500/20 border border-cyan-400/50 px-2.5 py-0.5 text-[10px] font-extrabold text-cyan-200">
                ❄️ Slow-Mo Active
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

          {targetDrop && (
            <div className="space-y-1.5">
              <div className="text-center text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Match glowing drop:{' '}
                <span className="font-hanzi text-sm text-emerald-600 dark:text-emerald-400">
                  {targetDrop.hanzi}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {targetOptions.map((opt) => (
                  <button
                    key={opt.hanzi}
                    type="button"
                    disabled={phase !== 'playing'}
                    onClick={() => handleAnswerTap(opt.hanzi)}
                    className="rounded-2xl border-2 border-b-4 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-400 active:translate-y-0.5 active:border-b-2 transition"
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
        <div className="py-5 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="celebrating"
              size="md"
              speechBubble={`Hanzi Rain Score: ${score}`}
              speechSubtext={`Caught ${solvedCount} words at HSK ${level}!`}
            />
          </div>
          <button
            type="button"
            onClick={startRain}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-sky-800 bg-sky-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-sky-500 transition"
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
// GAME 3: RADICAL FORGE / MATCH (Pop Animations, SFX & Combos)
// ============================================================================
const RadicalMatchGame: React.FC<{
  highScore: number;
  dailyBest: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, dailyBest, onScoreUpdate, onBack }) => {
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
      const nextCombo = combo + 1;
      const mult = getComboMultiplier(nextCombo);
      const nextScore = score + 15 * mult;

      setSolvedIds(nextSolved);
      setForgedBanner(leftItem);
      setScore(nextScore);
      setCombo(nextCombo);
      setSelectedLeft(null);
      setSelectedRight(null);

      if (nextCombo >= 3 && mult > getComboMultiplier(combo)) {
        playComboSound(nextCombo);
      } else {
        playCorrectSound(nextCombo);
      }

      void speakChinese(leftItem.result, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });

      const updated = saveArcadeScore('radicalMatch', nextScore);
      onScoreUpdate(updated);
      addXP(4);

      if (nextSolved.size === boardPuzzles.length) {
        playLessonCompleteSound();
        addXP(10);
        showToast(`Board Forged! +10 Bonus XP`);
        setTimeout(() => loadNewBoard(), 1450);
      }
    } else {
      setErrorPair(true);
      setCombo(0);
      playMistakeSound();
      setTimeout(() => {
        setErrorPair(false);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 480);
    }
  };

  const handleLeftClick = (item: RadicalPuzzle) => {
    if (solvedIds.has(item.id) || errorPair) return;
    playTapSound();
    if (selectedRight) {
      tryForge(item, selectedRight);
    } else {
      setSelectedLeft((cur) => (cur?.id === item.id ? null : item));
    }
  };

  const handleRightClick = (item: RadicalPuzzle) => {
    if (solvedIds.has(item.id) || errorPair) return;
    playTapSound();
    if (selectedLeft) {
      tryForge(selectedLeft, item);
    } else {
      setSelectedRight((cur) => (cur?.id === item.id ? null : item));
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Games
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <ComboMultiplierBadge combo={combo} />
          <span className="rounded-full bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 text-purple-700 dark:text-purple-300">
            Score: {score}
          </span>
          <span className="rounded-full bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 text-sky-700 dark:text-sky-300">
            Today: {Math.max(dailyBest, score)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-amber-700 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" /> Best: {Math.max(highScore, score)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Mascot
          mood={forgedBanner ? 'celebrating' : errorPair ? 'encouraging' : 'thinking'}
          size="sm"
          speechBubble={
            forgedBanner
              ? `Forged ${forgedBanner.left} + ${forgedBanner.right} = ${forgedBanner.result} (${forgedBanner.english})!`
              : 'Combine two building blocks to forge real Hanzi!'
          }
          className="flex-1 min-w-[220px]"
        />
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
            onClick={() => {
              playTapSound();
              loadNewBoard();
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {forgedBanner && (
        <div
          key={forgedBanner.id}
          className="animate-combo-pop rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/35 p-3.5 flex items-center justify-between gap-3"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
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
                className={`w-full rounded-2xl border-2 border-b-4 p-3 text-center transition ${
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
            Right / Partner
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
                className={`w-full rounded-2xl border-2 border-b-4 p-3 text-center transition ${
                  isSolved
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 opacity-45'
                    : isSel && errorPair
                      ? 'border-rose-500 bg-rose-100 dark:bg-rose-950'
                      : isSel
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 ring-2 ring-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-400'
                }`}
              >
                <div className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {p.right}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {p.rightMeaning}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// GAME 4: RADICAL HUNT BLITZ (Timed Multi-Select Challenge!)
// ============================================================================
const RadicalHuntGame: React.FC<{
  highScore: number;
  dailyBest: number;
  onScoreUpdate: (scores: ArcadeHighScores) => void;
  onBack: () => void;
}> = ({ highScore, dailyBest, onScoreUpdate, onBack }) => {
  const { addXP, showToast } = useApp();
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [roundsWon, setRoundsWon] = useState(0);
  const [round, setRound] = useState<RadicalHuntRound>(() =>
    generateRadicalHuntRound()
  );
  const [selectedChars, setSelectedChars] = useState<Set<string>>(new Set());
  const [roundFlash, setRoundFlash] = useState<'perfect' | 'miss' | null>(null);

  const finishGame = useCallback(
    (finalScore: number, won: number) => {
      setPhase('done');
      playLessonCompleteSound();
      const updated = saveArcadeScore('radicalHunt', finalScore);
      onScoreUpdate(updated);
      const earnedXp = Math.max(5, Math.min(60, won * 8 + Math.round(finalScore / 30)));
      if (won > 0) {
        addXP(earnedXp);
        showToast(`Radical Hunt Blitz complete! +${earnedXp} XP`);
      }
    },
    [addXP, onScoreUpdate, showToast]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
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
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishGame(score, roundsWon);
    }
  }, [phase, timeLeft, score, roundsWon, finishGame]);

  const startGame = () => {
    playTapSound();
    setScore(0);
    setCombo(0);
    setRoundsWon(0);
    setTimeLeft(45);
    setRound(generateRadicalHuntRound());
    setSelectedChars(new Set());
    setRoundFlash(null);
    setPhase('playing');
  };

  const toggleChar = (char: string) => {
    if (phase !== 'playing' || roundFlash) return;
    playTapSound();
    setSelectedChars((prev) => {
      const next = new Set(prev);
      if (next.has(char)) next.delete(char);
      else next.add(char);
      return next;
    });
  };

  const submitBoard = () => {
    if (phase !== 'playing' || roundFlash || selectedChars.size === 0) return;
    const perfect = round.tiles.every((t) => selectedChars.has(t.char) === t.isTarget);

    if (perfect) {
      const nextCombo = combo + 1;
      const mult = getComboMultiplier(nextCombo);
      setCombo(nextCombo);
      setRoundsWon((w) => w + 1);
      setScore((s) => s + 25 * mult);
      setRoundFlash('perfect');
      if (nextCombo >= 3 && mult > getComboMultiplier(combo)) {
        playComboSound(nextCombo);
      } else {
        playCorrectSound(nextCombo);
      }
    } else {
      setCombo(0);
      setRoundFlash('miss');
      playMistakeSound();
    }

    setTimeout(() => {
      setRound(generateRadicalHuntRound());
      setSelectedChars(new Set());
      setRoundFlash(null);
    }, 620);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Games
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 text-sky-700 dark:text-sky-300">
            Today: {Math.max(dailyBest, score)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-amber-700 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" /> Best: {Math.max(highScore, score)}
          </span>
          {phase === 'playing' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 text-rose-600 dark:text-rose-300">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {phase === 'ready' && (
        <div className="py-5 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="happy"
              size="md"
              speechBubble="Select ALL characters with the target radical!"
              speechSubtext="Clear boards fast to rack up x2, x3 & x5 combos!"
            />
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-amber-700 bg-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-amber-400 active:border-b-0 active:translate-y-0.5 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start 45s Radical Hunt</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-2">
            <div className="text-base font-black text-slate-900 dark:text-white">
              Score: <span className="text-amber-600 dark:text-amber-400">{score}</span>
            </div>
            <ComboMultiplierBadge combo={combo} />
          </div>

          <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 flex items-center gap-3">
            <RadicalPictographSVG radicalId={round.target.id} sizeClass="h-12 w-12" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Select ALL {round.targetCount} Characters With {round.target.radical}
                {round.target.sideForm ? ` / ${round.target.sideForm}` : ''}
              </p>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {round.target.meaning} ({round.target.pinyin})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {round.tiles.map((tile) => {
              const sel = selectedChars.has(tile.char);
              let cls =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white';
              if (roundFlash) {
                if (tile.isTarget && sel) {
                  cls = 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300';
                } else if (tile.isTarget) {
                  cls = 'border-amber-400 bg-amber-50 dark:bg-amber-950';
                } else if (sel) {
                  cls = 'border-rose-500 bg-rose-100 dark:bg-rose-950';
                }
              } else if (sel) {
                cls =
                  'border-amber-500 bg-amber-50 dark:bg-amber-950/60 ring-2 ring-amber-400/50 scale-[1.02]';
              }

              return (
                <button
                  key={tile.char}
                  type="button"
                  onClick={() => toggleChar(tile.char)}
                  className={`relative rounded-2xl border-2 border-b-4 py-3.5 text-center transition ${cls}`}
                >
                  {roundFlash && tile.isTarget && (
                    <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-emerald-600" />
                  )}
                  <span className="text-3xl font-black font-hanzi">{tile.char}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={selectedChars.size === 0 || Boolean(roundFlash)}
            onClick={submitBoard}
            className="w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 py-3 text-sm font-extrabold text-white transition"
          >
            Submit Matches ({selectedChars.size}/{round.targetCount})
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="py-5 text-center space-y-4">
          <div className="flex justify-center">
            <Mascot
              mood="celebrating"
              size="md"
              speechBubble={`Hunt Blitz Score: ${score}`}
              speechSubtext={`Cleared ${roundsWon} perfect radical boards!`}
            />
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-amber-700 bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-amber-400 transition"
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
// UPGRADED LANGUAGE ARCADE HUB
// ============================================================================
export const GamesHub: React.FC = () => {
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub');
  const [highScores, setHighScores] = useState<ArcadeHighScores>(() =>
    loadArcadeScores()
  );
  const [dailyScores, setDailyScores] = useState<ArcadeHighScores>(() =>
    loadDailyArcadeScores()
  );

  const handleScoreUpdate = (updated: ArcadeHighScores) => {
    setHighScores(updated);
    setDailyScores(loadDailyArcadeScores());
  };

  if (activeGame === 'tone-rush') {
    return (
      <ToneRushGame
        highScore={highScores.toneRush}
        dailyBest={dailyScores.toneRush}
        onScoreUpdate={handleScoreUpdate}
        onBack={() => setActiveGame('hub')}
      />
    );
  }
  if (activeGame === 'hanzi-rain') {
    return (
      <HanziRainGame
        highScore={highScores.hanziRain}
        dailyBest={dailyScores.hanziRain}
        onScoreUpdate={handleScoreUpdate}
        onBack={() => setActiveGame('hub')}
      />
    );
  }
  if (activeGame === 'radical-match') {
    return (
      <RadicalMatchGame
        highScore={highScores.radicalMatch}
        dailyBest={dailyScores.radicalMatch}
        onScoreUpdate={handleScoreUpdate}
        onBack={() => setActiveGame('hub')}
      />
    );
  }
  if (activeGame === 'radical-hunt') {
    return (
      <RadicalHuntGame
        highScore={highScores.radicalHunt ?? 0}
        dailyBest={dailyScores.radicalHunt ?? 0}
        onScoreUpdate={handleScoreUpdate}
        onBack={() => setActiveGame('hub')}
      />
    );
  }

  const dailyTotal =
    dailyScores.toneRush +
    dailyScores.hanziRain +
    dailyScores.radicalMatch +
    (dailyScores.radicalHunt ?? 0);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Language Arcade
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sound-enhanced mini-games with combos, power-ups & XP rewards.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/40 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>Today's Score: {dailyTotal}</span>
          </span>
        </div>

        <Mascot
          mood="happy"
          size="sm"
          speechBubble="Pick a game to earn XP toward your daily streak!"
          speechSubtext="Build 3x–8x streaks for x2, x3 & x5 multipliers!"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            setActiveGame('tone-rush');
          }}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-emerald-400 active:translate-y-0.5 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <Zap className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                  Today {dailyScores.toneRush}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <Trophy className="h-3 w-3" /> {highScores.toneRush}
                </span>
              </div>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
              Tone Rush
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hear Mandarin audio and lock the exact tone before the timer runs out.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            setActiveGame('hanzi-rain');
          }}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-sky-400 active:translate-y-0.5 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
                <CloudRain className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                  Today {dailyScores.hanziRain}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <Trophy className="h-3 w-3" /> {highScores.hanziRain}
                </span>
              </div>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-sky-600 transition">
              Hanzi Rain
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Catch falling HSK 1–9 characters with Freeze & Screen Bomb power-ups!
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 dark:text-sky-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            setActiveGame('radical-match');
          }}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-purple-400 active:translate-y-0.5 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                <Puzzle className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                  Today {dailyScores.radicalMatch}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <Trophy className="h-3 w-3" /> {highScores.radicalMatch}
                </span>
              </div>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-purple-600 transition">
              Radical Forge
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Combine two radicals like 女 + 子 = 好 to forge real Hanzi with combos.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-purple-600 dark:text-purple-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            setActiveGame('radical-hunt');
          }}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left shadow-xs hover:border-amber-400 active:translate-y-0.5 transition group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                <Target className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                  Today {dailyScores.radicalHunt ?? 0}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <Trophy className="h-3 w-3" /> {highScores.radicalHunt ?? 0}
                </span>
              </div>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-amber-600 transition">
              Radical Hunt Blitz
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Timed blitz: tap ALL characters containing the target radical before time runs out!
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" /> Play Now →
          </div>
        </button>
      </div>
    </div>
  );
};
