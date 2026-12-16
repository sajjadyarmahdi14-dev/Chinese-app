import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  GRAMMAR_GUIDES,
  type GrammarCategory,
  type GrammarGuide,
} from '../../data/grammarGuides';
import {
  loadBookmarkedGrammarIds,
  toggleBookmarkedGrammarId,
} from '../../db/storage';
import { playTapSound } from '../../services/soundService';
import { speakPodcastSegment, stopSpeaking } from '../../services/ttsService';
import { AudioButtons } from '../common/AudioButtons';
import { Mascot } from '../common/Mascot';

const HSK_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All HSK' },
  { id: '1', label: 'HSK 1' },
  { id: '2', label: 'HSK 2' },
  { id: '3', label: 'HSK 3' },
  { id: '4', label: 'HSK 4' },
  { id: '5-6', label: 'HSK 5–6' },
  { id: 'saved', label: 'Saved ★' },
];

const CATEGORIES: ('All' | GrammarCategory)[] = [
  'All',
  'Core Basics',
  'Particles & Aspect',
  'Comparisons & Logic',
  'Sentence Patterns',
];

const PODCAST_SPEEDS = [0.75, 1.0, 1.25, 1.5] as const;

interface GrammarNotebookProps {
  initialGuideId?: string | null;
  onConsumeInitialGuide?: () => void;
  onDetailActiveChange?: (active: boolean) => void;
}

