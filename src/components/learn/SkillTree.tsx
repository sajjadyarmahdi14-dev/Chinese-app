import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Compass,
  Layers,
  Lock,
  Play,
  Sparkles,
  Star,
  Target,
  Unlock,
} from 'lucide-react';
import {
  CURRICULUM_CATALOG,
  getAllLessons,
  getAvailableHSKLevels,
  getLessonsByHSKLevel,
  getUnitsByHSKLevel,
} from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import type { HSKLevel } from '../../types/curriculum';

const HSK_SECTION_META: Record<HSKLevel, { label: string; badge: string }> = {
  1: { label: 'HSK 1 — Foundation', badge: 'Units 1–5' },
  2: { label: 'HSK 2 — Elementary Conversations', badge: 'Units 6–10' },
  3: { label: 'HSK 3 — Intermediate Fluency', badge: 'Units 11–15' },
  4: { label: 'HSK 4 — Upper Intermediate', badge: 'Units 16–20' },
  5: { label: 'HSK 5 — Advanced Reading', badge: 'Units 21–25' },
  6: { label: 'HSK 6 — Mastery', badge: 'Units 26–30' },
  7: { label: 'HSK 7 — Advanced Academic & Professional', badge: 'Units 31–35' },
  8: { label: 'HSK 8 — Specialized Policy & Critique', badge: 'Units 36–40' },
  9: { label: 'HSK 9 — Scholarly Mastery', badge: 'Units 41–45' },
};

