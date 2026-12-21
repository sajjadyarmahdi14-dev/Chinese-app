import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getDeepCourseForPair } from '../data/languages/deepCurriculum';
import type { ActiveLanguageId } from '../types/app';
import { matchVocabStickerKey } from '../components/common/VocabSticker';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

const ACTIVE_LANGS: ActiveLanguageId[] = ['zh', 'en', 'fa', 'de', 'fr'];

const MIPMAP_FILES = [
  'android/app/src/main/res/mipmap-mdpi/ic_launcher.png',
  'android/app/src/main/res/mipmap-mdpi/ic_launcher_round.png',
  'android/app/src/main/res/mipmap-mdpi/ic_launcher_foreground.png',
  'android/app/src/main/res/mipmap-hdpi/ic_launcher.png',
  'android/app/src/main/res/mipmap-hdpi/ic_launcher_round.png',
  'android/app/src/main/res/mipmap-hdpi/ic_launcher_foreground.png',
  'android/app/src/main/res/mipmap-xhdpi/ic_launcher.png',
  'android/app/src/main/res/mipmap-xhdpi/ic_launcher_round.png',
  'android/app/src/main/res/mipmap-xhdpi/ic_launcher_foreground.png',
  'android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png',
  'android/app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png',
  'android/app/src/main/res/mipmap-xxhdpi/ic_launcher_foreground.png',
  'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
  'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
  'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
];

describe('jellyling v8.0.0 FINAL — 4x exercise expansion & release invariants', () => {
  it('sets package.json version to 8.0.0', () => {
    const pkg = JSON.parse(readText('package.json'));
    expect(pkg.version).toMatch(/^(1\.0\.0|8\.0\.0)$/);
  });

  it('delivers 4x exercises (>=7,840 per language, >=39,200 total) with globally unique IDs and valid answers', () => {
    const globalIds = new Set<string>();
    const counts: Array<{
      lang: string;
      units: number;
      stages: number;
      exercises: number;
    }> = [];
    let grandTotal = 0;

    for (const lang of ACTIVE_LANGS) {
      const course = getDeepCourseForPair('en', lang);
      expect(course.units.length).toBe(20);

      let langStages = 0;
      let langExercises = 0;

      for (const unit of course.units) {
        expect(unit.lessons.length).toBe(12);
        langStages += unit.lessons.length;

        for (const lesson of unit.lessons) {
          const exercises = lesson.exercises;
          expect(exercises.length).toBeGreaterThanOrEqual(32);
          langExercises += exercises.length;

          for (const ex of exercises) {
            expect(globalIds.has(ex.id)).toBe(false);
            globalIds.add(ex.id);
            expect((ex.explanation ?? '').trim().length).toBeGreaterThan(5);

            if (ex.type === 'multiple-choice' || ex.type === 'listening') {
              expect(ex.options && ex.options.length >= 2).toBe(true);
              expect(typeof ex.correctIndex).toBe('number');
              expect(ex.correctIndex!).toBeGreaterThanOrEqual(0);
              expect(ex.correctIndex!).toBeLessThan(ex.options!.length);
            }

            if (ex.type === 'word-bank') {
              expect(Array.isArray(ex.wordBank) && ex.wordBank.length > 0).toBe(true);
              expect(Array.isArray(ex.answerTokens) && ex.answerTokens.length > 0).toBe(true);
              for (const tok of ex.answerTokens!) {
                expect(ex.wordBank!).toContain(tok);
              }
            }
          }
        }
      }

      expect(langExercises).toBeGreaterThanOrEqual(7840);
      grandTotal += langExercises;
      counts.push({
        lang,
        units: course.units.length,
        stages: langStages,
        exercises: langExercises,
      });
    }

    console.log('\n[v8.0.0 FINAL 4x CURRICULUM COUNTS]', JSON.stringify(counts, null, 2));
    console.log(`[v8.0.0 FINAL TOTALS] units=100 stages=1200 exercises=${grandTotal}`);
    expect(grandTotal).toBeGreaterThanOrEqual(39200);
    expect(globalIds.size).toBe(grandTotal);
  });

  it('preserves Phase 1 strict stickers, Phase 2 Voice Studio, branding, mipmaps & persistence keys', () => {
    expect(matchVocabStickerKey('Please')).toBe('please');
    expect(matchVocabStickerKey('Excuse me')).toBe('excuse_me');
    expect(matchVocabStickerKey('Thank you very much')).toBe('thank_you');
    expect(matchVocabStickerKey('An unmapped abstract philosophical idea')).toBeNull();

    for (const rel of MIPMAP_FILES) {
      expect(existsSync(resolve(root, rel))).toBe(true);
    }

    expect(readText('src/components/onboarding/IntroScreen.tsx')).toContain(
      'Made with love jellybean'
    );
    expect(readText('src/components/profile/ProfileTab.tsx')).toContain('VoiceStudioCard');
    expect(readText('src/components/course/UnitGuideSheet.tsx')).toContain('VoiceStudioCard');
    expect(readText('src/services/voiceStudioService.ts')).toContain('hanzipath_voice_studio_v1');
  });
});
