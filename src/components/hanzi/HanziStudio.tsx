import React, { useCallback, useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { loadHanziStrokeData } from '../../services/hanziLoader';
import { AudioButtons } from '../common/AudioButtons';

export type WritingMode = 'demo' | 'guided' | 'blind';

interface HanziStudioProps {
  character: string;
  pinyin?: string;
  meaning?: string;
  radical?: string;
  radicalMeaning?: string;
  mnemonic?: string;
  size?: number;
  initialMode?: WritingMode;
  onQuizComplete?: (summary: { character: string; totalMistakes: number }) => void;
}

export const HanziStudio: React.FC<HanziStudioProps> = ({
  character,
  pinyin,
  meaning,
  radical,
  radicalMeaning,
  mnemonic,
  size = 240,
  initialMode = 'demo',
  onQuizComplete,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);
  const onQuizCompleteRef = useRef(onQuizComplete);
  onQuizCompleteRef.current = onQuizComplete;

  const [mode, setMode] = useState<WritingMode>(initialMode);
  const modeRef = useRef<WritingMode>(mode);
  modeRef.current = mode;
  const [strokeCount, setStrokeCount] = useState<number | null>(null);
  const [currentStroke, setCurrentStroke] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  // Track theme mutations so SVG stroke colors stay crisp in dark & light mode
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const startMode = useCallback((writer: HanziWriter, targetMode: WritingMode) => {
    setCompleted(false);
    setMistakes(0);
    setCurrentStroke(0);

    try {
      writer.cancelQuiz();
    } catch {
      // ignore when not quizzing
    }

    if (targetMode === 'demo') {
      void writer.showOutline();
      void writer.showCharacter();
      void writer.animateCharacter();
      return;
    }

    void writer.hideCharacter();
    if (targetMode === 'guided') {
      void writer.showOutline();
    } else {
      void writer.hideOutline();
    }

    void writer.quiz({
      leniency: 1.15,
      showHintAfterMisses: targetMode === 'guided' ? 2 : 3,
      highlightOnComplete: true,
      onCorrectStroke: (data) => {
        setCurrentStroke(data.strokeNum + 1);
      },
      onMistake: (data) => {
        setMistakes(data.totalMistakes);
      },
      onComplete: (summary) => {
        setCompleted(true);
        setMistakes(summary.totalMistakes);
        onQuizCompleteRef.current?.(summary);
      },
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';
    setLoadError(null);
    setStrokeCount(null);

    let disposed = false;

    const writer = HanziWriter.create(el, character, {
      width: size,
      height: size,
      padding: 18,
      showOutline: modeRef.current !== 'blind',
      showCharacter: modeRef.current === 'demo',
      strokeAnimationSpeed: 1.1,
      delayBetweenStrokes: 260,
      strokeColor: isDark ? '#f1f5f9' : '#0f172a',
      radicalColor: isDark ? '#34d399' : '#059669',
      outlineColor: isDark ? '#334155' : '#cbd5e1',
      drawingColor: isDark ? '#10b981' : '#059669',
      highlightColor: '#f59e0b',
      highlightCompleteColor: '#10b981',
      drawingWidth: 6,
      charDataLoader: (ch, onLoad, onError) => {
        loadHanziStrokeData(ch)
          .then((data) => {
            if (!disposed) {
              setStrokeCount(data.strokes.length);
              onLoad(data);
            }
          })
          .catch((err) => {
            if (!disposed) {
              setLoadError(err instanceof Error ? err.message : 'Unable to load stroke data');
              onError(err);
            }
          });
      },
    });

    writerRef.current = writer;
    startMode(writer, modeRef.current);

    return () => {
      disposed = true;
      try {
        writer.cancelQuiz();
      } catch {
        // noop
      }
      el.innerHTML = '';
      writerRef.current = null;
    };
  }, [character, size, isDark, startMode]);

  // Reuse the existing HanziWriter instance when switching Watch / Guided / Freehand
  useEffect(() => {
    if (!writerRef.current) return;
    startMode(writerRef.current, mode);
  }, [mode, startMode]);

  const handleReplayOrReset = () => {
    if (!writerRef.current) return;
    startMode(writerRef.current, mode);
  };

  return (
    <div className="space-y-4">
      {/* Info bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-hanzi text-slate-900 dark:text-white">
              {character}
            </span>
            {pinyin && (
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {pinyin}
              </span>
            )}
            {strokeCount !== null && (
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {strokeCount} strokes
              </span>
            )}
          </div>
          {meaning && (
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{meaning}</p>
          )}
        </div>
        <AudioButtons text={character} compact />
      </div>

      {/* Mode Switcher: Step 1 Watch, Step 2 Guided, Step 3 Freehand/Blind */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 p-1">
        <button
          type="button"
          onClick={() => setMode('demo')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition ${
            mode === 'demo'
              ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Play className="h-3.5 w-3.5" />
          <span>1. Watch</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('guided')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition ${
            mode === 'guided'
              ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          <span>2. Guided</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('blind')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition ${
            mode === 'blind'
              ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>3. Freehand</span>
        </button>
      </div>

      {/* Practice Canvas (米字格 Tian/Mi grid) */}
      <div className="flex flex-col items-center">
        <div
          style={{ width: size, height: size }}
          className="relative rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-inner overflow-hidden touch-none select-none"
        >
          {showGrid && (
            <svg
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 h-full w-full text-slate-200 dark:text-slate-800"
            >
              <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 3" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 3" />
              <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3" />
              <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3" />
            </svg>
          )}

          {loadError ? (
            <div className="flex h-full flex-col items-center justify-center p-4 text-center">
              <span className="text-5xl font-hanzi text-slate-400 mb-2">{character}</span>
              <p className="text-xs text-rose-500">{loadError}</p>
            </div>
          ) : (
            <div ref={containerRef} className="relative z-10 h-full w-full" />
          )}

          {completed && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1 rounded-full bg-emerald-600/95 px-3 py-1 text-[11px] font-bold text-white shadow">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {mistakes === 0 ? 'Perfect!' : `Completed (${mistakes} mistake${mistakes === 1 ? '' : 's'})`}
              </span>
            </div>
          )}
        </div>

        {/* Canvas Controls */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleReplayOrReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{mode === 'demo' ? 'Replay Animation' : 'Reset Canvas'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {showGrid ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
          </button>

          {mode !== 'demo' && strokeCount !== null && (
            <span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              Stroke {Math.min(currentStroke, strokeCount)}/{strokeCount} • Mistakes: {mistakes}
            </span>
          )}
        </div>
      </div>

      {/* Radical & Mnemonic Breakdown */}
      {(radical || mnemonic) && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs space-y-1">
          {radical && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                Radical: <span className="font-hanzi text-sm">{radical}</span>
              </span>
              {radicalMeaning && (
                <span className="text-slate-500 dark:text-slate-400">({radicalMeaning})</span>
              )}
              <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                • Highlighted in green
              </span>
            </div>
          )}
          {mnemonic && (
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <span className="font-semibold">Memory hook:</span> {mnemonic}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