export const SkillTree: React.FC = () => {
  const {
    stats,
    lessonProgress,
    openLesson,
    openPinyinLab,
  } = useApp();

  const availableLevels = getAvailableHSKLevels();
  const [selectedLevel, setSelectedLevel] = useState<'all' | HSKLevel>('all');

  const allLessons = getAllLessons();
  const completedCount = allLessons.filter((l) => lessonProgress[l.id]?.completed).length;
  const dailyPct = Math.min(100, Math.round((stats.todayXp / Math.max(1, stats.dailyGoalXp)) * 100));

  // Determine the next recommended lesson (first incomplete lesson)
  const nextRecommendedId =
    allLessons.find((l) => !lessonProgress[l.id]?.completed)?.id ?? allLessons[0]?.id;

  const visibleLevels =
    selectedLevel === 'all'
      ? availableLevels
      : availableLevels.filter((lvl) => lvl === selectedLevel);

  const lockedMilestones = CURRICULUM_CATALOG.milestones.filter((m) => m.locked);
  const unlockedMilestones = CURRICULUM_CATALOG.milestones.filter((m) => !m.locked);

  return (
    <div className="space-y-5">
      {/* Daily Goal & Progress Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Daily Goal: {stats.todayXp} / {stats.dailyGoalXp} XP
            </span>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {completedCount}/{allLessons.length} Lessons (HSK 1–{availableLevels[availableLevels.length - 1] ?? 1})
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
            style={{ width: `${dailyPct}%` }}
          />
        </div>
      </div>

      {/* Module 0: Pinyin & Tones Mastery Lab (Always Unlocked) */}
      <button
        type="button"
        onClick={openPinyinLab}
        className="w-full rounded-2xl border-2 border-emerald-300 dark:border-emerald-700/70 bg-gradient-to-r from-emerald-600 to-teal-600 p-4 text-left text-white shadow-md hover:brightness-105 active:scale-[0.99] transition"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
              <Sparkles className="h-3 w-3" />
              Module 0 • Always Unlocked
            </span>
            <h2 className="text-lg font-extrabold">Pinyin & Tones Mastery Lab</h2>
            <p className="text-xs text-emerald-50">
              Interactive initials/finals table, 4 tones + neutral pitch contours & ear training
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <ChevronRight className="h-6 w-6" />
          </div>
        </div>
      </button>

      {/* HSK Level Filter Bar */}
      {availableLevels.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedLevel('all')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
              selectedLevel === 'all'
                ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>All Levels ({allLessons.length})</span>
          </button>

          {availableLevels.map((lvl) => {
            const lvlLessons = getLessonsByHSKLevel(lvl);
            const lvlDone = lvlLessons.filter((l) => lessonProgress[l.id]?.completed).length;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  selectedLevel === lvl
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                }`}
              >
                <span>HSK {lvl}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    selectedLevel === lvl
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {lvlDone}/{lvlLessons.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Vertical Skill Tree — Grouped by HSK Level */}
      <div className="space-y-8">
        {visibleLevels.map((level) => {
          const levelUnits = getUnitsByHSKLevel(level);
          const levelLessons = getLessonsByHSKLevel(level);
          const levelCompleted = levelLessons.filter(
            (l) => lessonProgress[l.id]?.completed
          ).length;
          const meta = HSK_SECTION_META[level];
          const milestoneInfo = unlockedMilestones.find((m) => m.hskLevel === level);

          return (
            <div key={level} className="space-y-4">
              {/* HSK Level Checkpoint Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                      {level > 1 && <Unlock className="h-2.5 w-2.5" />}
                      HSK {level}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {meta?.badge ?? `${levelUnits.length} Units`}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {milestoneInfo?.title ?? meta?.label ?? `HSK ${level}`}
                  </h2>
                  {milestoneInfo?.subtitle && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {milestoneInfo.subtitle}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  {levelCompleted} / {levelLessons.length} Complete
                </div>
              </div>

              {/* Units inside this HSK Level */}
              <div className="space-y-6">
                {levelUnits.map((unit) => {
                  const unitCompleted = unit.lessons.every(
                    (l) => lessonProgress[l.id]?.completed
                  );

                  return (
                    <section
                      key={unit.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm"
                    >
                      {/* Unit Banner */}
                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-2xl">
                            {unit.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                HSK {unit.hskLevel} • Unit {unit.unitNumber}
                              </span>
                              {unitCompleted && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                  <Star className="h-2.5 w-2.5 fill-current" />
                                  Mastered
                                </span>
                              )}
                            </div>
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                              {unit.title}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {unit.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Winding Vertical Lesson Nodes */}
                      <div className="relative space-y-3 pl-4 before:absolute before:left-[23px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                        {unit.lessons.map((lesson) => {
                          const prog = lessonProgress[lesson.id];
                          const isDone = Boolean(prog?.completed);
                          const isRecommended = lesson.id === nextRecommendedId;

                          return (
                            <div key={lesson.id} className="relative flex items-center gap-3.5 pl-6">
                              {/* Timeline Node Marker */}
                              <div
                                className={`absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold z-10 ${
                                  isDone
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : isRecommended
                                      ? 'border-emerald-500 bg-white dark:bg-slate-900 text-emerald-600 animate-pulse-gentle shadow-sm'
                                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <span>{lesson.order}</span>
                                )}
                              </div>

                              {/* Lesson Card */}
                              <button
                                type="button"
                                onClick={() => openLesson(lesson.id)}
                                className={`flex flex-1 items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                                  isRecommended
                                    ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-xs'
                                    : isDone
                                      ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-emerald-300'
                                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                                      {lesson.title}
                                    </span>
                                    {isRecommended && (
                                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                        Up Next
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                    {lesson.description}
                                  </p>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                                    <span>{lesson.vocabulary.length} words</span>
                                    <span>•</span>
                                    <span>{lesson.characters.length} Hanzi</span>
                                    <span>•</span>
                                    <span>+{lesson.xpReward} XP</span>
                                    {prog && (
                                      <>
                                        <span>•</span>
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                          Best: {prog.bestAccuracy}%
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                    isDone
                                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-emerald-600 text-white'
                                  }`}
                                >
                                  <Play className="h-4 w-4 fill-current" />
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Future Locked Roadmap Milestones (HSK 3 – HSK 6) */}
      {lockedMilestones.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 px-1">
            <Compass className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              HSK {lockedMilestones[0].hskLevel} – HSK {lockedMilestones[lockedMilestones.length - 1].hskLevel} Expansion Roadmap
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lockedMilestones.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 p-4 opacity-85"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    HSK {m.hskLevel} • {m.wordTarget} words
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Locked Milestone
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">
                  {m.title}
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{m.subtitle}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {m.topics.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-white/80 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
