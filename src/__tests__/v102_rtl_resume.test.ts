import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getTargetTextDir, splitBidiSegments } from '../utils/bidiUtils';
import {
  clearLessonCheckpoint,
  listLessonCheckpoints,
  loadLessonCheckpoint,
  saveLessonCheckpoint,
} from '../services/lessonCheckpointService';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

function createMockLocalStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
  };
}

describe('jellyling v1.0.2 — bidi isolation & persistent lesson resume checkpoints', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: createMockLocalStorage() },
      configurable: true,
      writable: true,
    });
  });

  it('resolves target language text direction accurately', () => {
    expect(getTargetTextDir('fr')).toBe('ltr');
    expect(getTargetTextDir('fr-FR')).toBe('ltr');
    expect(getTargetTextDir('de')).toBe('ltr');
    expect(getTargetTextDir('en')).toBe('ltr');
    expect(getTargetTextDir('zh')).toBe('ltr');
    expect(getTargetTextDir('fa')).toBe('rtl');
    expect(getTargetTextDir('fa-IR')).toBe('rtl');
  });

  it('isolates LTR target-language phrases inside Persian RTL feedback strings', () => {
    const sample =
      '«Au revoir et bonne journée !» یعنی «خداحافظ و روز خوبی داشته باشید!». همیشه گفتگو را با Bonjour شروع کنید.';
    const segs = splitBidiSegments(sample, 'fr');
    const frSeg = segs.find((s) => s.text === 'Au revoir et bonne journée !');
    const faSeg = segs.find((s) => s.text === 'خداحافظ و روز خوبی داشته باشید!');
    expect(frSeg?.dir).toBe('ltr');
    expect(faSeg?.dir).toBe('rtl');
  });

  it('saves, loads, isolates per targetLang+lessonId, and clears checkpoints cleanly', () => {
    expect(loadLessonCheckpoint('fr', 'fr-u1-stage-1')).toBeNull();

    // Empty step 0 checkpoint does not persist
    saveLessonCheckpoint({
      targetLang: 'fr',
      lessonId: 'fr-u1-stage-1',
      stepIndex: 0,
      isReviewRound: false,
      missedExerciseIds: [],
      correctCount: 0,
      answeredTotal: 0,
      bonusXp: 0,
      combo: 0,
      totalSteps: 32,
      updatedAt: 1000,
    });
    expect(loadLessonCheckpoint('fr', 'fr-u1-stage-1')).toBeNull();

    // Mid-lesson checkpoint persists and isolates per language
    saveLessonCheckpoint({
      targetLang: 'fr',
      lessonId: 'fr-u1-stage-1',
      stepIndex: 21,
      isReviewRound: false,
      missedExerciseIds: ['ex-5', 'ex-12'],
      correctCount: 19,
      answeredTotal: 21,
      bonusXp: 10,
      combo: 3,
      totalSteps: 32,
      updatedAt: 2000,
    });
    const loaded = loadLessonCheckpoint('fr', 'fr-u1-stage-1');
    expect(loaded).not.toBeNull();
    expect(loaded?.stepIndex).toBe(21);
    expect(loaded?.missedExerciseIds).toEqual(['ex-5', 'ex-12']);
    expect(loadLessonCheckpoint('de', 'fr-u1-stage-1')).toBeNull();
    expect(listLessonCheckpoints().length).toBe(1);

    // Clear removes it
    clearLessonCheckpoint('fr', 'fr-u1-stage-1');
    expect(loadLessonCheckpoint('fr', 'fr-u1-stage-1')).toBeNull();
  });

  it('wires bidi isolation, resume checkpoints, and localized Skip/Restart buttons into GamifiedLessonPlayer', () => {
    const glp = readText('src/components/course/GamifiedLessonPlayer.tsx');
    expect(glp).toContain('dir={targetDir}');
    expect(glp).toContain("unicodeBidi: 'isolate'");
    expect(glp).toContain('loadLessonCheckpoint');
    expect(glp).toContain('saveLessonCheckpoint');
    expect(glp).toContain('clearLessonCheckpoint');
    expect(glp).toContain('یاد گرفتم، رد کردن مرحله');
    expect(glp).toContain('Learned — Skip Stage');
    expect(glp).toContain('已掌握，跳过');
    expect(glp).toContain('شروع از اول');
    expect(glp).toContain('Restart Stage');
    expect(glp).toContain('重新开始');
  });
});
