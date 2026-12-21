import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadCourseProgress,
  loadOnboardingState,
  loadResumeState,
  saveCourseNodeProgress,
  saveOnboardingState,
  saveResumeState,
} from '../db/storage';

// Lightweight in-memory localStorage mock for Node test environment
function installLocalStorageMock() {
  const store = new Map<string, string>();
  const mock: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mock,
    configurable: true,
    writable: true,
  });
}

describe('v3.1.0 Intro-once & bulletproof progress persistence', () => {
  beforeEach(() => {
    installLocalStorageMock();
  });

  it('persists hasSeenIntro, hasCompletedOnboarding, nativeLang, and targetLang across reload', () => {
    expect(loadOnboardingState().hasSeenIntro).toBe(false);
    expect(loadOnboardingState().completed).toBe(false);

    saveOnboardingState({
      completed: true,
      hasSeenIntro: true,
      hasCompletedOnboarding: true,
      level: 'beginner',
      nativeLang: 'fa',
      targetLang: 'de',
      completedAt: 123456,
    });

    // Simulate reload
    const restored = loadOnboardingState();
    expect(restored.hasSeenIntro).toBe(true);
    expect(restored.hasCompletedOnboarding).toBe(true);
    expect(restored.completed).toBe(true);
    expect(restored.nativeLang).toBe('fa');
    expect(restored.targetLang).toBe('de');
  });

  it('preserves independent progress per language pair without overwriting', () => {
    saveCourseNodeProgress({
      lessonId: 'de-a1-l1',
      pairKey: 'fa->de',
      completed: true,
      stars: 3,
      bestAccuracy: 95,
      completions: 1,
      xpEarned: 25,
      lastCompletedAt: 1000,
    });

    saveCourseNodeProgress({
      lessonId: 'fr-a1-l1',
      pairKey: 'en->fr',
      completed: true,
      stars: 2,
      bestAccuracy: 80,
      completions: 1,
      xpEarned: 25,
      lastCompletedAt: 2000,
    });

    // Re-read after simulated reload
    const all = loadCourseProgress();
    expect(all['fa->de::de-a1-l1'].completed).toBe(true);
    expect(all['fa->de::de-a1-l1'].stars).toBe(3);
    expect(all['en->fr::fr-a1-l1'].completed).toBe(true);
    expect(all['en->fr::fr-a1-l1'].stars).toBe(2);
    expect(all['fa->zh::zh-u1-l1']).toBeUndefined();
  });

  it('persists hearts, last active unit, and last active lesson across reloads', () => {
    saveResumeState({
      hearts: 3,
      lastActiveUnitByPair: { 'fa->de': 'de-b1' },
      lastActiveLessonByPair: { 'fa->de': 'de-b1-l1' },
      lastTab: 'learn',
      learnView: 'path',
    });

    const restored = loadResumeState();
    expect(restored.hearts).toBe(3);
    expect(restored.lastActiveUnitByPair['fa->de']).toBe('de-b1');
    expect(restored.lastActiveLessonByPair['fa->de']).toBe('de-b1-l1');
    expect(restored.lastTab).toBe('learn');

    // Updating another pair must NOT clobber fa->de resume state
    saveResumeState({
      lastActiveUnitByPair: { 'en->fr': 'fr-a2' },
    });
    const afterSwitch = loadResumeState();
    expect(afterSwitch.lastActiveUnitByPair['fa->de']).toBe('de-b1');
    expect(afterSwitch.lastActiveUnitByPair['en->fr']).toBe('fr-a2');
  });
});