export const GrammarNotebook: React.FC<GrammarNotebookProps> = ({
  initialGuideId,
  onConsumeInitialGuide,
  onDetailActiveChange,
}) => {
  const { settings } = useApp();

  const [query, setQuery] = useState('');
  const [hskFilter, setHskFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<'All' | GrammarCategory>('All');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    loadBookmarkedGrammarIds()
  );

  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [showPinyin, setShowPinyin] = useState(settings.pinyinMode === 'both');

  // Podcast Audio Player State
  const [isPlayingPodcast, setIsPlayingPodcast] = useState(false);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  const podcastRunIdRef = useRef(0);
  const speedRef = useRef(1.0);
  speedRef.current = playbackSpeed;

  // Handle deep-linking directly from LessonRunner "Grammar Note" button
  useEffect(() => {
    if (initialGuideId) {
      const exists = GRAMMAR_GUIDES.some((g) => g.id === initialGuideId);
      if (exists) {
        setActiveGuideId(initialGuideId);
      }
      onConsumeInitialGuide?.();
    }
  }, [initialGuideId, onConsumeInitialGuide]);

  const activeGuide: GrammarGuide | null = useMemo(
    () => GRAMMAR_GUIDES.find((g) => g.id === activeGuideId) ?? null,
    [activeGuideId]
  );

  useEffect(() => {
    onDetailActiveChange?.(Boolean(activeGuide));
  }, [activeGuide, onDetailActiveChange]);

  // Stop active podcast cleanly when leaving a guide or unmounting
  const stopPodcastPlayback = useCallback(() => {
    podcastRunIdRef.current += 1;
    setIsPlayingPodcast(false);
    stopSpeaking();
  }, []);

  useEffect(() => {
    stopPodcastPlayback();
    setSegmentIndex(0);
  }, [activeGuideId, stopPodcastPlayback]);

  useEffect(() => {
    return () => {
      stopPodcastPlayback();
      onDetailActiveChange?.(false);
    };
  }, [stopPodcastPlayback, onDetailActiveChange]);

  const runPodcastFromIndex = useCallback(
    async (guide: GrammarGuide, startIdx: number) => {
      const runId = ++podcastRunIdRef.current;
      setIsPlayingPodcast(true);

      for (let i = startIdx; i < guide.audioScript.length; i++) {
        if (podcastRunIdRef.current !== runId) return;
        setSegmentIndex(i);
        const seg = guide.audioScript[i];
        const res = await speakPodcastSegment(seg.text, seg.lang, speedRef.current);
        if (podcastRunIdRef.current !== runId || res.cancelled) return;
        await new Promise((r) => setTimeout(r, 180));
      }

      if (podcastRunIdRef.current === runId) {
        setIsPlayingPodcast(false);
        setSegmentIndex(0);
      }
    },
    []
  );

  const handleTogglePodcastPlay = () => {
    if (!activeGuide) return;
    if (isPlayingPodcast) {
      stopPodcastPlayback();
    } else {
      void runPodcastFromIndex(activeGuide, segmentIndex);
    }
  };

  const handleSkipSegment = (delta: number) => {
    if (!activeGuide) return;
    playTapSound();
    const maxIdx = activeGuide.audioScript.length - 1;
    const targetIdx = Math.max(0, Math.min(maxIdx, segmentIndex + delta));
    setSegmentIndex(targetIdx);
    if (isPlayingPodcast) {
      void runPodcastFromIndex(activeGuide, targetIdx);
    }
  };

  const handleCycleSpeed = () => {
    playTapSound();
    const curIdx = PODCAST_SPEEDS.indexOf(
      playbackSpeed as (typeof PODCAST_SPEEDS)[number]
    );
    const nextSpeed = PODCAST_SPEEDS[(curIdx + 1) % PODCAST_SPEEDS.length];
    speedRef.current = nextSpeed;
    setPlaybackSpeed(nextSpeed);
    if (isPlayingPodcast && activeGuide) {
      void runPodcastFromIndex(activeGuide, segmentIndex);
    }
  };

  const handleToggleBookmark = (guideId: string) => {
    playTapSound();
    setBookmarkedIds(toggleBookmarkedGrammarId(guideId));
  };

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_GUIDES.filter((g) => {
      if (hskFilter === 'saved' && !bookmarkedIds.includes(g.id)) return false;
      if (hskFilter === '5-6' && g.hskLevel < 5) return false;
      if (
        hskFilter !== 'all' &&
        hskFilter !== 'saved' &&
        hskFilter !== '5-6' &&
        String(g.hskLevel) !== hskFilter
      ) {
        return false;
      }
      if (catFilter !== 'All' && g.category !== catFilter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.hanziPattern.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.whenToUse.summary.toLowerCase().includes(q) ||
        g.matchPatterns.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [query, hskFilter, catFilter, bookmarkedIds]);

  // ============================================================================
  // GUIDE DETAIL VIEW + STICKY PODCAST AUDIO PLAYER
  // ============================================================================
  if (activeGuide) {
    const isSaved = bookmarkedIds.includes(activeGuide.id);
    const activeSeg =
      activeGuide.audioScript[segmentIndex] ?? activeGuide.audioScript[0];
    const progressPct = Math.round(
      ((segmentIndex + 1) / Math.max(1, activeGuide.audioScript.length)) * 100
    );

    return (
      <div className="space-y-4 pb-44">
        {/* Top Navigation Card */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                stopPodcastPlayback();
                setActiveGuideId(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Grammar Guides ({GRAMMAR_GUIDES.length})</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPinyin((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                  showPinyin
                    ? 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>Pinyin</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleBookmark(activeGuide.id)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                  isSaved
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-amber-300'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-400 text-amber-500' : ''}`}
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl">{activeGuide.emoji}</span>
              <span className="rounded-lg bg-indigo-100 dark:bg-indigo-950/60 px-2 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                HSK {activeGuide.hskLevel}
              </span>
              <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {activeGuide.category}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {activeGuide.title}
            </h2>
            <div className="inline-block rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 font-mono text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-300 font-hanzi">
              {activeGuide.hanziPattern}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {activeGuide.subtitle}
            </p>
          </div>
        </div>

        {/* 🟢 CALLOUT 1: WHEN TO USE (Formula + Highlighted Examples) */}
        <div className="rounded-3xl border-2 border-emerald-300/80 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50/80 to-teal-50/40 dark:from-emerald-950/30 dark:to-slate-900 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-black uppercase tracking-wide">
              When To Use
            </h3>
          </div>

          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
            {activeGuide.whenToUse.summary}
          </p>

          {/* Formula Pills */}
          <div className="flex flex-wrap gap-2">
            {activeGuide.whenToUse.formulas.map((formula, idx) => (
              <span
                key={idx}
                className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300 shadow-2xs font-hanzi"
              >
                {formula}
              </span>
            ))}
          </div>

          {/* Interactive Examples */}
          <div className="space-y-2.5">
            {activeGuide.whenToUse.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base sm:text-lg font-extrabold font-hanzi text-slate-900 dark:text-white">
                      {ex.hanzi}
                    </span>
                    {ex.highlightTag && (
                      <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/70 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        {ex.highlightTag}
                      </span>
                    )}
                  </div>
                  {showPinyin && (
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {ex.pinyin}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">{ex.english}</p>
                </div>
                <AudioButtons text={ex.hanzi} compact />
              </div>
            ))}
          </div>
        </div>

        {/* 🔴 CALLOUT 2: WHEN NOT TO USE / COMMON TRAPS */}
        <div className="rounded-3xl border-2 border-rose-300/80 dark:border-rose-800/70 bg-gradient-to-br from-rose-50/80 to-orange-50/30 dark:from-rose-950/25 dark:to-slate-900 p-5 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
            <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-black uppercase tracking-wide">
              Common Trap: {activeGuide.commonTrap.title}
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {activeGuide.commonTrap.explanation}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Wrong Example */}
            <div className="rounded-2xl border-2 border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-3.5 space-y-1">
              <div className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <XCircle className="h-3.5 w-3.5" />
                <span>Avoid Saying</span>
              </div>
              <p className="text-base font-bold font-hanzi text-rose-800 dark:text-rose-300 line-through decoration-rose-400/80">
                {activeGuide.commonTrap.wrong.hanzi}
              </p>
              {showPinyin && (
                <p className="text-xs text-rose-500">{activeGuide.commonTrap.wrong.pinyin}</p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeGuide.commonTrap.wrong.english}
              </p>
            </div>

            {/* Right Example */}
            <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800/60 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Natural Fix</span>
                </span>
                <AudioButtons text={activeGuide.commonTrap.right.hanzi} compact />
              </div>
              <p className="text-base font-extrabold font-hanzi text-slate-900 dark:text-white">
                {activeGuide.commonTrap.right.hanzi}
              </p>
              {showPinyin && (
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {activeGuide.commonTrap.right.pinyin}
                </p>
              )}
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {activeGuide.commonTrap.right.english}
              </p>
            </div>
          </div>
        </div>

        {/* 💡 CALLOUT 3: TEACHER'S NOTE + BAO COMMENTARY */}
        <div className="rounded-3xl border-2 border-amber-300/80 dark:border-amber-800/60 bg-gradient-to-br from-amber-50/80 to-yellow-50/40 dark:from-amber-950/25 dark:to-slate-900 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
            <Lightbulb className="h-5 w-5 text-amber-500 shrink-0" />
            <h3 className="text-sm sm:text-base font-black uppercase tracking-wide">
              Teacher’s Note & Memory Hook
            </h3>
          </div>

          <Mascot
            mood="happy"
            size="sm"
            speechBubble={activeGuide.teacherNote}
            speechSubtext="Bao • Grammar Coach"
          />
        </div>

        {/* Interactive Script Timeline Preview */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              <Headphones className="h-3.5 w-3.5 text-emerald-500" />
              Audio Explainer Segments (Tap any segment to jump)
            </span>
            <span>
              {segmentIndex + 1} / {activeGuide.audioScript.length}
            </span>
          </div>

          <div className="space-y-1.5">
            {activeGuide.audioScript.map((seg, idx) => {
              const active = idx === segmentIndex;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setSegmentIndex(idx);
                    void runPodcastFromIndex(activeGuide, idx);
                  }}
                  className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition flex items-start justify-between gap-2 ${
                    active
                      ? 'border-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40 text-slate-900 dark:text-white font-semibold'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        seg.lang === 'zh-CN'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                      }`}
                    >
                      {seg.lang === 'zh-CN' ? '中文' : 'Teacher'}
                    </span>
                    <span className={seg.lang === 'zh-CN' ? 'font-hanzi font-bold' : ''}>
                      {seg.text}
                    </span>
                  </div>
                  {active && isPlayingPodcast && (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-500 animate-pulse mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Podcast Audio Explainer Player Bar */}
        <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto max-w-3xl px-3">
          <div className="rounded-3xl border-2 border-emerald-400/70 dark:border-emerald-700 bg-slate-900 dark:bg-slate-900 text-white p-3.5 shadow-2xl space-y-2.5">
            {/* Now Playing Segment Title + Speed */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Headphones className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                      Podcast Explainer • {activeSeg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 truncate font-medium">
                    {activeSeg.text}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCycleSpeed}
                title="Change playback speed"
                className="shrink-0 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-xs font-black text-amber-300 transition"
              >
                {playbackSpeed}x
              </button>
            </div>

            {/* Interactive Segmented Progress Bar */}
            <div className="flex items-center gap-1.5">
              {activeGuide.audioScript.map((seg, idx) => (
                <button
                  key={seg.id}
                  type="button"
                  aria-label={`Jump to segment ${idx + 1}: ${seg.label}`}
                  onClick={() => {
                    playTapSound();
                    setSegmentIndex(idx);
                    if (isPlayingPodcast) {
                      void runPodcastFromIndex(activeGuide, idx);
                    }
                  }}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    idx < segmentIndex
                      ? 'bg-emerald-500'
                      : idx === segmentIndex
                        ? 'bg-amber-400 scale-y-125'
                        : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                />
              ))}
              <span className="ml-1 text-[10px] font-bold text-slate-400 tabular-nums">
                {progressPct}%
              </span>
            </div>

            {/* Playback Controls (-15s / Play-Pause / +15s) */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => handleSkipSegment(-1)}
                disabled={segmentIndex === 0}
                title="Previous segment (-15s)"
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800 disabled:opacity-35 transition"
              >
                <RotateCcw className="h-4 w-4" />
                <span>-15s</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePodcastPlay}
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25 transition"
                aria-label={isPlayingPodcast ? 'Pause podcast' : 'Play podcast'}
              >
                {isPlayingPodcast ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSkipSegment(1)}
                disabled={segmentIndex >= activeGuide.audioScript.length - 1}
                title="Next segment (+15s)"
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800 disabled:opacity-35 transition"
              >
                <span>+15s</span>
                <RotateCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // GRAMMAR NOTEBOOK LIBRARY INDEX VIEW
  // ============================================================================
  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-[230px]">
            <Mascot
              mood="thinking"
              size="sm"
              speechBubble="Teacher's Grammar Notebook!"
              speechSubtext={`${GRAMMAR_GUIDES.length} visual HSK 1–6 guides with ❌ vs ✅ trap fixes & podcast-style audio explainers.`}
            />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
            <NotebookPen className="h-3.5 w-3.5" />
            <span>{GRAMMAR_GUIDES.length} Guides • Audio Ready</span>
          </span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search grammar ('了', '把', 'comparison', 'de')..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* HSK Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {HSK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                playTapSound();
                setHskFilter(f.id);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                hskFilter === f.id
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              {f.label}
              {f.id === 'saved' && bookmarkedIds.length > 0
                ? ` (${bookmarkedIds.length})`
                : ''}
            </button>
          ))}
        </div>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                playTapSound();
                setCatFilter(cat);
              }}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                catFilter === cat
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grammar Cards Grid */}
      {filteredGuides.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No grammar guides match that filter yet. Try clearing search or choosing "All HSK".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredGuides.map((guide) => {
            const isSaved = bookmarkedIds.includes(guide.id);
            return (
              <div
                key={guide.id}
                onClick={() => {
                  playTapSound();
                  setActiveGuideId(guide.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    playTapSound();
                    setActiveGuideId(guide.id);
                  }
                }}
                className="group cursor-pointer rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-700 transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xl">{guide.emoji}</span>
                      <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:text-indigo-300">
                        HSK {guide.hskLevel}
                      </span>
                      <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                        <Headphones className="h-2.5 w-2.5" />
                        Podcast
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleBookmark(guide.id);
                      }}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark grammar guide'}
                      className="rounded-lg p-1 text-slate-400 hover:text-amber-500 transition"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isSaved ? 'fill-amber-400 text-amber-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                      {guide.title}
                    </h3>
                    <div className="mt-1 inline-block rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-extrabold font-hanzi text-emerald-700 dark:text-emerald-300">
                      {guide.hanziPattern}
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {guide.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="font-semibold text-slate-400">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition">
                    <span>Open Note & Audio</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
