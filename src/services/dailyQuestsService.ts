export type QuestId = 'xp30' | 'lesson1' | 'combo3';

export interface DailyQuestItem {
  id: QuestId;
  target: number;
  progress: number;
  rewardGems: number;
  rewardXp: number;
  claimed: boolean;
}

export interface DailyQuestsState {
  dateKey: string;
  gems: number;
  chestClaimed: boolean;
  quests: Record<QuestId, DailyQuestItem>;
}

const QUESTS_STORAGE_KEY = 'hanzipath_daily_quests_v1';
const GEMS_STORAGE_KEY = 'hanzipath_gems_v1';

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createFreshQuests(dateKey: string, gems = 50): DailyQuestsState {
  return {
    dateKey,
    gems,
    chestClaimed: false,
    quests: {
      xp30: { id: 'xp30', target: 30, progress: 0, rewardGems: 10, rewardXp: 15, claimed: false },
      lesson1: { id: 'lesson1', target: 1, progress: 0, rewardGems: 15, rewardXp: 20, claimed: false },
      combo3: { id: 'combo3', target: 3, progress: 0, rewardGems: 10, rewardXp: 15, claimed: false },
    },
  };
}

export function loadGems(): number {
  if (typeof window === 'undefined' || !window.localStorage) return 50;
  const raw = window.localStorage.getItem(GEMS_STORAGE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 50;
}

export function saveGems(gems: number): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(GEMS_STORAGE_KEY, String(Math.max(0, Math.round(gems))));
}

export function loadDailyQuests(dateKey: string = getTodayDateKey()): DailyQuestsState {
  const gems = loadGems();
  if (typeof window === 'undefined' || !window.localStorage) {
    return createFreshQuests(dateKey, gems);
  }
  try {
    const raw = window.localStorage.getItem(QUESTS_STORAGE_KEY);
    if (!raw) {
      const fresh = createFreshQuests(dateKey, gems);
      window.localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<DailyQuestsState>;
    if (parsed.dateKey !== dateKey || !parsed.quests) {
      const fresh = createFreshQuests(dateKey, gems);
      window.localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return {
      dateKey,
      gems: typeof parsed.gems === 'number' ? parsed.gems : gems,
      chestClaimed: Boolean(parsed.chestClaimed),
      quests: {
        xp30: parsed.quests.xp30 ?? createFreshQuests(dateKey, gems).quests.xp30,
        lesson1: parsed.quests.lesson1 ?? createFreshQuests(dateKey, gems).quests.lesson1,
        combo3: parsed.quests.combo3 ?? createFreshQuests(dateKey, gems).quests.combo3,
      },
    };
  } catch {
    return createFreshQuests(dateKey, gems);
  }
}

export function saveDailyQuests(state: DailyQuestsState): void {
  saveGems(state.gems);
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function recordDailyQuestProgress(
  patch: { todayXp?: number; lessonsDelta?: number; maxCombo?: number },
  dateKey: string = getTodayDateKey()
): DailyQuestsState {
  const current = loadDailyQuests(dateKey);
  const next: DailyQuestsState = {
    ...current,
    quests: {
      xp30: { ...current.quests.xp30 },
      lesson1: { ...current.quests.lesson1 },
      combo3: { ...current.quests.combo3 },
    },
  };

  if (typeof patch.todayXp === 'number') {
    next.quests.xp30.progress = Math.min(next.quests.xp30.target, Math.max(next.quests.xp30.progress, patch.todayXp));
  }
  if (typeof patch.lessonsDelta === 'number' && patch.lessonsDelta > 0) {
    next.quests.lesson1.progress = Math.min(
      next.quests.lesson1.target,
      next.quests.lesson1.progress + patch.lessonsDelta
    );
  }
  if (typeof patch.maxCombo === 'number') {
    next.quests.combo3.progress = Math.min(
      next.quests.combo3.target,
      Math.max(next.quests.combo3.progress, patch.maxCombo)
    );
  }

  saveDailyQuests(next);
  return next;
}

export function claimQuestReward(
  questId: QuestId,
  dateKey: string = getTodayDateKey()
): { state: DailyQuestsState; awardedXp: number; awardedGems: number } {
  const current = loadDailyQuests(dateKey);
  const item = current.quests[questId];
  if (!item || item.claimed || item.progress < item.target) {
    return { state: current, awardedXp: 0, awardedGems: 0 };
  }
  const next: DailyQuestsState = {
    ...current,
    gems: current.gems + item.rewardGems,
    quests: {
      ...current.quests,
      [questId]: { ...item, claimed: true },
    },
  };
  saveDailyQuests(next);
  return { state: next, awardedXp: item.rewardXp, awardedGems: item.rewardGems };
}

export function claimDailyChest(
  dateKey: string = getTodayDateKey()
): { state: DailyQuestsState; awardedXp: number; awardedGems: number } {
  const current = loadDailyQuests(dateKey);
  const allComplete = Object.values(current.quests).every((q) => q.progress >= q.target);
  if (!allComplete || current.chestClaimed) {
    return { state: current, awardedXp: 0, awardedGems: 0 };
  }
  const next: DailyQuestsState = {
    ...current,
    gems: current.gems + 25,
    chestClaimed: true,
  };
  saveDailyQuests(next);
  return { state: next, awardedXp: 30, awardedGems: 25 };
}
