import { describe, expect, it } from 'vitest';
import { getCourseForPair, getLanguagePack, ACTIVE_TARGET_LANGUAGE_IDS } from '../data/languages/registry';
import type { ActiveLanguageId, UILanguageId } from '../types/app';
import fs from 'fs';
import path from 'path';

const NATIVE_LANGS: UILanguageId[] = ['fa', 'en', 'zh'];

describe('jellyling v6.0.0 Deep Curriculum, Unit Guides & Mastery Loop', () => {
  it('provides at least 10 themed units and 80 progressive stages per language across all 5 active languages', () => {
    const summary: Array<{ lang: string; units: number; stages: number; vocab: number; exercises: number }> = [];

    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS) {
      const nativeLang: UILanguageId = targetLang === 'en' ? 'fa' : 'en';
      const course = getCourseForPair(nativeLang, targetLang);
      const lessons = course.units.flatMap((u) => u.lessons);
      const vocabCount = lessons.reduce((acc, l) => acc + l.vocab.length, 0);
      const exerciseCount = lessons.reduce((acc, l) => acc + l.exercises.length, 0);

      expect(course.units.length).toBeGreaterThanOrEqual(10);
      expect(lessons.length).toBeGreaterThanOrEqual(80);
      summary.push({
        lang: targetLang,
        units: course.units.length,
        stages: lessons.length,
        vocab: vocabCount,
        exercises: exerciseCount,
      });
    }

    // Print real verified curriculum counts for release verification
    console.log('\n[v6.0.0 CURRICULUM COUNTS]', JSON.stringify(summary, null, 2));
  });

  it('includes a complete native-language UnitTeachingGuide on every unit across all active pairs', () => {
    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS as ActiveLanguageId[]) {
      for (const nativeLang of NATIVE_LANGS) {
        if (nativeLang === (targetLang as string)) continue;
        const course = getCourseForPair(nativeLang, targetLang);
        for (const unit of course.units) {
          expect(unit.unitGuide).toBeDefined();
          expect(unit.unitGuide!.title.trim().length).toBeGreaterThan(2);
          expect(unit.unitGuide!.grammarRule.trim().length).toBeGreaterThan(10);
          expect(unit.unitGuide!.pronunciationTip.trim().length).toBeGreaterThan(8);
          expect(unit.unitGuide!.culturalNote.trim().length).toBeGreaterThan(8);
          expect(unit.unitGuide!.examples.length).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('ensures unique IDs, valid correctIndex, and substantive explanations on every exercise', () => {
    for (const targetLang of ACTIVE_TARGET_LANGUAGE_IDS) {
      const pack = getLanguagePack(targetLang);
      const unitIds = new Set<string>();
      const lessonIds = new Set<string>();
      const exerciseIds = new Set<string>();

      for (const u of pack.units) {
        expect(unitIds.has(u.id)).toBe(false);
        unitIds.add(u.id);
      }

      for (const l of pack.lessons) {
        expect(lessonIds.has(l.id)).toBe(false);
        lessonIds.add(l.id);
        expect(l.exercises.length).toBeGreaterThanOrEqual(8);

        for (const ex of l.exercises) {
          expect(exerciseIds.has(ex.id)).toBe(false);
          exerciseIds.add(ex.id);
          if (typeof ex.correctIndex === 'number' && ex.options) {
            expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
            expect(ex.correctIndex).toBeLessThan(ex.options.length);
          }
          expect((ex.explanation ?? '').trim().length).toBeGreaterThan(5);
        }
      }
    }
  });

  it('wires Pre-Lesson UnitGuideSheet and Duolingo Review Your Mistakes loop into GamifiedLessonPlayer & LanguageSkillPath', () => {
    const playerSrc = fs.readFileSync(
      path.resolve('src/components/course/GamifiedLessonPlayer.tsx'),
      'utf8'
    );
    const pathSrc = fs.readFileSync(
      path.resolve('src/components/course/LanguageSkillPath.tsx'),
      'utf8'
    );
    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));

    expect(pkg.version).toMatch(/^(1\.0\.0|[678]\.\d+\.\d+(-[a-z0-9.-]+)?)$/i);
    expect(playerSrc).toContain('UnitGuideSheet');
    expect(playerSrc).toContain('showPreLessonGuide');
    expect(playerSrc).toContain('missedExercises');
    expect(playerSrc).toContain('isReviewRound');
    expect(playerSrc).toContain("Let's review the ones you missed!");
    expect(pathSrc).toContain('UnitGuideSheet');
    expect(pathSrc).toContain('setGuideModalUnit');
  });
});
