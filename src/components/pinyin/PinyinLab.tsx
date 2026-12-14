import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Ear,
  Music,
  RefreshCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  COMPOUND_SYLLABLES,
  PINYIN_FINALS,
  PINYIN_INITIALS,
  TONE_CONTOURS,
  TONE_DRILL_BANK,
  TONE_FAMILIES,
  type PinyinSymbol,
} from '../../data/pinyinData';
import { speakChinese } from '../../services/ttsService';
import { useApp } from '../../context/AppContext';
import { AudioButtons } from '../common/AudioButtons';
import { loadPinyinLabScore, savePinyinLabScore } from '../../db/storage';

type LabSection = 'chart' | 'tones' | 'drill';

export const PinyinLab: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, addXP, showToast } = useApp();
  const [section, setSection] = useState<LabSection>('chart');
  const [selectedSymbol, setSelectedSymbol] = useState<PinyinSymbol>(PINYIN_INITIALS[0]);
  const [selectedFamilyIdx, setSelectedFamilyIdx] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<'normal' | 'slow'>('normal');

  // Tone discrimination drill state
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedTone, setSelectedTone] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState(() => loadPinyinLabScore());

  const currentDrill = TONE_DRILL_BANK[drillIdx % TONE_DRILL_BANK.length];

  const drillOptions = useMemo(() => {
    const family = TONE_FAMILIES.find((f) => f.base === currentDrill.familyBase);
    if (family) return family.items.slice(0, 4);
    const compound = COMPOUND_SYLLABLES.find((c) => c.pinyin === currentDrill.familyBase);
    if (compound) {
      return compound.tones.map((t) => ({
        tone: t.tone,
        pinyin: t.marked,
        hanzi: t.hanzi,
        meaning: t.meaning,
      }));
    }
    return TONE_FAMILIES[0].items.slice(0, 4);
  }, [currentDrill]);

  const playSymbol = (item: PinyinSymbol) => {
    setSelectedSymbol(item);
    speakChinese(item.ttsChar, {
      speed: playbackSpeed,
      voiceURI: settings.ttsVoiceURI,
      onError: (err) => showToast(err),
    });
  };

  const playHanzi = (hanzi: string) => {
    speakChinese(hanzi, {
      speed: playbackSpeed,
      voiceURI: settings.ttsVoiceURI,
      onError: (err) => showToast(err),
    });
  };

  const handleToneAnswer = (tone: 1 | 2 | 3 | 4 | 5) => {
    if (selectedTone !== null) return;
    setSelectedTone(tone);
    const isCorrect = tone === currentDrill.targetTone;
    const nextScore = {
      attempts: drillScore.attempts + 1,
      correct: drillScore.correct + (isCorrect ? 1 : 0),
    };
    setDrillScore(nextScore);
    savePinyinLabScore(nextScore);
    if (isCorrect) {
      addXP(5);
    }
  };

  const nextDrill = () => {
    const next = (drillIdx + 1) % TONE_DRILL_BANK.length;
    setDrillIdx(next);
    setSelectedTone(null);
    const upcoming = TONE_DRILL_BANK[next];
    speakChinese(upcoming.hanzi, {
      speed: playbackSpeed,
      voiceURI: settings.ttsVoiceURI,
    });
  };

  const activeFamily = TONE_FAMILIES[selectedFamilyIdx];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Back to Skill Tree"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Module 0 • Always Unlocked
            </span>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Pinyin & Tones Mastery Lab
            </h1>
          </div>
        </div>

        {/* Speed toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setPlaybackSpeed('normal')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              playbackSpeed === 'normal'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            1.0x Normal
          </button>
          <button
            type="button"
            onClick={() => setPlaybackSpeed('slow')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              playbackSpeed === 'slow'
                ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            🐢 0.6x Slow
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setSection('chart')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
            section === 'chart'
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Volume2 className="h-4 w-4" />
          <span>Pinyin Table</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('tones')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
            section === 'tones'
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Music className="h-4 w-4" />
          <span>4 Tones Guide</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('drill')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
            section === 'drill'
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Ear className="h-4 w-4" />
          <span>Tone Drills</span>
        </button>
      </div>

      {/* SECTION 1: INTERACTIVE PINYIN TABLE */}
      {section === 'chart' && (
        <div className="space-y-4">
          {/* Selected Symbol Inspector */}
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/40 dark:to-slate-900 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl font-extrabold text-white shadow">
                  {selectedSymbol.symbol}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedSymbol.approxEnglish}
                    </span>
                    <span className="rounded-md bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                      {selectedSymbol.group.replace('-', ' ')}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {selectedSymbol.tip}
                  </p>
                </div>
              </div>
              <AudioButtons text={selectedSymbol.ttsChar} />
            </div>
          </div>

          {/* Initials */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Initials (声母 Shēngmǔ) — Tap to Listen
            </h2>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              23 consonant-like sounds that begin a Mandarin syllable.
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {PINYIN_INITIALS.map((item) => {
                const active = selectedSymbol.symbol === item.symbol;
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => playSymbol(item)}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition active:scale-95 ${
                      active
                        ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 hover:border-emerald-300'
                    }`}
                  >
                    <span className="text-base font-extrabold">{item.symbol}</span>
                    <span
                      className={`text-[10px] font-hanzi ${
                        active ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-400'
                      }`}
                    >
                      {item.ttsChar}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Finals */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Finals (韵母 Yùnmǔ) — Simple, Compound & Nasal
            </h2>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              24 vowel & nasal endings that carry the tone.
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {PINYIN_FINALS.map((item) => {
                const active = selectedSymbol.symbol === item.symbol;
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => playSymbol(item)}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition active:scale-95 ${
                      active
                        ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 hover:border-emerald-300'
                    }`}
                  >
                    <span className="text-base font-extrabold">{item.symbol}</span>
                    <span
                      className={`text-[10px] font-hanzi ${
                        active ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-400'
                      }`}
                    >
                      {item.ttsChar}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Essential Compound Syllables */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Core Compound Syllables Across All 4 Tones
            </h2>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              Tap any tone chip to hear how pitch changes the word.
            </p>
            <div className="space-y-2.5">
              {COMPOUND_SYLLABLES.map((syllable) => (
                <div
                  key={syllable.pinyin}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {syllable.tones.map((t) => (
                      <button
                        key={`${syllable.pinyin}-${t.tone}`}
                        type="button"
                        onClick={() => playHanzi(t.hanzi)}
                        className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-left hover:border-emerald-400 active:scale-[0.98] transition"
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {t.marked}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[95px]">
                            {t.meaning}
                          </div>
                        </div>
                        <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-hanzi">
                          {t.hanzi}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: 4 TONES + NEUTRAL TONE VISUAL GUIDE */}
      {section === 'tones' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TONE_CONTOURS.map((tone) => {
              const sample = activeFamily.items.find((i) => i.tone === tone.tone);
              return (
                <button
                  key={tone.tone}
                  type="button"
                  onClick={() => sample && playHanzi(sample.hanzi)}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left shadow-sm hover:border-emerald-400 active:scale-[0.99] transition"
                >
                  <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 p-2">
                    <svg viewBox="0 0 100 90" className="h-14 w-20">
                      <line x1="8" y1="16" x2="92" y2="16" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" />
                      <line x1="8" y1="48" x2="92" y2="48" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" />
                      <line x1="8" y1="80" x2="92" y2="80" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" />
                      <path
                        d={tone.svgPath}
                        fill="none"
                        stroke={tone.color}
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {tone.name}
                      </h3>
                      {sample && (
                        <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                          {sample.pinyin} ({sample.hanzi})
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                      {tone.pitchLabel}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {tone.description}
                    </p>
                    {sample && (
                      <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        Tap to hear: “{sample.meaning}”
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Family switcher */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Compare Tone Pairs Side-by-Side
              </h3>
              <div className="flex gap-1.5">
                {TONE_FAMILIES.map((fam, idx) => (
                  <button
                    key={fam.base}
                    type="button"
                    onClick={() => setSelectedFamilyIdx(idx)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      idx === selectedFamilyIdx
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {fam.base}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {activeFamily.items.map((item) => (
                <button
                  key={`${activeFamily.base}-${item.tone}`}
                  type="button"
                  onClick={() => playHanzi(item.hanzi)}
                  className="flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 hover:border-emerald-400 active:scale-95 transition"
                >
                  <span className="text-2xl font-bold text-slate-900 dark:text-white font-hanzi">
                    {item.hanzi}
                  </span>
                  <span className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {item.pinyin}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                    {item.meaning}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: TONE DISCRIMINATION DRILL */}
      {section === 'drill' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Tone Discrimination Ear Training
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Listen carefully and select the matching Pinyin tone. (+5 XP per correct answer)
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              Score: {drillScore.correct} / {drillScore.attempts}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-6 border border-slate-200/70 dark:border-slate-700/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Which tone did you hear?
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => playHanzi(currentDrill.hanzi)}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 active:scale-95 transition"
                aria-label="Play target audio"
              >
                <Volume2 className="h-7 w-7" />
              </button>
              <button
                type="button"
                onClick={() =>
                  speakChinese(currentDrill.hanzi, {
                    speed: 'slow',
                    voiceURI: settings.ttsVoiceURI,
                  })
                }
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                🐢 Slow 0.6x
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {drillOptions.map((opt) => {
              const chosen = selectedTone === opt.tone;
              const isTarget = opt.tone === currentDrill.targetTone;
              const revealed = selectedTone !== null;

              let btnClass =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400';
              if (revealed && isTarget) {
                btnClass =
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200';
              } else if (revealed && chosen && !isTarget) {
                btnClass =
                  'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200';
              }

              const contour = TONE_CONTOURS.find((c) => c.tone === opt.tone);

              return (
                <button
                  key={`${opt.tone}-${opt.pinyin}`}
                  type="button"
                  onClick={() => handleToneAnswer(opt.tone)}
                  className={`flex items-center justify-between rounded-xl border-2 p-3.5 text-left transition ${btnClass}`}
                >
                  <div>
                    <div className="text-lg font-extrabold">{opt.pinyin}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Tone {opt.tone} {revealed ? `• ${opt.hanzi} (${opt.meaning})` : ''}
                    </div>
                  </div>
                  {contour && (
                    <svg viewBox="0 0 100 90" className="h-9 w-11 shrink-0">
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

          {selectedTone !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="flex items-center gap-2">
                {selectedTone === currentDrill.targetTone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                )}
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {selectedTone === currentDrill.targetTone ? 'Correct! ' : 'Not quite — '}
                  <span className="font-hanzi text-base">{currentDrill.hanzi}</span> (
                  {currentDrill.pinyin}, Tone {currentDrill.targetTone}) = “{currentDrill.meaning}”
                </div>
              </div>
              <button
                type="button"
                onClick={nextDrill}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Next Syllable</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
