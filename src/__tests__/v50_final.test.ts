import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  claimDailyChest,
  claimQuestReward,
  createFreshQuests,
  loadDailyQuests,
  recordDailyQuestProgress,
} from '../services/dailyQuestsService';
import { pickDistinctStickersForOptions, pickLessonSceneTheme } from '../utils/lessonThemes';
import { JELLYBEAN_DEDICATION } from '../components/onboarding/IntroScreen';

const ROOT = resolve(__dirname, '../..');

function createMockLocalStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

describe('jellyling v5.0.0 Final All-In-One Release', () => {
  beforeEach(() => {
    const ls = createMockLocalStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: ls },
      writable: true,
      configurable: true,
    });
  });

  it('tracks Daily Quests progress, claims quest rewards & chest, and persists Gems by date', () => {
    const dateKey = '2026-12-21';
    const initial = loadDailyQuests(dateKey);
    expect(initial.gems).toBe(50);
    expect(initial.chestClaimed).toBe(false);

    // Complete all 3 quests
    recordDailyQuestProgress({ todayXp: 35, lessonsDelta: 1, maxCombo: 3 }, dateKey);
    const updated = loadDailyQuests(dateKey);
    expect(updated.quests.xp30.progress).toBe(30);
    expect(updated.quests.lesson1.progress).toBe(1);
    expect(updated.quests.combo3.progress).toBe(3);

    // Claim quest reward once (idempotent on second attempt)
    const q1 = claimQuestReward('xp30', dateKey);
    expect(q1.awardedXp).toBe(15);
    expect(q1.awardedGems).toBe(10);
    const q1Again = claimQuestReward('xp30', dateKey);
    expect(q1Again.awardedXp).toBe(0);
    expect(q1Again.awardedGems).toBe(0);

    // Claim daily chest once
    const chest = claimDailyChest(dateKey);
    expect(chest.awardedXp).toBe(30);
    expect(chest.awardedGems).toBe(25);
    expect(chest.state.chestClaimed).toBe(true);
    expect(chest.state.gems).toBe(85);

    const chestAgain = claimDailyChest(dateKey);
    expect(chestAgain.awardedGems).toBe(0);

    // Next day resets quests cleanly while preserving gems
    const nextDay = loadDailyQuests('2026-12-22');
    expect(nextDay.quests.xp30.progress).toBe(0);
    expect(nextDay.chestClaimed).toBe(false);
    expect(nextDay.gems).toBe(85);
    expect(createFreshQuests('2026-12-23', 85).gems).toBe(85);
  });

  it('matches all 7 vibrant lesson scene themes and picks 4 distinct stickers', () => {
    expect(pickLessonSceneTheme('Coffee Shop & Drinks').id).toBe('cafe');
    expect(pickLessonSceneTheme('Food & Bazaar').id).toBe('food');
    expect(pickLessonSceneTheme('Airport & Travel').id).toBe('travel');
    expect(pickLessonSceneTheme('Job Interview & Work').id).toBe('work');
    expect(pickLessonSceneTheme('Culture & Idioms').id).toBe('culture');
    expect(pickLessonSceneTheme('B2 Grammar Mastery').id).toBe('grammar');
    expect(pickLessonSceneTheme('Greetings & Basics').id).toBe('everyday');

    const stickers = pickDistinctStickersForOptions(['Tea', 'Coffee', 'Book', 'Plane']);
    expect(stickers).toHaveLength(4);
    expect(new Set(stickers).size).toBe(4);
  });

  it('isolates ReviewTab for non-zh languages with zero Chinese leakage', () => {
    const rt = readFileSync(resolve(ROOT, 'src/components/review/ReviewTab.tsx'), 'utf-8');
    expect(rt).toContain("targetLang !== 'zh'");
    expect(rt).toContain('MultiLangReviewView');

    const mv = readFileSync(resolve(ROOT, 'src/components/review/MultiLangReviewView.tsx'), 'utf-8');
    for (const token of ['汉', '王菲', '林梅', 'HSK']) {
      expect(mv).not.toContain(token);
    }
  });

  it('keeps TopHeader branded as jellyling with Gems counter and preserves v5.0.0 invariants', () => {
    const th = readFileSync(resolve(ROOT, 'src/components/layout/TopHeader.tsx'), 'utf-8');
    expect(th).toContain('jellyling');
    expect(th).toContain('JellyMascot');
    expect(th).toContain('loadGems');
    expect(th).not.toContain('HanziPath');

    const sp = readFileSync(resolve(ROOT, 'src/components/course/LanguageSkillPath.tsx'), 'utf-8');
    expect(sp).toContain('DailyQuestsCard');

    const pt = readFileSync(resolve(ROOT, 'src/components/profile/ProfileTab.tsx'), 'utf-8');
    expect(pt).toContain('DailyQuestsCard');

    expect(JELLYBEAN_DEDICATION).toBe('Made with love jellybean');
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf-8'));
    expect(pkg.version).toMatch(/^(1\.0\.0|[5678]\.)/);

    // Verify HanziPathDB preserved for zero data loss
    const storage = readFileSync(resolve(ROOT, 'src/db/storage.ts'), 'utf-8');
    expect(storage).toContain('HanziPathDB');
  });
});
