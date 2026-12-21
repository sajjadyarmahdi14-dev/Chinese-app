import { describe, expect, it } from 'vitest';
import {
  ACTIVE_TARGET_LANGUAGE_IDS,
  getCourseForPair,
  getLanguagePack,
} from '../data/languages/registry';
import { buildAudioLessonScript } from '../utils/audioLessonScript';
import type { ActiveLanguageId, UILanguageId } from '../types/app';
import fs from 'fs';
import path from 'path';

const NATIVE_LANGS: UILanguageId[] = ['fa', 'en', 'zh'];

describe('jellyling v7.0.0 MEGA Multi-CEFR Curriculum & Audio Walkthrough', () => {
  it('delivers 20 themed units x 12 progressive stages (240 stages, 1,200+ exercises) for ALL 5 languages', () => {
    const summary: Array<{
      lang: string;
      units: number;
      stages: number;
      uniqueVocab: number;
      stageVocabTotal: number;
      exercises: number;
    }> = [];

    let totalUnits = 0;
    let totalStages = 0;
    let totalExercises = 0;

    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS) {
      const nativeLang: UILanguageId = targetLang === 'en' ? 'fa' : 'en';
      const course = getCourseForPair(nativeLang, targetLang);
      const lessons = course.units.flatMap((u) => u.lessons);
      const exercises = lessons.reduce((acc, l) => acc + l.exercises.length, 0);
      const stageVocabTotal = lessons.reduce((acc, l) => acc + l.vocab.length, 0);
      const uniqueVocab = new Set(
        course.units.flatMap((u) => (u.lessons[0]?.vocab ?? []).map((v) => v.target))
      ).size;

      expect(course.units).toHaveLength(20);
      expect(lessons).toHaveLength(240);
      expect(exercises).toBeGreaterThanOrEqual(1200);
      expect(uniqueVocab).toBeGreaterThanOrEqual(115);

      totalUnits += course.units.length;
      totalStages += lessons.length;
      totalExercises += exercises;

      summary.push({
        lang: targetLang,
        units: course.units.length,
        stages: lessons.length,
        uniqueVocab,
        stageVocabTotal,
        exercises,
      });
    }

    expect(totalUnits).toBe(100);
    expect(totalStages).toBe(1200);
    expect(totalExercises).toBeGreaterThanOrEqual(6000);

    console.log('\n[v7.0.0 MEGA CURRICULUM COUNTS]', JSON.stringify(summary, null, 2));
    console.log(`[v7.0.0 TOTALS] units=${totalUnits} stages=${totalStages} exercises=${totalExercises}`);
  });

  it('provides rich UnitTeachingGuide with commonMistake on ALL 100 units across native languages', () => {
    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS as ActiveLanguageId[]) {
      for (const nativeLang of NATIVE_LANGS) {
        if (nativeLang === (targetLang as string)) continue;
        const course = getCourseForPair(nativeLang, targetLang);
        expect(course.units).toHaveLength(20);
        for (const unit of course.units) {
          const g = unit.unitGuide;
          expect(g).toBeDefined();
          expect(g!.title.trim().length).toBeGreaterThan(2);
          expect(g!.grammarRule.trim().length).toBeGreaterThan(10);
          expect(g!.pronunciationTip.trim().length).toBeGreaterThan(8);
          expect((g!.commonMistake ?? '').trim().length).toBeGreaterThan(15);
          expect(g!.culturalNote.trim().length).toBeGreaterThan(8);
          expect(g!.examples.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('guarantees unique IDs, non-empty exampleTarget, valid correctIndex, and explanations everywhere', () => {
    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS) {
      const pack = getLanguagePack(targetLang);
      const unitIds = new Set<string>();
      const lessonIds = new Set<string>();
      const exerciseIds = new Set<string>();

      for (const u of pack.units) {
        expect(unitIds.has(u.id)).toBe(false);
        unitIds.add(u.id);
        for (const v of u.lessons[0]?.vocab ?? []) {
          expect((v.exampleTarget ?? '').trim().length).toBeGreaterThan(2);
        }
      }

      for (const l of pack.lessons) {
        expect(lessonIds.has(l.id)).toBe(false);
        lessonIds.add(l.id);
        for (const ex of l.exercises) {
          expect(exerciseIds.has(ex.id)).toBe(false);
          exerciseIds.add(ex.id);
          if (typeof ex.correctIndex === 'number' && ex.options) {
            expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
            expect(ex.correctIndex).toBeLessThan(ex.options.length);
          }
          expect((ex.explanation ?? '').trim().length).toBeGreaterThan(8);
        }
      }
    }
  });

  it('generates alternating native/target audio narration scripts cleanly for all 5 languages', () => {
    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS) {
      const nativeLang: UILanguageId = targetLang === 'fa' ? 'en' : 'fa';
      const targetPack = getLanguagePack(targetLang);
      const course = getCourseForPair(nativeLang, targetLang);
      const unit = course.units[10]; // u11 Health & Doctor
      const script = buildAudioLessonScript({
        guide: unit.unitGuide!,
        vocab: unit.lessons[0].vocab,
        nativeLang,
        targetTtsLang: targetPack.ttsLang,
      });

      const nativeSteps = script.filter((s) => s.role === 'native');
      const targetSteps = script.filter((s) => s.role === 'target');
      expect(script.length).toBeGreaterThanOrEqual(20);
      expect(nativeSteps.length).toBeGreaterThanOrEqual(10);
      expect(targetSteps.length).toBeGreaterThanOrEqual(6);
      expect(script.some((s) => s.section === 'grammar')).toBe(true);
      expect(script.some((s) => s.section === 'pronunciation')).toBe(true);
      expect(script.some((s) => s.section === 'mistake')).toBe(true);
      expect(targetSteps.every((s) => s.lang === targetPack.ttsLang)).toBe(true);
    }

    const sheetSrc = fs.readFileSync(path.resolve('src/components/course/UnitGuideSheet.tsx'), 'utf8');
    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
    expect(pkg.version).toMatch(/^(1\.0\.0|7\.0\.0|8\.\d+\.\d+(-[a-z0-9.-]+)?)$/i);
    expect(sheetSrc).toContain('buildAudioLessonScript');
    expect(sheetSrc).toContain('Play Audio Lesson');
    expect(sheetSrc).toContain('توضیح صوتی درس');
    expect(sheetSrc).toContain('0.7×');
  });
});
