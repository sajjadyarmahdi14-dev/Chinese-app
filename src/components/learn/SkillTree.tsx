import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Gift,
  Heart,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  MessageCircle,
  Mic,
  NotebookPen,
  Play,
  Sparkles,
  Star,
  Target,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CURRICULUM_CATALOG,
  getAllLessons,
  getAvailableHSKLevels,
  getLessonsByHSKLevel,
  getUnitsByHSKLevel,
} from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import { loadClaimedChests, markChestClaimed } from '../../db/storage';
import { playChestSound, playTapSound } from '../../services/soundService';
import { Mascot } from '../common/Mascot';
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

const UNIT_THEMES = [
  {
    bannerBg: 'from-emerald-500 to-teal-600',
    bannerBorder: 'border-emerald-700',
    nodeBg: 'bg-emerald-500 hover:bg-emerald-400',
    nodeBorder: 'border-emerald-700',
    ringColor: 'ring-emerald-400/50',
    pillText: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    bannerBg: 'from-sky-500 to-blue-600',
    bannerBorder: 'border-blue-700',
    nodeBg: 'bg-sky-500 hover:bg-sky-400',
    nodeBorder: 'border-sky-700',
    ringColor: 'ring-sky-400/50',
    pillText: 'text-sky-600 dark:text-sky-400',
  },
  {
    bannerBg: 'from-violet-500 to-purple-600',
    bannerBorder: 'border-purple-700',
    nodeBg: 'bg-violet-500 hover:bg-violet-400',
    nodeBorder: 'border-violet-700',
    ringColor: 'ring-violet-400/50',
    pillText: 'text-violet-600 dark:text-violet-400',
  },
  {
    bannerBg: 'from-amber-500 to-orange-500',
    bannerBorder: 'border-orange-700',
    nodeBg: 'bg-amber-500 hover:bg-amber-400',
    nodeBorder: 'border-amber-700',
    ringColor: 'ring-amber-400/50',
    pillText: 'text-amber-600 dark:text-amber-400',
  },
  {
    bannerBg: 'from-rose-500 to-pink-600',
    bannerBorder: 'border-rose-700',
    nodeBg: 'bg-rose-500 hover:bg-rose-400',
    nodeBorder: 'border-rose-700',
    ringColor: 'ring-rose-400/50',
    pillText: 'text-rose-600 dark:text-rose-400',
  },
];

const PATH_WIDTH = 280;
const PATH_CENTER = PATH_WIDTH / 2;

function getSCurveOffset(index: number): number {
  const pattern = [0, 56, 72, 40, -24, -66, -52, 0];
  return pattern[index % pattern.length];
}

