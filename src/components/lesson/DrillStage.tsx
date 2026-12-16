import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { DrillItem, SentenceTile } from '../../types/curriculum';
import { useApp } from '../../context/AppContext';
import { speakChinese } from '../../services/ttsService';
import { playCorrectSound, playMistakeSound, playTapSound } from '../../services/soundService';
import { TONE_CONTOURS } from '../../data/pinyinData';

export interface DrillAnswerResult {
  isCorrect: boolean;
  correctSolution: string;
  explanation: string;
  sentence: string;
  missedText?: string;
}

interface DrillStageProps {
  drill: DrillItem;
  disabled?: boolean;
  onAnswered: (result: DrillAnswerResult) => void;
}

export const DrillStage: React.FC<DrillStageProps> = ({
  drill,
  disabled = false,
  onAnswered,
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

  useEffect(() => {
    setSelectedOptionId(null);
    setPickedTiles([]);
    setSentenceChecked(false);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
    setMatchingMistakes(0);

    if (drill.type === 'listening' || drill.type === 'tone') {
      speakChinese(drill.audioText, {
        speed: settings.ttsSpeed,
        voiceURI: settings.ttsVoiceURI,
      });
    }
  }, [drill, settings.ttsSpeed, settings.ttsVoiceURI]);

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
    const correctOpt = drill.options.find((o) => o.id === drill.correctOptionId);

    const choose = (optId: string) => {
      if (answered || disabled) return;
      setSelectedOptionId(optId);
      const ok = optId === drill.correctOptionId;
      const solution = correctOpt
        ? `${correctOpt.label}${correctOpt.hanzi ? ` (${correctOpt.hanzi})` : ''}`
        : drill.audioText;
      onAnswered({
        isCorrect: ok,
        correctSolution: solution,
        explanation: drill.explanation,
        sentence: drill.audioText,
        missedText: ok ? undefined : drill.audioText,
      });
    };

    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          Listening Challenge
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {drill.prompt}
        </h3>

        <div className="flex items-center justify-center gap-3 rounded-2xl border-2 border-emerald-200/80 dark:border-emerald-900/50 bg-gradient-to-br from-emerald-50/70 to-teal-50/50 dark:from-slate-800/70 dark:to-slate-900 p-5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              playAudio(drill.audioText, 'normal');
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 text-white shadow-md hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 transition-all"
            aria-label="Play audio normal speed"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              playAudio(drill.audioText, 'slow');
            }}
            title="Slow Mandarin Playback (0.65x)"
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-4 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-slate-800 px-3.5 py-3 text-xs font-extrabold text-amber-800 dark:text-amber-300 hover:bg-amber-100 active:translate-y-[2px] active:border-b-2 transition-all"
          >
            <span className="text-base" aria-hidden="true">🐢</span>
            <span>0.65x</span>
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
                disabled={answered || disabled}
                onClick={() => choose(opt.id)}
                className={`flex w-full items-center justify-between rounded-2xl border-2 border-b-[4px] p-3.5 text-left transition-all active:translate-y-[1px] active:border-b-2 ${cls}`}
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {opt.label}
                  </div>
                  {answered && opt.hanzi && (
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-hanzi font-semibold">{opt.hanzi}</span>
                      {showPinyin && opt.pinyin ? ` (${opt.pinyin})` : ''}
                    </div>
                  )}
                </div>
                {answered && correct && <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />}
                {answered && chosen && !correct && <XCircle className="h-5 w-5 text-rose-500 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. TONE DISCRIMINATION DRILL
  if (drill.type === 'tone') {
    const answered = selectedOptionId !== null;
    const correctOpt = drill.options.find((o) => o.id === drill.correctOptionId);

    const choose = (optId: string) => {
      if (answered || disabled) return;
      setSelectedOptionId(optId);
      const ok = optId === drill.correctOptionId;
      const solution = correctOpt
        ? `${correctOpt.pinyin} (${correctOpt.hanzi} — Tone ${correctOpt.toneNumber})`
        : drill.audioText;
      onAnswered({
        isCorrect: ok,
        correctSolution: solution,
        explanation: drill.explanation,
        sentence: drill.audioText,
        missedText: ok ? undefined : drill.audioText,
      });
    };

    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          Tone Discrimination
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {drill.prompt}
        </h3>

        <div className="flex items-center justify-center gap-3 rounded-2xl border-2 border-amber-200/80 dark:border-amber-900/50 bg-gradient-to-br from-amber-50/70 to-orange-50/40 dark:from-slate-800/70 dark:to-slate-900 p-5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              playAudio(drill.audioText, 'normal');
            }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border-b-4 border-amber-700 bg-amber-500 text-white shadow-md hover:bg-amber-400 active:translate-y-[2px] active:border-b-2 transition-all"
            aria-label="Play tone audio normal speed"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              playAudio(drill.audioText, 'slow');
            }}
            title="Slow Mandarin Playback (0.65x)"
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-4 border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-800 px-3.5 py-3 text-xs font-extrabold text-amber-800 dark:text-amber-300 hover:bg-amber-50 active:translate-y-[2px] active:border-b-2 transition-all"
          >
            <span className="text-base" aria-hidden="true">🐢</span>
            <span>0.65x</span>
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
                disabled={answered || disabled}
                onClick={() => choose(opt.id)}
                className={`flex items-center justify-between rounded-2xl border-2 border-b-[4px] p-3.5 text-left transition-all active:translate-y-[1px] active:border-b-2 ${cls}`}
              >
                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {opt.pinyin}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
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
      if (sentenceChecked || disabled || pickedIds.has(tile.id)) return;
      playTapSound();
      setPickedTiles((prev) => [...prev, tile]);
      playAudio(tile.hanzi, 'normal');
    };

    const removeTile = (tileId: string) => {
      if (sentenceChecked || disabled) return;
      playTapSound();
      setPickedTiles((prev) => prev.filter((t) => t.id !== tileId));
    };

    const checkSentence = () => {
      if (sentenceChecked || disabled || pickedTiles.length === 0) return;
      setSentenceChecked(true);
      const ok =
        builtHanzi.length === drill.correctSequence.length &&
        builtHanzi.every((val, i) => val === drill.correctSequence[i]);
      playAudio(drill.fullHanzi, 'normal');
      onAnswered({
        isCorrect: ok,
        correctSolution: showPinyin ? `${drill.fullHanzi} (${drill.fullPinyin})` : drill.fullHanzi,
        explanation: drill.explanation,
        sentence: drill.fullHanzi,
        missedText: ok ? undefined : drill.correctSequence[0],
      });
    };

    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 dark:bg-sky-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
          Sentence Builder
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {drill.prompt}
        </h3>

        <div className="rounded-2xl bg-slate-100 dark:bg-slate-800/80 px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-100">
          “{drill.englishPrompt}”
        </div>

        {/* Construction zone */}
        <div
          className={`min-h-[74px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center gap-2 transition ${
            sentenceChecked
              ? isCorrect
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
          }`}
        >
          {pickedTiles.length === 0 ? (
            <span className="text-xs font-semibold text-slate-400">
              Tap word tiles below in order...
            </span>
          ) : (
            pickedTiles.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => removeTile(t.id)}
                className="rounded-2xl border-2 border-b-[4px] border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1.5 text-center shadow-xs active:translate-y-[1px] active:border-b-2 transition-all"
              >
                <div className="text-base font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {t.hanzi}
                </div>
                {showPinyin && (
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {t.pinyin}
                  </div>
                )}
              </button>
            ))
          )}
        </div>

        {/* Word tile bank */}
        <div className="flex flex-wrap gap-2">
          {drill.tiles.map((tile) => {
            const used = pickedIds.has(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={used || sentenceChecked || disabled}
                onClick={() => addTile(tile)}
                className={`rounded-2xl border-2 border-b-[4px] px-3.5 py-2 text-center transition-all ${
                  used
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 opacity-25'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400 active:translate-y-[1px] active:border-b-2 shadow-xs'
                }`}
              >
                <div className="text-base font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {tile.hanzi}
                </div>
                {showPinyin && (
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {tile.pinyin}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {!sentenceChecked && (
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setPickedTiles([]);
              }}
              disabled={pickedTiles.length === 0 || disabled}
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-b-[4px] border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-xs font-extrabold text-slate-600 dark:text-slate-300 disabled:opacity-40 active:translate-y-[1px] transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={checkSentence}
              disabled={pickedTiles.length === 0 || disabled}
              className="flex-1 rounded-2xl border-b-[4px] border-emerald-700 bg-emerald-500 py-3 text-sm font-extrabold text-white hover:bg-emerald-400 disabled:opacity-40 active:translate-y-[1px] transition-all"
            >
              Check Sentence
            </button>
          </div>
        )}
      </div>
    );
  }

  // 4. MATCHING PAIRS DRILL
  if (drill.type === 'matching') {
    const allMatched = matchedIds.length === drill.pairs.length;

    const handleLeftClick = (id: string) => {
      if (matchedIds.includes(id) || disabled) return;
      playTapSound();
      const pair = drill.pairs.find((p) => p.id === id);
      if (pair) playAudio(pair.hanzi, 'normal');
      setSelectedLeftId(id);
    };

    const handleRightClick = (rightId: string) => {
      if (matchedIds.includes(rightId) || !selectedLeftId || disabled) return;
      if (selectedLeftId === rightId) {
        const nextMatched = [...matchedIds, rightId];
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        playCorrectSound(1);
        if (nextMatched.length === drill.pairs.length) {
          onAnswered({
            isCorrect: matchingMistakes === 0,
            correctSolution: drill.pairs.map((p) => `${p.hanzi} = ${p.english}`).join(' · '),
            explanation: drill.explanation,
            sentence: drill.pairs.map((p) => p.hanzi).join('，'),
            missedText: matchingMistakes > 0 ? drill.pairs[0].hanzi : undefined,
          });
        }
      } else {
        playMistakeSound();
        setMatchingMistakes((m) => m + 1);
        setWrongPairFlash(rightId);
        setTimeout(() => setWrongPairFlash(null), 450);
        setSelectedLeftId(null);
      }
    };

    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 dark:bg-violet-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          Matching Pairs
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {drill.prompt}
        </h3>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tap a Mandarin card on the left, then its English match on the right!
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2.5">
            {drill.pairs.map((p) => {
              const matched = matchedIds.includes(p.id);
              const selected = selectedLeftId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched || allMatched || disabled}
                  onClick={() => handleLeftClick(p.id)}
                  className={`w-full rounded-2xl border-2 border-b-[4px] p-3 text-left transition-all active:translate-y-[1px] ${
                    matched
                      ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 opacity-45'
                      : selected
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-violet-400'
                  }`}
                >
                  <div className="text-lg font-extrabold font-hanzi text-slate-900 dark:text-white">
                    {p.hanzi}
                  </div>
                  {showPinyin && (
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {p.pinyin}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {shuffledRightPairs.map((p) => {
              const matched = matchedIds.includes(p.id);
              const wrong = wrongPairFlash === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched || allMatched || disabled}
                  onClick={() => handleRightClick(p.id)}
                  className={`flex min-h-[68px] w-full items-center rounded-2xl border-2 border-b-[4px] p-3 text-left text-sm font-extrabold transition-all active:translate-y-[1px] ${
                    matched
                      ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 opacity-45 text-emerald-700 dark:text-emerald-300'
                      : wrong
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-violet-400'
                  }`}
                >
                  {p.english}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 5. FILL-IN-THE-BLANK GRAMMAR DRILL
  const answered = selectedOptionId !== null;
  const chosenOpt = drill.options.find((o) => o.id === selectedOptionId);
  const correctOpt = drill.options.find((o) => o.id === drill.correctOptionId);
  const fullSentence = `${drill.sentenceBefore}${correctOpt?.hanzi ?? ''}${drill.sentenceAfter}`;

  const chooseBlank = (optId: string) => {
    if (answered || disabled) return;
    setSelectedOptionId(optId);
    const ok = optId === drill.correctOptionId;
    playAudio(fullSentence, 'normal');
    onAnswered({
      isCorrect: ok,
      correctSolution: correctOpt
        ? `${correctOpt.hanzi}${showPinyin ? ` (${correctOpt.pinyin})` : ''} → ${fullSentence}`
        : fullSentence,
      explanation: drill.explanation,
      sentence: fullSentence,
      missedText: ok ? undefined : correctOpt?.hanzi,
    });
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 dark:bg-rose-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
        Fill-in-the-Blank Grammar
      </div>
      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
        {drill.prompt}
      </h3>

      <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5">
        <div className="text-xl font-extrabold font-hanzi text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
          <span>{drill.sentenceBefore}</span>
          <span className="inline-flex min-w-[56px] items-center justify-center rounded-xl border-2 border-dashed border-emerald-500 bg-white dark:bg-slate-900 px-3 py-0.5 text-emerald-600 dark:text-emerald-400">
            {chosenOpt ? chosenOpt.hanzi : '___'}
          </span>
          <span>{drill.sentenceAfter}</span>
        </div>
        {showPinyin && (
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {drill.sentencePinyinBefore}
            <span className="underline">{chosenOpt ? chosenOpt.pinyin : '___'}</span>
            {drill.sentencePinyinAfter}
          </div>
        )}
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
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
              disabled={answered || disabled}
              onClick={() => chooseBlank(opt.id)}
              className={`rounded-2xl border-2 border-b-[4px] p-3 text-center transition-all active:translate-y-[1px] active:border-b-2 ${cls}`}
            >
              <div className="text-xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                {opt.hanzi}
              </div>
              {showPinyin && (
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {opt.pinyin}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
