import React, { useEffect, useState } from 'react';
import { Check, Flame, Gem, Gift, Sparkles, Trophy, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  claimDailyChest,
  claimQuestReward,
  loadDailyQuests,
  recordDailyQuestProgress,
  type DailyQuestsState,
  type QuestId,
} from '../../services/dailyQuestsService';
import { playChestOpenSound, playCorrectSound, playLessonCompleteSound } from '../../services/soundService';
import { ConfettiBurst } from './ConfettiBurst';
import type { UILanguageId } from '../../types/app';

const QUEST_COPY: Record<
  UILanguageId,
  {
    title: string;
    subtitle: string;
    chestTitle: string;
    chestReady: string;
    chestDone: string;
    chestLocked: string;
    claim: string;
    claimed: string;
    gemsLabel: string;
    labels: Record<QuestId, string>;
  }
> = {
  fa: {
    title: 'مأموریت‌های روزانه',
    subtitle: 'هر روز کامل کن و صندوق جایزه را باز کن!',
    chestTitle: 'صندوق پاداش روزانه',
    chestReady: 'آماده باز شدن! +۳۰ امتیاز و +۲۵ الماس',
    chestDone: 'پاداش امروز دریافت شد!',
    chestLocked: 'هر ۳ مأموریت را کامل کن',
    claim: 'دریافت',
    claimed: 'دریافت شد',
    gemsLabel: 'الماس',
    labels: {
      xp30: 'کسب ۳۰ امتیاز تجربه (XP)',
      lesson1: 'تکمیل ۱ درس امروز',
      combo3: 'ثبت زنجیره ۳ پاسخ درست (Combo)',
    },
  },
  en: {
    title: 'Daily Quests',
    subtitle: 'Complete all 3 to unlock your bonus chest!',
    chestTitle: 'Daily Reward Chest',
    chestReady: 'Ready to open! +30 XP & +25 Gems',
    chestDone: 'Today’s chest claimed!',
    chestLocked: 'Finish all 3 quests to unlock',
    claim: 'Claim',
    claimed: 'Claimed',
    gemsLabel: 'Gems',
    labels: {
      xp30: 'Earn 30 XP today',
      lesson1: 'Complete 1 lesson today',
      combo3: 'Hit a 3× combo streak',
    },
  },
  zh: {
    title: '每日任务',
    subtitle: '完成全部 3 个任务解锁奖励宝箱！',
    chestTitle: '每日奖励宝箱',
    chestReady: '可领取！+30 经验 & +25 宝石',
    chestDone: '今日宝箱已领取！',
    chestLocked: '完成全部 3 个任务解锁',
    claim: '领取',
    claimed: '已领取',
    gemsLabel: '宝石',
    labels: {
      xp30: '今日获得 30 XP',
      lesson1: '今日完成 1 节课',
      combo3: '达成 3 连击答对',
    },
  },
};

const QUEST_META: Record<QuestId, { icon: React.FC<{ className?: string }>; bar: string; bg: string }> = {
  xp30: { icon: Zap, bar: 'from-amber-400 to-orange-500', bg: 'bg-amber-500/15 text-amber-500' },
  lesson1: { icon: Trophy, bar: 'from-purple-500 to-fuchsia-500', bg: 'bg-purple-500/15 text-purple-500' },
  combo3: { icon: Flame, bar: 'from-emerald-400 to-green-500', bg: 'bg-emerald-500/15 text-emerald-500' },
};

