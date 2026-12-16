import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  GRADED_NOVELS,
  getChapterHanziCount,
  getNovelHanziCount,
  type NovelBand,
} from '../../data/novelsData';
import { loadCompletedNovelChapters } from '../../db/storage';
import { playTapSound } from '../../services/soundService';
import { Mascot } from '../common/Mascot';
import { NovelReader } from './NovelReader';

const BANDS: ('All' | NovelBand)[] = [
  'All',
  'Beginner (HSK 1–2)',
  'Intermediate (HSK 3–4)',
  'Advanced (HSK 5–6)',
];

interface NovelsHubProps {
  onReaderActiveChange?: (active: boolean) => void;
}

export const NovelsHub: React.FC<NovelsHubProps> = ({ onReaderActiveChange }) => {
  const [selectedBand, setSelectedBand] = useState<'All' | NovelBand>('All');
  const [expandedNovelId, setExpandedNovelId] = useState<string>(GRADED_NOVELS[0].id);
  const [freeReadMode, setFreeReadMode] = useState(false);

  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    loadCompletedNovelChapters()
  );

  const [activeTarget, setActiveTarget] = useState<{
    novelId: string;
    chapterIdx: number;
  } | null>(null);

  useEffect(() => {
    onReaderActiveChange?.(Boolean(activeTarget));
  }, [activeTarget, onReaderActiveChange]);

  useEffect(() => {
    return () => {
      onReaderActiveChange?.(false);
    };
  }, [onReaderActiveChange]);

  const totalChaptersCount = useMemo(
    () => GRADED_NOVELS.reduce((sum, n) => sum + n.chapters.length, 0),
    []
  );

  const activeNovel = useMemo(
    () => GRADED_NOVELS.find((n) => n.id === activeTarget?.novelId) ?? null,
    [activeTarget]
  );

  const activeChapter =
    activeNovel && activeTarget ? activeNovel.chapters[activeTarget.chapterIdx] : null;

  const visibleNovels = useMemo(() => {
    if (selectedBand === 'All') return GRADED_NOVELS;
    return GRADED_NOVELS.filter((n) => n.band === selectedBand);
  }, [selectedBand]);

  if (activeNovel && activeChapter && activeTarget) {
    return (
      <NovelReader
        novel={activeNovel}
        chapter={activeChapter}
        chapterIndex={activeTarget.chapterIdx}
        completedChapterIds={completedChapters}
        onBack={() => {
          setActiveTarget(null);
          setCompletedChapters(loadCompletedNovelChapters());
        }}
        onNavigateChapter={(nextIdx) =>
          setActiveTarget({ novelId: activeNovel.id, chapterIdx: nextIdx })
        }
        onChapterCompleted={(chapterId) =>
          setCompletedChapters((prev) =>
            prev.includes(chapterId) ? prev : [...prev, chapterId]
          )
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-[230px]">
            <Mascot
              mood="happy"
              size="sm"
              speechBubble="Serialized Graded Novels!"
              speechSubtext="Read connected multi-chapter stories, tap any character to look it up, and pass chapter quizzes."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/40 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {completedChapters.length} / {totalChaptersCount} Chapters
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                setFreeReadMode((v) => !v);
              }}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold transition ${
                freeReadMode
                  ? 'border-amber-400 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
              title="Toggle unlocking all chapters immediately"
            >
              {freeReadMode ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>{freeReadMode ? 'All Unlocked' : 'Unlock Any'}</span>
            </button>
          </div>
        </div>

        {/* Band Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {BANDS.map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => {
                playTapSound();
                setSelectedBand(band);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                selectedBand === band
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              {band}
            </button>
          ))}
        </div>
      </div>

      {/* Book Cover Cards & Serialized Chapters */}
      <div className="space-y-4">
        {visibleNovels.map((novel) => {
          const totalChars = getNovelHanziCount(novel);
          const totalMins = novel.chapters.reduce((s, c) => s + c.readTimeMin, 0);
          const doneCount = novel.chapters.filter((c) =>
            completedChapters.includes(c.id)
          ).length;
          const nextUnreadIdx = Math.max(
            0,
            novel.chapters.findIndex((c) => !completedChapters.includes(c.id))
          );
          const isExpanded = expandedNovelId === novel.id;

          return (
            <div
              key={novel.id}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
            >
              {/* Styled Book Cover Row */}
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                {/* Illustrated Book Cover */}
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setActiveTarget({ novelId: novel.id, chapterIdx: nextUnreadIdx });
                  }}
                  className={`relative w-full sm:w-36 h-40 shrink-0 rounded-2xl bg-gradient-to-br ${novel.coverGradient} p-3 text-left text-white shadow-md hover:brightness-105 transition flex flex-col justify-between overflow-hidden`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${novel.spineColor} opacity-80`} />
                  <div className="pl-2 flex items-center justify-between">
                    <span className="rounded-md bg-white/25 px-1.5 py-0.5 text-[10px] font-extrabold">
                      {novel.hskLabel}
                    </span>
                    <span className="text-2xl">{novel.coverEmoji}</span>
                  </div>
                  <div className="pl-2 space-y-0.5">
                    <div className="text-base font-black font-hanzi leading-tight">
                      {novel.title}
                    </div>
                    <div className="text-[11px] text-white/85 font-semibold leading-tight">
                      {novel.englishTitle}
                    </div>
                    <div className="text-[10px] text-white/75">
                      {novel.seasonLabel} • {novel.chapters.length} Ch.
                    </div>
                  </div>
                </button>

                {/* Synopsis & Quick Actions */}
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {novel.genre}
                      </span>
                      <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                        Ch. {Math.min(doneCount + 1, novel.chapters.length)} / {novel.chapters.length} •{' '}
                        {doneCount === novel.chapters.length ? 'Season Done ✓' : `${doneCount} completed`}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {novel.title} — {novel.englishTitle}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {novel.synopsis}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-0.5">
                      <span>{totalChars.toLocaleString()} Hanzi chars</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />~{totalMins} min total
                      </span>
                      <span>{novel.chapters.length} connected chapters</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTapSound();
                        setActiveTarget({ novelId: novel.id, chapterIdx: nextUnreadIdx });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 px-4 py-2 text-xs font-extrabold text-white transition"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>
                        {doneCount > 0 && doneCount < novel.chapters.length
                          ? `Continue Ch. ${nextUnreadIdx + 1}`
                          : doneCount === novel.chapters.length
                            ? 'Read Again from Ch. 1'
                            : 'Start Chapter 1'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTapSound();
                        setExpandedNovelId((cur) => (cur === novel.id ? '' : novel.id));
                      }}
                      className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
                    >
                      <span>{isExpanded ? 'Hide Chapters' : `Browse ${novel.chapters.length} Chapters`}</span>
                      <ChevronRight
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Serialized Chapters Drawer */}
              {isExpanded && (
                <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2">
                  {novel.chapters.map((ch, idx) => {
                    const isDone = completedChapters.includes(ch.id);
                    const prevDone =
                      idx === 0 || completedChapters.includes(novel.chapters[idx - 1].id);
                    const unlocked = freeReadMode || isDone || prevDone;
                    const chChars = getChapterHanziCount(ch);

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          playTapSound();
                          setActiveTarget({ novelId: novel.id, chapterIdx: idx });
                        }}
                        className={`w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition ${
                          unlocked
                            ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400'
                            : 'border-slate-200/70 dark:border-slate-800/60 bg-slate-100/70 dark:bg-slate-900/40 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                              Ch. {ch.chapterNumber}
                            </span>
                            <span className="text-sm font-extrabold font-hanzi text-slate-900 dark:text-white">
                              {ch.title}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {ch.englishTitle}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {ch.teaser}
                          </p>
                          <div className="flex items-center gap-3 text-[11px] text-slate-400">
                            <span>{chChars} chars</span>
                            <span>~{ch.readTimeMin} min</span>
                            <span className="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400">
                              <Sparkles className="h-3 w-3" />+{ch.xpReward} XP
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Read
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white">
                              Read <ChevronRight className="h-3 w-3" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-500">
                              <Lock className="h-3 w-3" />
                              Ch. {ch.chapterNumber - 1}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
