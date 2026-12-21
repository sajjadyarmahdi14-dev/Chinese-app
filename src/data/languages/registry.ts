import type { ActiveLanguageId, AppLanguageId, UILanguageId } from '../../types/app';
import type { LanguagePack, LanguagePairCourse } from './types';
import { EN_TO_ZH_COURSE, FA_TO_ZH_COURSE } from './courses/zhCourses';
import { FA_TO_EN_COURSE, ZH_TO_EN_COURSE } from './courses/enCourses';
import { EN_TO_FA_COURSE, ZH_TO_FA_COURSE } from './courses/faCourses';
import { EN_TO_DE_COURSE, FA_TO_DE_COURSE, ZH_TO_DE_COURSE } from './courses/deCourses';
import { EN_TO_FR_COURSE, FA_TO_FR_COURSE, ZH_TO_FR_COURSE } from './courses/frCourses';
import { getDeepCourseForPair } from './deepCurriculum';

export const LANGUAGE_PACKS: Record<AppLanguageId, LanguagePack> = {
  fa: {
    id: 'fa',
    name: 'Persian',
    nativeName: 'فارسی',
    dir: 'rtl',
    ttsLang: 'fa-IR',
    script: 'Persian (Arabic)',
    flagEmoji: '🇮🇷',
    comingSoon: false,
    units: getDeepCourseForPair('en', 'fa').units,
    lessons: getDeepCourseForPair('en', 'fa').units.flatMap((u) => u.lessons),
    vocab: getDeepCourseForPair('en', 'fa').units.flatMap((u) => u.lessons.flatMap((l) => l.vocab)),
    exercises: getDeepCourseForPair('en', 'fa').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)),
  },
  en: {
    id: 'en',
    name: 'English',
    nativeName: 'English',
    dir: 'ltr',
    ttsLang: 'en-US',
    script: 'Latin',
    flagEmoji: '🇬🇧',
    comingSoon: false,
    units: getDeepCourseForPair('fa', 'en').units,
    lessons: getDeepCourseForPair('fa', 'en').units.flatMap((u) => u.lessons),
    vocab: getDeepCourseForPair('fa', 'en').units.flatMap((u) => u.lessons.flatMap((l) => l.vocab)),
    exercises: getDeepCourseForPair('fa', 'en').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)),
  },
  zh: {
    id: 'zh',
    name: 'Chinese (Mandarin)',
    nativeName: '中文',
    dir: 'ltr',
    ttsLang: 'zh-CN',
    script: 'Hanzi + Pinyin',
    flagEmoji: '🇨🇳',
    comingSoon: false,
    units: getDeepCourseForPair('en', 'zh').units,
    lessons: getDeepCourseForPair('en', 'zh').units.flatMap((u) => u.lessons),
    vocab: getDeepCourseForPair('en', 'zh').units.flatMap((u) => u.lessons.flatMap((l) => l.vocab)),
    exercises: getDeepCourseForPair('en', 'zh').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)),
  },
  de: {
    id: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    dir: 'ltr',
    ttsLang: 'de-DE',
    script: 'Latin (CEFR A1–C2)',
    flagEmoji: '🇩🇪',
    comingSoon: false,
    units: getDeepCourseForPair('en', 'de').units,
    lessons: getDeepCourseForPair('en', 'de').units.flatMap((u) => u.lessons),
    vocab: getDeepCourseForPair('en', 'de').units.flatMap((u) => u.lessons.flatMap((l) => l.vocab)),
    exercises: getDeepCourseForPair('en', 'de').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)),
  },
  fr: {
    id: 'fr',
    name: 'French',
    nativeName: 'Français',
    dir: 'ltr',
    ttsLang: 'fr-FR',
    script: 'Latin (CEFR A1–C2)',
    flagEmoji: '🇫🇷',
    comingSoon: false,
    units: getDeepCourseForPair('en', 'fr').units,
    lessons: getDeepCourseForPair('en', 'fr').units.flatMap((u) => u.lessons),
    vocab: getDeepCourseForPair('en', 'fr').units.flatMap((u) => u.lessons.flatMap((l) => l.vocab)),
    exercises: getDeepCourseForPair('en', 'fr').units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)),
  },
};

/** Languages with full localized UI chrome (RTL for fa) */
export const UI_LANGUAGE_IDS: UILanguageId[] = ['fa', 'en', 'zh'];
/** All 5 active target languages users can learn in v3.1.0 */
export const ACTIVE_TARGET_LANGUAGE_IDS: ActiveLanguageId[] = ['zh', 'en', 'fa', 'de', 'fr'];
/** Kept for backwards compatibility with earlier imports */
export const ACTIVE_LANGUAGE_IDS: ActiveLanguageId[] = ACTIVE_TARGET_LANGUAGE_IDS;
export const FUTURE_LANGUAGE_IDS: AppLanguageId[] = [];

const PAIR_COURSES: Record<string, LanguagePairCourse> = {
  'fa->zh': FA_TO_ZH_COURSE,
  'en->zh': EN_TO_ZH_COURSE,
  'fa->en': FA_TO_EN_COURSE,
  'zh->en': ZH_TO_EN_COURSE,
  'en->fa': EN_TO_FA_COURSE,
  'zh->fa': ZH_TO_FA_COURSE,
  'fa->de': FA_TO_DE_COURSE,
  'en->de': EN_TO_DE_COURSE,
  'zh->de': ZH_TO_DE_COURSE,
  'fa->fr': FA_TO_FR_COURSE,
  'en->fr': EN_TO_FR_COURSE,
  'zh->fr': ZH_TO_FR_COURSE,
};

export function getPairKey(nativeLang: UILanguageId, targetLang: ActiveLanguageId): string {
  return `${nativeLang}->${targetLang}`;
}

export function getLanguagePack(id: AppLanguageId): LanguagePack {
  return LANGUAGE_PACKS[id];
}

export function getCourseForPair(
  nativeLang: UILanguageId,
  targetLang: ActiveLanguageId
): LanguagePairCourse {
  return getDeepCourseForPair(nativeLang, targetLang);
}

export function getAllRegisteredLanguagePairs(): string[] {
  return Object.keys(PAIR_COURSES);
}
