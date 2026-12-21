import { describe, expect, it } from 'vitest';
import { JELLYBEAN_DEDICATION } from '../components/onboarding/IntroScreen';
import {
  ACTIVE_TARGET_LANGUAGE_IDS,
  FUTURE_LANGUAGE_IDS,
  LANGUAGE_PACKS,
  UI_LANGUAGE_IDS,
  getAllRegisteredLanguagePairs,
  getCourseForPair,
  getLanguagePack,
} from '../data/languages/registry';
import { getUIStrings } from '../i18n/uiStrings';

describe('jellyling v3.4.0 multi-language registry, 3x exercises & integrity', () => {
  it('activates all 5 target languages (zh, en, fa, de, fr) with zero comingSoon stubs', () => {
    expect(UI_LANGUAGE_IDS).toEqual(['fa', 'en', 'zh']);
    expect(ACTIVE_TARGET_LANGUAGE_IDS).toEqual(['zh', 'en', 'fa', 'de', 'fr']);
    expect(FUTURE_LANGUAGE_IDS).toEqual([]);

    for (const id of ACTIVE_TARGET_LANGUAGE_IDS) {
      expect(LANGUAGE_PACKS[id].comingSoon).toBe(false);
    }
    expect(getLanguagePack('de').ttsLang).toBe('de-DE');
    expect(getLanguagePack('fr').ttsLang).toBe('fr-FR');
  });

  it('sets RTL direction strictly for Persian (fa)', () => {
    expect(getLanguagePack('fa').dir).toBe('rtl');
    expect(getLanguagePack('en').dir).toBe('ltr');
    expect(getLanguagePack('zh').dir).toBe('ltr');
    expect(getLanguagePack('fr').dir).toBe('ltr');
    expect(getLanguagePack('de').dir).toBe('ltr');
  });

  it('provides all 12 active native->target course pairs including DE & FR', () => {
    const pairs = getAllRegisteredLanguagePairs();
    for (const p of [
      'fa->zh', 'en->zh', 'fa->en', 'zh->en', 'en->fa', 'zh->fa',
      'fa->de', 'en->de', 'zh->de', 'fa->fr', 'en->fr', 'zh->fr',
    ]) {
      expect(pairs).toContain(p);
    }
  });

  it('exports the exact verbatim Jellybean dedication for the final intro slide', () => {
    expect(JELLYBEAN_DEDICATION).toBe('Made with love jellybean');
  });

  it('reaches full parity (~162+ / >=160 exercises) across ALL 5 active languages', () => {
    const zhTotal =
      getCourseForPair('fa', 'zh').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length +
      getCourseForPair('en', 'zh').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length;
    const enTotal =
      getCourseForPair('fa', 'en').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length +
      getCourseForPair('zh', 'en').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length;
    const faTotal =
      getCourseForPair('en', 'fa').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length +
      getCourseForPair('zh', 'fa').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length;
    const dePerLocale = getCourseForPair('fa', 'de').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length;
    const frPerLocale = getCourseForPair('fa', 'fr').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).length;

    expect(zhTotal).toBeGreaterThanOrEqual(160);
    expect(enTotal).toBeGreaterThanOrEqual(160);
    expect(faTotal).toBeGreaterThanOrEqual(160);
    expect(dePerLocale).toBeGreaterThanOrEqual(160);
    expect(frPerLocale).toBeGreaterThanOrEqual(160);
  });

  it('ensures unique IDs and valid answers across every lesson in every registered course pair', () => {
    const pairs = [
      ['fa', 'zh'], ['en', 'zh'],
      ['fa', 'en'], ['zh', 'en'],
      ['en', 'fa'], ['zh', 'fa'],
      ['fa', 'de'], ['en', 'de'], ['zh', 'de'],
      ['fa', 'fr'], ['en', 'fr'], ['zh', 'fr'],
    ] as const;

    for (const [native, target] of pairs) {
      const course = getCourseForPair(native, target);
      const unitIds = course.units.map((u) => u.id);
      expect(new Set(unitIds).size, `${native}->${target} unit IDs`).toBe(unitIds.length);

      const lessons = course.units.flatMap((u) => u.lessons);
      const lessonIds = lessons.map((l) => l.id);
      expect(new Set(lessonIds).size, `${native}->${target} lesson IDs`).toBe(lessonIds.length);

      const exercises = lessons.flatMap((l) => l.exercises);
      const exIds = exercises.map((e) => e.id);
      expect(new Set(exIds).size, `${native}->${target} exercise IDs`).toBe(exIds.length);

      for (const ex of exercises) {
        if (ex.type === 'multiple-choice' || ex.type === 'listening') {
          expect(ex.options && ex.options.length >= 2, ex.id).toBe(true);
          expect(ex.correctIndex, ex.id).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex, ex.id).toBeLessThan(ex.options!.length);
        } else if (ex.type === 'pair-match') {
          expect(ex.pairs && ex.pairs.length >= 2, ex.id).toBe(true);
        } else if (ex.type === 'word-bank') {
          expect(ex.wordBank && ex.answerTokens && ex.answerTokens.length >= 2, ex.id).toBe(true);
          for (const tok of ex.answerTokens!) {
            expect(ex.wordBank!.includes(tok), `${ex.id} missing token ${tok}`).toBe(true);
          }
        } else if (ex.type === 'article-trainer') {
          expect(ex.articleOptions && ex.correctArticle, ex.id).toBeTruthy();
          expect(ex.articleOptions!.includes(ex.correctArticle!), ex.id).toBe(true);
        } else if (ex.type === 'tone-trainer') {
          expect([1, 2, 3, 4, 5].includes(ex.correctTone!), ex.id).toBe(true);
        }
      }
    }
  });

  it('provides deep multi-unit CEFR curriculum (10+ units & 80+ stages) for both DE and FR', () => {
    const coreLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    for (const target of ['de', 'fr'] as const) {
      const course = getCourseForPair('fa', target);
      expect(course.units.length).toBeGreaterThanOrEqual(10);
      for (const lvl of coreLevels) {
        expect(course.units.filter((u) => u.cefrLevel === lvl).length).toBeGreaterThanOrEqual(1);
      }
      expect(course.units.flatMap((u) => u.lessons).length).toBeGreaterThanOrEqual(80);
    }
  });

  it('has localized UI strings with matching keys for en, fa, and zh', () => {
    const enKeys = Object.keys(getUIStrings('en')).sort();
    const faKeys = Object.keys(getUIStrings('fa')).sort();
    const zhKeys = Object.keys(getUIStrings('zh')).sort();
    expect(faKeys).toEqual(enKeys);
    expect(zhKeys).toEqual(enKeys);
    expect(getUIStrings('fa').toneLabel(1)).toContain('تون');
    expect(getUIStrings('en').toneLabel(1)).toBe('Tone 1');
    expect(getUIStrings('zh').toneLabel(1)).toBe('第1声');
  });
});
