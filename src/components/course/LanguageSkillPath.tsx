import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Flame,
  Layers,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  Star,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageFlag } from '../common/LanguageFlag';
import { getCourseForPair, getLanguagePack, getPairKey } from '../../data/languages/registry';
import { playTapSound } from '../../services/soundService';
import type { CourseUnit } from '../../data/languages/types';
import { JellyMascot } from '../common/JellyMascot';
import { DailyQuestsCard } from '../common/DailyQuestsCard';
import { UnitGuideSheet } from './UnitGuideSheet';

const THEME_STYLES: Record<
  CourseUnit['colorTheme'],
  {
    banner: string;
    node: string;
    nodeBorder: string;
    pill: string;
  }
> = {
  emerald: {
    banner: 'from-emerald-500 to-teal-600 border-emerald-700',
    node: 'bg-emerald-500 hover:bg-emerald-400',
    nodeBorder: 'border-emerald-700',
    pill: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  sky: {
    banner: 'from-sky-500 to-blue-600 border-blue-700',
    node: 'bg-sky-500 hover:bg-sky-400',
    nodeBorder: 'border-sky-700',
    pill: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  },
  violet: {
    banner: 'from-violet-500 to-purple-600 border-purple-700',
    node: 'bg-violet-500 hover:bg-violet-400',
    nodeBorder: 'border-violet-700',
    pill: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  },
  amber: {
    banner: 'from-amber-500 to-orange-500 border-orange-700',
    node: 'bg-amber-500 hover:bg-amber-400',
    nodeBorder: 'border-orange-700',
    pill: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  rose: {
    banner: 'from-rose-500 to-pink-600 border-rose-700',
    node: 'bg-rose-500 hover:bg-rose-400',
    nodeBorder: 'border-rose-700',
    pill: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
};

function getSCurveOffset(idx: number, isRTL: boolean): number {
  const pattern = [0, 48, 64, 24, -44, -64, -24, 0];
  const val = pattern[idx % pattern.length];
  return isRTL ? -val : val;
}

export const LanguageSkillPath: React.FC = () => {
  const {
    nativeLang,
    targetLang,
    isRTL,
    t,
    stats,
    settings,
    updateSettings,
    courseProgress,
    openCourseLesson,
    setLearnView,
    openPinyinLab,
    setActiveTab,
    resumeState,
    recordActiveUnit,
  } = useApp();

  const course = getCourseForPair(nativeLang, targetLang);
  const nativePack = getLanguagePack(nativeLang);
  const targetPack = getLanguagePack(targetLang);
  const pairKey = getPairKey(nativeLang, targetLang);
  const [guideModalUnit, setGuideModalUnit] = useState<CourseUnit | null>(null);

  const flatLessons = course.units.flatMap((u) => u.lessons);
  const completedSet = new Set(
    flatLessons
      .filter((l) => courseProgress[`${pairKey}::${l.id}`]?.completed)
      .map((l) => l.id)
  );
  const firstUncompletedId = flatLessons.find((l) => !completedSet.has(l.id))?.id ?? null;

  const dailyPct = Math.min(100, Math.round((stats.todayXp / Math.max(1, stats.dailyGoalXp)) * 100));

  useEffect(() => {
    const savedUnitId = resumeState.lastActiveUnitByPair[pairKey];
    const targetNodeId = firstUncompletedId
      ? `course-node-${firstUncompletedId}`
      : savedUnitId
        ? `course-unit-${savedUnitId}`
        : null;
    if (!targetNodeId || completedSet.size === 0) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(targetNodeId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 180);
    return () => clearTimeout(timer);
  }, [pairKey]);

  const scrollToUnit = (unitId: string) => {
    playTapSound();
    recordActiveUnit(unitId);
    const el = document.getElementById(`course-unit-${unitId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  let globalNodeIdx = 0;

  return (
    <div className="space-y-5">
      {/* Top Course Hero & Daily Goal Bar */}
      <div className="duo-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <JellyMascot mood="happy" size={58} />
            <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#58cc02]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#46a302] dark:text-[#7ee834]">
              <LanguageFlag code={nativePack.id} size="xs" />
              <span>{isRTL ? '←' : '→'}</span>
              <LanguageFlag code={targetPack.id} size="xs" />
              <span>{course.units.length} {nativeLang === 'en' && course.units.length !== 1 ? `${t.unitLabel}s` : t.unitLabel}</span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {course.title}
            </h1>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{course.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio SFX Mute Toggle */}
            <button
              type="button"
              onClick={() => {
                updateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled });
              }}
              aria-label={settings.soundEffectsEnabled ? t.soundOn : t.soundOff}
              title={settings.soundEffectsEnabled ? t.soundOn : t.soundOff}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:border-emerald-400 transition"
            >
              {settings.soundEffectsEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {targetLang === 'zh' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    openPinyinLab();
                  }}
                  className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 hover:border-amber-400 transition"
                >
                  Pinyin Lab
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setActiveTab('characters');
                  }}
                  className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:border-emerald-400 transition"
                >
                  {nativeLang === 'fa' ? '✍️ نوشتن هانزی' : nativeLang === 'zh' ? '✍️ 汉字书写' : '✍️ Write Hanzi'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setLearnView('hsk');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 px-3 py-2 text-xs font-bold text-white dark:text-slate-900 hover:opacity-90 transition"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{t.switchToHsk}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Daily Goal & Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                <Target className="h-3.5 w-3.5 text-emerald-500" />
                {t.dailyGoal}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {stats.todayXp} / {stats.dailyGoalXp} XP ({dailyPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-around rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3">
            <div className="flex items-center gap-1.5 text-rose-500 font-extrabold text-sm">
              <Flame className="h-4 w-4 fill-current" />
              <span>{stats.streakDays}</span>
            </div>
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center gap-1.5 text-amber-500 font-extrabold text-sm">
              <Sparkles className="h-4 w-4" />
              <span>{stats.xp}</span>
            </div>
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
              <Crown className="h-4 w-4" />
              <span>{completedSet.size}/{flatLessons.length}</span>
            </div>
          </div>
        </div>

        {/* Full-width Daily Quests Card stacked cleanly above Jump-to-Unit strip */}
        <div className="w-full min-w-0">
          <DailyQuestsCard compact />
        </div>

        {/* Quick Jump-to-Unit Pills */}
        {course.units.length > 1 && (
          <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="shrink-0 text-[11px] font-bold text-slate-400 px-1">
              {t.jumpToUnit}:
            </span>
            {course.units.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => scrollToUnit(u.id)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
              >
                <span>{u.emoji}</span>
                <span>{idx + 1}. {u.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Winding Skill Path Units */}
      <div className="space-y-8 pb-6">
        {course.units.map((unit, unitIdx) => {
          const style = THEME_STYLES[unit.colorTheme];
          return (
            <section
              key={unit.id}
              id={`course-unit-${unit.id}`}
              className="scroll-mt-20 space-y-5"
            >
              {/* Unit Banner */}
              <div
                className={`rounded-3xl border-b-[6px] bg-gradient-to-r ${style.banner} p-4 sm:p-5 text-white shadow-md flex items-center justify-between gap-3`}
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider opacity-90">
                    <span>{t.unitLabel} {unitIdx + 1}</span>
                    {unit.cefrLevel && (
                      <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-black">
                        {unit.cefrLevel}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                    <span>{unit.emoji}</span>
                    <span>{unit.title}</span>
                  </h2>
                  <p className="text-xs opacity-90 mt-0.5">{unit.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {unit.unitGuide && (
                    <button
                      type="button"
                      onClick={() => {
                        playTapSound();
                        setGuideModalUnit(unit);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-white/40 bg-white/20 hover:bg-white/30 px-3 py-2 text-xs font-extrabold text-white transition active:scale-95"
                    >
                      <Lightbulb className="h-4 w-4" />
                      <span>{nativeLang === 'fa' ? 'راهنما' : nativeLang === 'zh' ? '指南' : 'Guide'}</span>
                    </button>
                  )}
                  <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
                    {unit.emoji}
                  </div>
                </div>
              </div>

              {/* Winding Nodes */}
              <div className="relative mx-auto flex max-w-sm flex-col items-center gap-6 py-2">
                {unit.lessons.map((lesson, lIdx) => {
                  const nodeIndex = globalNodeIdx++;
                  const offset = getSCurveOffset(nodeIndex, isRTL);
                  const prog = courseProgress[`${pairKey}::${lesson.id}`];
                  const isCompleted = Boolean(prog?.completed);
                  const isCurrent = lesson.id === firstUncompletedId;
                  // Allow unlocking if it's the first lesson, already completed, current, or user completed prior
                  const isUnlocked =
                    isCompleted || isCurrent || nodeIndex === 0 || (lIdx === 0 && unitIdx === 0);

                  return (
                    <div
                      key={lesson.id}
                      id={`course-node-${lesson.id}`}
                      className="flex flex-col items-center transition-transform"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!isUnlocked) {
                            playTapSound();
                            return;
                          }
                          playTapSound();
                          openCourseLesson(lesson.id, unit.id);
                        }}
                        disabled={!isUnlocked}
                        aria-label={lesson.title}
                        className={`relative flex h-20 w-20 items-center justify-center rounded-full border-b-[6px] text-white shadow-lg transition active:translate-y-1 active:border-b-2 ${
                          isCompleted
                            ? 'bg-amber-400 border-amber-600 hover:bg-amber-300'
                            : isUnlocked
                              ? `${style.node} ${style.nodeBorder} ${isCurrent ? 'animate-node-ring ring-4 ring-emerald-300/60' : ''}`
                              : 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-8 w-8 stroke-[3]" />
                        ) : isUnlocked ? (
                          <Play className="h-7 w-7 fill-current ml-0.5" />
                        ) : (
                          <Lock className="h-6 w-6" />
                        )}

                        {/* Mastery Stars */}
                        {isCompleted && (
                          <div className="absolute -bottom-3 flex items-center gap-0.5 rounded-full bg-white dark:bg-slate-900 px-1.5 py-0.5 shadow border border-amber-200 dark:border-amber-800">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3 w-3 ${
                                  (prog?.stars ?? 0) >= s
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </button>

                      {/* Node Caption */}
                      <div className="mt-3 text-center max-w-[170px]">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                          {lesson.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {lesson.subtitle}
                        </div>
                        <div className="mt-1 inline-flex items-center gap-2 text-[10px] font-bold">
                          <span className={`rounded-full px-2 py-0.5 ${style.pill}`}>
                            +{lesson.xpReward} XP
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-slate-400">
                            <Clock className="h-2.5 w-2.5" />
                            {lesson.estimatedMinutes} {t.minutesShort}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {guideModalUnit && guideModalUnit.unitGuide && (
        <UnitGuideSheet
          guide={guideModalUnit.unitGuide}
          vocab={guideModalUnit.lessons[0]?.vocab ?? []}
          ttsLang={targetPack.ttsLang}
          nativeLang={nativeLang}
          unitTitle={`${guideModalUnit.emoji} ${guideModalUnit.title}`}
          mode="modal"
          onContinue={() => setGuideModalUnit(null)}
          onClose={() => setGuideModalUnit(null)}
        />
      )}
    </div>
  );
};