export const SkillTree: React.FC = () => {
  const {
    stats,
    settings,
    updateSettings,
    lessonProgress,
    openLesson,
    openPinyinLab,
    openPracticeSection,
    addXP,
    showToast,
    skillTreeLevel: selectedLevel,
    setSkillTreeLevel: setSelectedLevel,
  } = useApp();

  const [claimedChests, setClaimedChests] = useState<string[]>(() => loadClaimedChests());
  const [recentChestRewardId, setRecentChestRewardId] = useState<string | null>(null);

  const availableLevels = getAvailableHSKLevels();
  const allLessons = useMemo(() => getAllLessons(), []);
  const completedCount = allLessons.filter((l) => lessonProgress[l.id]?.completed).length;
  const dailyPct = Math.min(100, Math.round((stats.todayXp / Math.max(1, stats.dailyGoalXp)) * 100));

  const nextRecommendedId =
    allLessons.find((l) => !lessonProgress[l.id]?.completed)?.id ?? allLessons[0]?.id;

  const visibleLevels =
    selectedLevel === 'all'
      ? availableLevels
      : availableLevels.filter((lvl) => lvl === selectedLevel);

  const lockedMilestones = CURRICULUM_CATALOG.milestones.filter((m) => m.locked);
  const unlockedMilestones = CURRICULUM_CATALOG.milestones.filter((m) => !m.locked);

  const mascotGreeting = recentChestRewardId
    ? 'Woohoo! +25 Bonus XP from the Treasure Chest! 💎'
    : stats.todayXp >= stats.dailyGoalXp
      ? 'Daily goal crushed! Ready for one more fun round?'
      : stats.streakDays > 0
        ? `加油! Keep your ${stats.streakDays}-day streak shining bright!`
        : 'Welcome back! Tap any glowing step on the path to begin!';

  const handleOpenLesson = (lessonId: string) => {
    playTapSound();
    openLesson(lessonId);
  };

  const handleClaimChest = (chestId: string, unitTitle: string, unlocked: boolean) => {
    if (!unlocked) {
      playTapSound();
      showToast(`Complete every lesson in "${unitTitle}" to unlock this Treasure Chest!`);
      return;
    }
    if (claimedChests.includes(chestId)) {
      playTapSound();
      showToast('Treasure Chest already claimed!');
      return;
    }
    const nextClaimed = markChestClaimed(chestId);
    setClaimedChests(nextClaimed);
    setRecentChestRewardId(chestId);
    addXP(25);
    playChestSound();
    showToast('Treasure Chest opened! +25 Bonus XP! 🎉');
    setTimeout(() => setRecentChestRewardId(null), 3500);
  };

  return (
    <div className="space-y-5">
      {/* Playful Mascot + Daily Goal & Hearts Hero Card */}
      <div className="rounded-3xl border-2 border-emerald-200 dark:border-emerald-800/70 bg-gradient-to-br from-white via-emerald-50/40 to-amber-50/50 dark:from-slate-900 dark:via-emerald-950/20 dark:to-slate-900 p-4 shadow-sm space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <Mascot
            mood={recentChestRewardId ? 'celebrating' : stats.todayXp >= stats.dailyGoalXp ? 'happy' : 'idle'}
            size="md"
            speechBubble={mascotGreeting}
            speechSubtext="Bao • Your Mandarin Coach"
            className="flex-1 min-w-0"
          />

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = settings.soundEffectsEnabled === false;
                updateSettings({ soundEffectsEnabled: next });
                if (next) playTapSound();
              }}
              title={settings.soundEffectsEnabled === false ? 'Unmute UI Sounds' : 'Mute UI Sounds'}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-b-3 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 active:translate-y-[1px] transition"
            >
              {settings.soundEffectsEnabled === false ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
              )}
              <span>{settings.soundEffectsEnabled === false ? 'Muted' : 'SFX'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                const nextUnlimited = !settings.unlimitedHearts;
                updateSettings({ unlimitedHearts: nextUnlimited });
                showToast(nextUnlimited ? 'Unlimited Hearts enabled! 💖' : '5 Hearts challenge mode enabled! ❤️');
              }}
              title="Toggle 5 Hearts vs Unlimited Hearts (free!)"
              className="inline-flex items-center gap-1 rounded-xl border-2 border-b-3 border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 text-[11px] font-extrabold text-rose-600 dark:text-rose-300 active:translate-y-[1px] transition"
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
              {settings.unlimitedHearts ? <InfinityIcon className="h-3.5 w-3.5" /> : <span>5</span>}
            </button>
          </div>
        </div>

        {/* Daily Goal Progress Bar */}
        <div className="rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                Daily Quest: {stats.todayXp} / {stats.dailyGoalXp} XP
              </span>
            </div>
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              {completedCount}/{allLessons.length} Lessons (HSK 1–{availableLevels[availableLevels.length - 1] ?? 1})
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 transition-all duration-500"
              style={{ width: `${Math.max(4, dailyPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Module 0: Pinyin & Tones Mastery Lab (Always Unlocked, 3D Tactile Card) */}
      <button
        type="button"
        onClick={() => {
          playTapSound();
          openPinyinLab();
        }}
        className="w-full rounded-2xl border-2 border-b-[5px] border-emerald-700 bg-gradient-to-r from-emerald-500 to-teal-500 p-4 text-left text-white shadow-md hover:brightness-105 active:translate-y-[2px] active:border-b-2 transition-all"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/25 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide">
              <Sparkles className="h-3 w-3" />
              Module 0 • Always Unlocked
            </span>
            <h2 className="text-lg font-extrabold tracking-tight">Pinyin & Tones Mastery Lab</h2>
            <p className="text-xs text-emerald-50 font-medium">
              Tap syllables, trace all 4 Mandarin tones + neutral pitch & train your ear
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 border-b-2 border-white/30">
            <ChevronRight className="h-6 w-6" />
          </div>
        </div>
      </button>

      {/* Voice Chat with Chinese Friends Shortcut Card */}
      <button
        type="button"
        onClick={() => {
          playTapSound();
          openPracticeSection('chat');
        }}
        className="w-full rounded-2xl border-2 border-b-[4px] border-sky-300 dark:border-sky-800 bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 p-3.5 text-left shadow-xs hover:border-sky-400 active:translate-y-[1px] active:border-b-2 transition-all"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-xs">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  Voice Chat with Chinese Friends
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                  <Mic className="h-2.5 w-2.5" />
                  8 Chats
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Speak Mandarin with Wang Fei, Lin Mei, Chen Bo & Su Yan
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-sky-500" />
        </div>
      </button>

      {/* Serialized Novels & Audio Grammar Notebook Quick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            openPracticeSection('novels');
          }}
          className="rounded-2xl border-2 border-b-[4px] border-amber-300 dark:border-amber-800/70 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/35 dark:to-slate-900 p-3 text-left shadow-xs hover:border-amber-400 active:translate-y-[1px] active:border-b-2 transition-all flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                Serialized Novels
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                3 HSK mystery books · 14 chapters
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-amber-500" />
        </button>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            openPracticeSection('grammar');
          }}
          className="rounded-2xl border-2 border-b-[4px] border-violet-300 dark:border-violet-800/70 bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-950/35 dark:to-slate-900 p-3 text-left shadow-xs hover:border-violet-400 active:translate-y-[1px] active:border-b-2 transition-all flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-xs">
              <NotebookPen className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                Grammar Notebook
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                28 visual guides & audio podcasts
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-violet-500" />
        </button>
      </div>

      {/* HSK 1–9 Level Switcher */}
      {availableLevels.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setSelectedLevel('all');
            }}
            className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold border-2 border-b-[3px] active:translate-y-[1px] transition-all ${
              selectedLevel === 'all'
                ? 'border-emerald-700 bg-emerald-500 text-white shadow-sm'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>All ({allLessons.length})</span>
          </button>

          {availableLevels.map((lvl) => {
            const lvlLessons = getLessonsByHSKLevel(lvl);
            const lvlDone = lvlLessons.filter((l) => lessonProgress[l.id]?.completed).length;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  playTapSound();
                  setSelectedLevel(lvl);
                }}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-extrabold border-2 border-b-[3px] active:translate-y-[1px] transition-all ${
                  selectedLevel === lvl
                    ? 'border-emerald-700 bg-emerald-500 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                }`}
              >
                <span>HSK {lvl}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    selectedLevel === lvl
                      ? 'bg-white/25 text-white'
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

      {/* Winding S-Curve Roadmap */}
      <div className="space-y-8">
        {visibleLevels.map((level) => {
          const levelUnits = getUnitsByHSKLevel(level);
          const levelLessons = getLessonsByHSKLevel(level);
          const levelCompleted = levelLessons.filter((l) => lessonProgress[l.id]?.completed).length;
          const meta = HSK_SECTION_META[level];
          const milestoneInfo = unlockedMilestones.find((m) => m.hskLevel === level);

          let curveIndex = 0;

          return (
            <div key={level} className="space-y-5">
              {/* HSK Level Checkpoint Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/80 dark:bg-emerald-950/30 px-4 py-3">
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

                <div className="rounded-xl bg-white dark:bg-slate-900 border-2 border-emerald-200 dark:border-emerald-800/60 px-3 py-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  {levelCompleted} / {levelLessons.length} Complete
                </div>
              </div>

              {/* Units + Winding S-Curve Nodes + Treasure Chest Milestones */}
              <div className="space-y-6">
                {levelUnits.map((unit, uIdx) => {
                  const theme = UNIT_THEMES[(unit.unitNumber - 1) % UNIT_THEMES.length];
                  const unitCompleted = unit.lessons.every(
                    (l) => lessonProgress[l.id]?.completed
                  );
                  const chestId = `chest-${unit.id}`;
                  const chestClaimed = claimedChests.includes(chestId);

                  // Build alternating S-curve nodes for this unit (lessons + chest)
                  type CurveEntry =
                    | { kind: 'lesson'; lesson: (typeof unit.lessons)[number]; offset: number }
                    | { kind: 'chest'; offset: number };

                  const entries: CurveEntry[] = unit.lessons.map((lesson) => {
                    const offset = getSCurveOffset(curveIndex);
                    curveIndex += 1;
                    return { kind: 'lesson', lesson, offset };
                  });

                  // Add milestone Treasure Chest node after each unit
                  const chestOffset = getSCurveOffset(curveIndex);
                  curveIndex += 1;
                  entries.push({ kind: 'chest', offset: chestOffset });

                  return (
                    <section key={unit.id} className="space-y-3">
                      {/* Vibrant Unit Banner */}
                      <div
                        className={`rounded-2xl border-b-4 ${theme.bannerBorder} bg-gradient-to-r ${theme.bannerBg} p-4 text-white shadow-md`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl shadow-inner">
                              {unit.icon}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                                  HSK {unit.hskLevel} • Unit {unit.unitNumber}
                                </span>
                                {unitCompleted && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                                    <Crown className="h-3 w-3 fill-current" />
                                    Crown Mastered
                                  </span>
                                )}
                              </div>
                              <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                                {unit.title}
                              </h3>
                              <p className="text-xs text-white/85">{unit.subtitle}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Winding S-Curve Path Container */}
                      <div className="relative mx-auto w-[280px] py-2 flex flex-col items-center">
                        {entries.map((entry, eIdx) => {
                          const nextEntry = entries[eIdx + 1];
                          const x1 = PATH_CENTER + entry.offset;
                          const x2 = nextEntry ? PATH_CENTER + nextEntry.offset : x1;
                          const segmentCompleted =
                            entry.kind === 'lesson'
                              ? Boolean(lessonProgress[entry.lesson.id]?.completed)
                              : chestClaimed;

                          if (entry.kind === 'chest') {
                            return (
                              <React.Fragment key={chestId}>
                                <div
                                  className="relative flex flex-col items-center"
                                  style={{ transform: `translateX(${entry.offset}px)` }}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleClaimChest(chestId, unit.title, unitCompleted)
                                    }
                                    aria-label={`Treasure Chest for Unit ${unit.unitNumber}`}
                                    className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-b-[5px] transition-all active:translate-y-[2px] active:border-b-2 ${
                                      chestClaimed
                                        ? 'border-amber-400 bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300'
                                        : unitCompleted
                                          ? 'border-amber-600 bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-lg animate-bounce'
                                          : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                                    }`}
                                  >
                                    {chestClaimed ? (
                                      <Sparkles className="h-7 w-7 text-amber-500" />
                                    ) : (
                                      <Gift className="h-7 w-7" />
                                    )}
                                  </button>

                                  <span
                                    className={`mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                                      chestClaimed
                                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                        : unitCompleted
                                          ? 'bg-amber-500 text-white shadow-xs'
                                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {chestClaimed
                                      ? 'Chest Claimed (+25 XP)'
                                      : unitCompleted
                                        ? 'Tap Chest! +25 XP'
                                        : 'Unit Reward Chest'}
                                  </span>
                                </div>

                                {uIdx < levelUnits.length - 1 && (
                                  <svg
                                    width={PATH_WIDTH}
                                    height="28"
                                    viewBox={`0 0 ${PATH_WIDTH} 28`}
                                    className="overflow-visible pointer-events-none"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d={`M ${x1} 0 L ${x1} 28`}
                                      fill="none"
                                      stroke={chestClaimed ? '#10b981' : '#cbd5e1'}
                                      strokeWidth="5"
                                      strokeDasharray={chestClaimed ? undefined : '7 7'}
                                      strokeLinecap="round"
                                      className="dark:opacity-60"
                                    />
                                  </svg>
                                )}
                              </React.Fragment>
                            );
                          }

                          const { lesson } = entry;
                          const prog = lessonProgress[lesson.id];
                          const isDone = Boolean(prog?.completed);
                          const isRecommended = lesson.id === nextRecommendedId;
                          const starsEarned = !isDone
                            ? 0
                            : (prog?.bestAccuracy ?? 0) >= 90
                              ? 3
                              : (prog?.bestAccuracy ?? 0) >= 70
                                ? 2
                                : 1;

                          return (
                            <React.Fragment key={lesson.id}>
                              <div
                                className="relative flex flex-col items-center text-center"
                                style={{ transform: `translateX(${entry.offset}px)` }}
                              >
                                {isRecommended && (
                                  <span className="mb-1.5 inline-flex items-center gap-1 rounded-xl border-2 border-emerald-300 dark:border-emerald-600 bg-white dark:bg-slate-900 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 shadow-sm animate-bounce">
                                    Start!
                                  </span>
                                )}

                                {/* Star crown bar for completed nodes */}
                                {isDone && (
                                  <div className="mb-1 flex items-center gap-0.5" title={`Best accuracy: ${prog?.bestAccuracy ?? 100}%`}>
                                    {[1, 2, 3].map((s) => (
                                      <Star
                                        key={s}
                                        className={`h-3.5 w-3.5 ${
                                          s <= starsEarned
                                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                                            : 'text-slate-300 dark:text-slate-700'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}

                                {/* Chunky 3D Circular Lesson Node */}
                                <div className="relative flex items-center justify-center">
                                  {isRecommended && (
                                    <span
                                      aria-hidden="true"
                                      className={`absolute -inset-2.5 rounded-full ring-4 ${theme.ringColor} animate-ping opacity-75`}
                                    />
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleOpenLesson(lesson.id)}
                                    aria-label={`${lesson.title} (${isDone ? 'Completed' : isRecommended ? 'Start next' : 'Practice'})`}
                                    className={`relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-b-[7px] transition-all active:translate-y-[3px] active:border-b-2 ${
                                      isDone
                                        ? 'border-amber-600 bg-gradient-to-b from-amber-400 to-amber-500 text-white shadow-md hover:brightness-105'
                                        : isRecommended
                                          ? `${theme.nodeBorder} ${theme.nodeBg} text-white shadow-lg ring-4 ${theme.ringColor}`
                                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-400 shadow-sm'
                                    }`}
                                  >
                                    {isDone ? (
                                      <Check className="h-8 w-8 stroke-[3]" />
                                    ) : (
                                      <Play className="h-7 w-7 fill-current ml-0.5" />
                                    )}
                                    <span className="text-[10px] font-extrabold opacity-90">
                                      L{lesson.order}
                                    </span>
                                  </button>
                                </div>

                                {/* Compact Node Caption */}
                                <button
                                  type="button"
                                  onClick={() => handleOpenLesson(lesson.id)}
                                  className="mt-2 max-w-[190px] rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 px-3 py-1.5 shadow-xs hover:border-emerald-400 transition"
                                >
                                  <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                                    {lesson.title}
                                  </div>
                                  <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                    <span>{lesson.vocabulary.length}w</span>
                                    <span>•</span>
                                    <span className={theme.pillText}>+{lesson.xpReward} XP</span>
                                    {prog && (
                                      <>
                                        <span>•</span>
                                        <span className="text-amber-600 dark:text-amber-400">
                                          {prog.bestAccuracy}%
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </button>
                              </div>

                              {/* Curved S-Curve SVG Connector */}
                              {nextEntry && (
                                <svg
                                  width={PATH_WIDTH}
                                  height="44"
                                  viewBox={`0 0 ${PATH_WIDTH} 44`}
                                  className="overflow-visible pointer-events-none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d={`M ${x1} 0 C ${x1} 22, ${x2} 22, ${x2} 44`}
                                    fill="none"
                                    stroke={segmentCompleted ? '#10b981' : '#cbd5e1'}
                                    strokeWidth="6"
                                    strokeDasharray={segmentCompleted ? undefined : '8 7'}
                                    strokeLinecap="round"
                                    className={segmentCompleted ? '' : 'dark:opacity-50'}
                                  />
                                </svg>
                              )}
                            </React.Fragment>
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

      {/* Future Locked Roadmap Milestones (if any) */}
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
                className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 p-4 opacity-85"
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
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
