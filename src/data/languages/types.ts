import type { ActiveLanguageId, AppLanguageId, UILanguageId } from '../../types/app';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface CourseVocab {
  id: string;
  target: string;
  transliteration?: string;
  native: string;
  exampleTarget: string;
  exampleTranslit?: string;
  exampleNative: string;
  mnemonic?: string;
  audioText?: string;
  hanziChars?: string[];
  /** Optional gender/article tag for German (der/die/das) or French (le/la/les/un/une) */
  article?: 'der' | 'die' | 'das' | 'le' | 'la' | 'les' | 'un' | 'une';
}

export type CourseExerciseType =
  | 'flashcard'
  | 'multiple-choice'
  | 'listening'
  | 'pair-match'
  | 'word-bank'
  | 'tone-trainer'
  | 'article-trainer'
  | 'speaking';

export interface ExercisePair {
  id: string;
  target: string;
  translit?: string;
  native: string;
  audioText?: string;
}

export interface CourseExercise {
  id: string;
  type: CourseExerciseType;
  prompt: string;
  targetText?: string;
  transliteration?: string;
  audioText?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  /** For flashcard */
  exampleTarget?: string;
  exampleTranslit?: string;
  exampleNative?: string;
  mnemonic?: string;
  article?: 'der' | 'die' | 'das' | 'le' | 'la' | 'les' | 'un' | 'une';
  /** For pair-match */
  pairs?: ExercisePair[];
  /** For word-bank */
  wordBank?: string[];
  answerTokens?: string[];
  hint?: string;
  /** For tone-trainer (1, 2, 3, 4, or 5 for neutral) */
  correctTone?: 1 | 2 | 3 | 4 | 5;
  syllable?: string;
  /** For article-trainer (German der/die/das or French le/la/les) */
  articleOptions?: string[];
  correctArticle?: string;
  /** For speaking */
  expectedSpeech?: string;
  /** Optional Hanzi stroke practice link */
  strokeChar?: string;
}

export interface CourseLesson {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  xpReward: number;
  estimatedMinutes: number;
  icon: string;
  vocab: CourseVocab[];
  exercises: CourseExercise[];
}

export interface UnitTeachingExample {
  target: string;
  translit?: string;
  meaning: string;
}

export interface UnitTeachingGuide {
  title: string;
  grammarRule: string;
  pronunciationTip: string;
  commonMistake?: string;
  culturalNote: string;
  examples: UnitTeachingExample[];
}

export interface CourseUnit {
  id: string;
  title: string;
  description: string;
  colorTheme: 'emerald' | 'sky' | 'violet' | 'amber' | 'rose';
  emoji: string;
  cefrLevel?: CEFRLevel;
  unitGuide?: UnitTeachingGuide;
  lessons: CourseLesson[];
}

export interface LanguagePairCourse {
  id: string; // e.g. 'fa->de', 'en->fr', 'fa->zh'
  nativeLang: UILanguageId;
  targetLang: ActiveLanguageId;
  title: string;
  subtitle: string;
  units: CourseUnit[];
}

export interface LanguagePack {
  id: AppLanguageId;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  ttsLang: string;
  script: string;
  flagEmoji: string;
  comingSoon: boolean;
  comingSoonLabel?: string;
  units: CourseUnit[];
  lessons: CourseLesson[];
  vocab: CourseVocab[];
  exercises: CourseExercise[];
}
