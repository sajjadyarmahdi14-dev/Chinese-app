import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { DrillItem, SentenceTile } from '../../types/curriculum';
import { useApp } from '../../context/AppContext';
import { speakChinese } from '../../services/ttsService';
import { TONE_CONTOURS } from '../../data/pinyinData';

interface DrillStageProps {
  drill: DrillItem;
  onAnswered: (correct: boolean, missedText?: string) => void;
  onAskAI?: (sentence: string, context: string) => void;
}

export const DrillStage: React.FC<DrillStageProps> = ({
  drill,
  onAnswered,
  onAskAI,
}) => {
  const { settings } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  // Single-choice state (listening, tone, fill-blank)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Sentence-builder state
  const [pickedTiles, setPickedTiles] = useState<SentenceTile[]>([]);
  const [sentenceChecked, setSentenceChecked] = useState(false);

  // Matching pairs state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState<string | null>(null);
  const [matchingMistakes, setMatchingMistakes] = useState(0);

  // Reset local state whenever drill changes
  useEffect(() => {
    setSelectedOptionId(null);
    setPickedTiles([]);
    setSentenceChecked(false);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
    setMatchingMistakes(0);

    // Auto-play audio for listening & tone drills
    if (drill.type === 'listening' || drill.type === 'tone') {
      speakChinese(drill.audioText, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });
    }
  }, [drill, settings.ttsSpeed, settings.ttsVoiceURI]);

  // Deterministic shuffle per drill id for matching right column
  const shuffledRightPairs = useMemo(() => {
    if (drill.type !== 'matching') return [];
    const arr = [...drill.pairs];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 7 + drill.id.length) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((p, idx) => p.id === drill.pairs[idx].id) && arr.length > 1) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }, [drill]);

  const playAudio = (text: string, speed: 'normal' | 'slow' = 'normal') => {
    speakChinese(text, {
      speed,
      voiceURI: settings.ttsVoiceURI,
    });
  };

  // 1. LISTENING DRILL
  if (drill.type === 'listening') {
    const answered = selectedOptionId !== null;
    const isCorrect = selectedOptionId === drill.correctOptionId;

    const choose = (optId: string) => {
      if (answered) return;
      setSelectedOptionId(optId);
      const ok = optId === drill.correctOptionId;
      onAnswered(ok, ok ? undefined : drill.audioText);
    };

    return (
      <div className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Listening Comprehension
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{drill.prompt}</h3>

        <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5">
          <button
            type="button"
            onClick={() => playAudio(drill.audioText, 'normal')}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md hover:bg-emerald-700 active:scale-95 transition"
            aria-label="Play audio"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => playAudio(drill.audioText, 'slow')}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            🐢 Slow 0.6x
          </button>
        </div>

        <div className="space-y-2.5">
          {drill.options.map((opt) => {
            const chosen = selectedOptionId === opt.id;
            const correct = opt.id === drill.correctOptionId;
            let cls =
              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400';
            if (answered && correct) {
              cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50';
            } else if (answered && chosen && !correct) {
              cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50';
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => choose(opt.id)}
                className={`flex w-full items-center justify-between rounded-xl border-2 p-3.5 text-left transition ${cls}`}
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {opt.label}
                  </div>
                  {answered && opt.hanzi && (
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-hanzi font-semibold">{opt.hanzi}</span>
                      {showPinyin && opt.pinyin ? ` (${opt.pinyin})` : ''}
                    </div>
                  )}
                </div>
                {answered && correct && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                {answered && chosen && !correct && <XCircle className="h-5 w-5 text-rose-500" />}
              </button>
            );
          })}
        </div>

        {answered && (
          <DrillFeedback
            isCorrect={isCorrect}
            explanation={drill.explanation}
            sentence={drill.audioText}
            onAskAI={onAskAI}
          />
        )}
      </div>
    );
  }

  // 2. TONE DISCRIMINATION DRILL
  if (drill.type === 'tone') {
    const answered = selectedOptionId !== null;
    const isCorrect = selectedOptionId === drill.correctOptionId;

    const choose = (optId: string) => {
      if (answered) return;
      setSelectedOptionId(optId);
      const ok = optId === drill.correctOptionId;
      onAnswered(ok, ok ? undefined : drill.audioText);
    };

    return (
      <div className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          Tone Discrimination
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{drill.prompt}</h3>

        <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5">
          <button
            type="button"
            onClick={() => playAudio(drill.audioText, 'normal')}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-white shadow-md hover:bg-amber-600 active:scale-95 transition"
            aria-label="Play tone audio"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => playAudio(drill.audioText, 'slow')}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            🐢 Slow 0.6x
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {drill.options.map((opt) => {
            const chosen = selectedOptionId === opt.id;
            const correct = opt.id === drill.correctOptionId;
            const contour = TONE_CONTOURS.find((c) => c.tone === opt.toneNumber);

            let cls =
              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-400';
            if (answered && correct) {
              cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50';
            } else if (answered && chosen && !correct) {
              cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50';
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => choose(opt.id)}
                className={`flex items-center justify-between rounded-xl border-2 p-3 text-left transition ${cls}`}
              >
                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {opt.pinyin}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Tone {opt.toneNumber} • <span className="font-hanzi">{opt.hanzi}</span>
                  </div>
                </div>
                {contour && (
                  <svg viewBox="0 0 100 90" className="h-8 w-10 shrink-0">
                    <path
                      d={contour.svgPath}
                      fill="none"
                      stroke={contour.color}
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <DrillFeedback
            isCorrect={isCorrect}
            explanation={drill.explanation}
            sentence={drill.audioText}
            onAskAI={onAskAI}
          />
        )}
      </div>
    );
  }

  // 3. SENTENCE BUILDER DRILL
  if (drill.type === 'sentence-builder') {
    const pickedIds = new Set(pickedTiles.map((t) => t.id));
    const builtHanzi = pickedTiles.map((t) => t.hanzi);
    const isCorrect =
      sentenceChecked &&
      builtHanzi.length === drill.correctSequence.length &&
      builtHanzi.every((val, i) => val === drill.correctSequence[i]);

    const addTile = (tile: SentenceTile) => {
      if (sentenceChecked || pickedIds.has(tile.id)) return;
      setPickedTiles((prev) => [...prev, tile]);
      playAudio(tile.hanzi, 'normal');
    };

    const removeTile = (tileId: string) => {
      if (sentenceChecked) return;
      setPickedTiles((prev) => prev.filter((t) => t.id !== tileId));
    };

    const checkSentence = () => {
      if (sentenceChecked || pickedTiles.length === 0) return;
      setSentenceChecked(true);
      const ok =
        builtHanzi.length === drill.correctSequence.length &&
        builtHanzi.every((val, i) => val === drill.correctSequence[i]);
      playAudio(drill.fullHanzi, 'normal');
      onAnswered(ok, ok ? undefined : drill.correctSequence[0]);
    };

    return (
      <div className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          Sentence Builder
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{drill.prompt}</h3>

        <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          “{drill.englishPrompt}”
        </div>

        {/* Construction zone */}
        <div
          className={`min-h-[68px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center gap-2 transition ${
            sentenceChecked
              ? isCorrect
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
          }`}
        >
          {pickedTiles.length === 0 ? (
            <span className="text-xs text-slate-400">Tap word tiles below to assemble sentence...</span>
          ) : (
            pickedTiles.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => removeTile(t.id)}
                className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-center shadow-xs"
              >
                <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                  {t.hanzi}
                </div>
                {showPinyin && (
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {t.pinyin}
                  </div>
                )}
              </button>
            ))
          )}
        </div>

        {/* Available word bank */}
        <div className="flex flex-wrap gap-2">
          {drill.tiles.map((tile) => {
            const used = pickedIds.has(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={used || sentenceChecked}
                onClick={() => addTile(tile)}
                className={`rounded-xl border-2 px-3.5 py-2 text-center transition ${
                  used
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 opacity-30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400 active:scale-95 shadow-xs'
                }`}
              >
                <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                  {tile.hanzi}
                </div>
                {showPinyin && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{tile.pinyin}</div>
                )}
              </button>
            );
          })}
        </div>

        {!sentenceChecked ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPickedTiles([])}
              disabled={pickedTiles.length === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={checkSentence}
              disabled={pickedTiles.length === 0}
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40 transition"
            >
              Check Sentence
            </button>
          </div>
        ) : (
          <DrillFeedback
            isCorrect={isCorrect}
            explanation={`${drill.fullHanzi} (${drill.fullPinyin}) — ${drill.explanation}`}
            sentence={drill.fullHanzi}
            onAskAI={onAskAI}
          />
        )}
      </div>
    );
  }

  // 4. MATCHING PAIRS DRILL
  if (drill.type === 'matching') {
    const allMatched = matchedIds.length === drill.pairs.length;

    const handleLeftClick = (id: string) => {
      if (matchedIds.includes(id)) return;
      const pair = drill.pairs.find((p) => p.id === id);
      if (pair) playAudio(pair.hanzi, 'normal');
      setSelectedLeftId(id);
    };

    const handleRightClick = (rightId: string) => {
      if (matchedIds.includes(rightId) || !selectedLeftId) return;
      if (selectedLeftId === rightId) {
        const nextMatched = [...matchedIds, rightId];
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        if (nextMatched.length === drill.pairs.length) {
          onAnswered(matchingMistakes === 0, matchingMistakes > 0 ? drill.pairs[0].hanzi : undefined);
        }
      } else {
        setMatchingMistakes((m) => m + 1);
        setWrongPairFlash(rightId);
        setTimeout(() => setWrongPairFlash(null), 500);
        setSelectedLeftId(null);
      }
    };

    return (
      <div className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
          Matching Pairs
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{drill.prompt}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tap a Chinese card on the left, then its English match on the right.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            {drill.pairs.map((p) => {
              const matched = matchedIds.includes(p.id);
              const selected = selectedLeftId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => handleLeftClick(p.id)}
                  className={`w-full rounded-xl border-2 p-3 text-left transition ${
                    matched
                      ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 opacity-50'
                      : selected
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-violet-300'
                  }`}
                >
                  <div className="text-lg font-bold font-hanzi text-slate-900 dark:text-white">
                    {p.hanzi}
                  </div>
                  {showPinyin && (
                    <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {p.pinyin}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            {shuffledRightPairs.map((p) => {
              const matched = matchedIds.includes(p.id);
              const wrong = wrongPairFlash === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => handleRightClick(p.id)}
                  className={`flex min-h-[64px] w-full items-center rounded-xl border-2 p-3 text-left text-sm font-semibold transition ${
                    matched
                      ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 opacity-50 text-emerald-700 dark:text-emerald-300'
                      : wrong
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-violet-300'
                  }`}
                >
                  {p.english}
                </button>
              );
            })}
          </div>
        </div>

        {allMatched && (
          <DrillFeedback
            isCorrect={matchingMistakes === 0}
            explanation={drill.explanation}
            sentence={drill.pairs.map((p) => p.hanzi).join('，')}
            onAskAI={onAskAI}
          />
        )}
      </div>
    );
  }

  // 5. FILL-IN-THE-BLANK GRAMMAR DRILL
  const answered = selectedOptionId !== null;
  const isCorrect = selectedOptionId === drill.correctOptionId;
  const chosenOpt = drill.options.find((o) => o.id === selectedOptionId);
  const correctOpt = drill.options.find((o) => o.id === drill.correctOptionId);
  const fullSentence = `${drill.sentenceBefore}${correctOpt?.hanzi ?? ''}${drill.sentenceAfter}`;

  const chooseBlank = (optId: string) => {
    if (answered) return;
    setSelectedOptionId(optId);
    const ok = optId === drill.correctOptionId;
    playAudio(fullSentence, 'normal');
    onAnswered(ok, ok ? undefined : correctOpt?.hanzi);
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
        Fill-in-the-Blank Grammar
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{drill.prompt}</h3>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-1.5">
        <div className="text-xl font-bold font-hanzi text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
          <span>{drill.sentenceBefore}</span>
          <span className="inline-flex min-w-[52px] items-center justify-center rounded-lg border-2 border-dashed border-emerald-500 bg-white dark:bg-slate-900 px-2.5 py-0.5 text-emerald-600 dark:text-emerald-400">
            {chosenOpt ? chosenOpt.hanzi : '___'}
          </span>
          <span>{drill.sentenceAfter}</span>
        </div>
        {showPinyin && (
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {drill.sentencePinyinBefore}
            <span className="underline">{chosenOpt ? chosenOpt.pinyin : '___'}</span>
            {drill.sentencePinyinAfter}
          </div>
        )}
        <div className="text-xs text-slate-500 dark:text-slate-400">
          “{drill.englishTranslation}”
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {drill.options.map((opt) => {
          const chosen = selectedOptionId === opt.id;
          const correct = opt.id === drill.correctOptionId;
          let cls =
            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400';
          if (answered && correct) {
            cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50';
          } else if (answered && chosen && !correct) {
            cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50';
          }
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => chooseBlank(opt.id)}
              className={`rounded-xl border-2 p-3 text-center transition ${cls}`}
            >
              <div className="text-xl font-bold font-hanzi text-slate-900 dark:text-white">
                {opt.hanzi}
              </div>
              {showPinyin && (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {opt.pinyin}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <DrillFeedback
          isCorrect={isCorrect}
          explanation={drill.explanation}
          sentence={fullSentence}
          onAskAI={onAskAI}
        />
      )}
    </div>
  );
};

const DrillFeedback: React.FC<{
  isCorrect: boolean;
  explanation: string;
  sentence: string;
  onAskAI?: (sentence: string, context: string) => void;
}> = ({ isCorrect, explanation, sentence, onAskAI }) => (
  <div
    className={`rounded-xl border p-3.5 text-xs space-y-2 ${
      isCorrect
        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
        : 'border-rose-200 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
    }`}
  >
    <div className="flex items-start gap-2">
      {isCorrect ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
      ) : (
        <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
      )}
      <div>
        <div className="font-bold">{isCorrect ? 'Spot on!' : 'Review this one:'}</div>
        <p className="mt-0.5 leading-relaxed opacity-90">{explanation}</p>
      </div>
    </div>
    {onAskAI && (
      <button
        type="button"
        onClick={() => onAskAI(sentence, explanation)}
        className="inline-flex items-center gap-1 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-white transition"
      >
        <Sparkles className="h-3 w-3 text-emerald-500" />
        <span>Ask AI Why</span>
      </button>
    )}
  </div>
);