export const DailyQuestsCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { nativeLang, stats, addXP } = useApp();
  const copy = QUEST_COPY[nativeLang];
  const [state, setState] = useState<DailyQuestsState>(() => loadDailyQuests());
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    const synced = recordDailyQuestProgress({ todayXp: stats.todayXp });
    setState(synced);
  }, [stats.todayXp]);

  const questList = Object.values(state.quests);
  const completedCount = questList.filter((q) => q.progress >= q.target).length;
  const allComplete = completedCount === questList.length;

  const handleClaimQuest = (questId: QuestId) => {
    const res = claimQuestReward(questId);
    if (res.awardedXp > 0 || res.awardedGems > 0) {
      playCorrectSound(3);
      addXP(res.awardedXp);
      setState(res.state);
      setBurstKey((k) => k + 1);
      window.dispatchEvent(new CustomEvent('jellyling-gems-updated', { detail: res.state.gems }));
    }
  };

  const handleClaimChest = () => {
    const res = claimDailyChest();
    if (res.awardedXp > 0 || res.awardedGems > 0) {
      playChestOpenSound();
      playLessonCompleteSound();
      addXP(res.awardedXp);
      setState(res.state);
      setBurstKey((k) => k + 1);
      window.dispatchEvent(new CustomEvent('jellyling-gems-updated', { detail: res.state.gems }));
    }
  };

  return (
    <div className="duo-card p-4 space-y-3 relative overflow-hidden">
      {burstKey > 0 && <ConfettiBurst key={burstKey} />}

      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
              {copy.title}
            </h3>
            <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-black text-purple-600 dark:text-purple-400">
              {completedCount}/3
            </span>
          </div>
          {!compact && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {copy.subtitle}
            </p>
          )}
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/10 px-2.5 py-1 text-xs font-black text-sky-500 shrink-0">
          <Gem className="h-3.5 w-3.5" />
          <span>{state.gems}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {questList.map((quest) => {
          const meta = QUEST_META[quest.id];
          const Icon = meta.icon;
          const pct = Math.min(100, Math.round((quest.progress / Math.max(1, quest.target)) * 100));
          const done = quest.progress >= quest.target;
          return (
            <div
              key={quest.id}
              className="rounded-2xl border-2 border-slate-200 dark:border-[#37464f] bg-slate-50 dark:bg-[#131f24] p-3 flex items-center gap-3"
            >
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${meta.bg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-slate-800 dark:text-slate-100 truncate">
                    {copy.labels[quest.id]}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    {quest.progress}/{quest.target}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#202f36] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${meta.bar} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              {quest.claimed ? (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-500 shrink-0">
                  <Check className="h-4 w-4" />
                </span>
              ) : done ? (
                <button
                  type="button"
                  onClick={() => handleClaimQuest(quest.id)}
                  className="duo-btn duo-btn-green px-3 py-1.5 text-[11px] shrink-0"
                >
                  {copy.claim}
                </button>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-sky-500 shrink-0">
                  +{quest.rewardGems}
                  <Gem className="h-3 w-3" />
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!allComplete || state.chestClaimed}
        onClick={handleClaimChest}
        className={`w-full rounded-2xl border-2 p-3 flex items-center justify-between gap-3 transition ${
          state.chestClaimed
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-default'
            : allComplete
              ? 'border-amber-400 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:scale-[1.01] active:scale-[0.99] text-amber-600 dark:text-amber-300 shadow-sm'
              : 'border-slate-200 dark:border-[#37464f] bg-slate-100/60 dark:bg-[#131f24]/60 text-slate-400 cursor-not-allowed'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              allComplete && !state.chestClaimed
                ? 'bg-amber-400 text-slate-900 animate-bounce'
                : 'bg-slate-200 dark:bg-[#202f36] text-slate-500'
            }`}
          >
            <Gift className="h-4 w-4" />
          </div>
          <div className="text-start min-w-0">
            <p className="text-xs font-black truncate">{copy.chestTitle}</p>
            <p className="text-[11px] font-semibold opacity-80 truncate">
              {state.chestClaimed
                ? copy.chestDone
                : allComplete
                  ? copy.chestReady
                  : copy.chestLocked}
            </p>
          </div>
        </div>
        {allComplete && !state.chestClaimed && (
          <span className="duo-btn duo-btn-orange px-3 py-1.5 text-[11px] shrink-0">
            {copy.claim}
          </span>
        )}
      </button>
    </div>
  );
};
