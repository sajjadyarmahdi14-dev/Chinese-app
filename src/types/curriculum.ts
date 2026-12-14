export type HSKLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface ExampleSentence {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface GrammarPoint {
  pattern: string;
  pinyin: string;
  explanation: string;
  example: ExampleSentence;
}

export interface GrammarIntroCard {
  title: string;
  summary: string;
  grammarPoints: GrammarPoint[];
  culturalNote?: string;
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
  literalBreakdown?: string;
  radicalHint?: string;
  partOfSpeech?: string;
  exampleSentence?: ExampleSentence;
}

export interface CharacterFocus {
  char: string;
  pinyin: string;
  meaning: string;
  radical: string;
  radicalMeaning: string;
  strokeCount?: number;
  mnemonic: string;
  components?: string[];
}

export interface ListeningDrill {
  id: string;
  type: 'listening';
  prompt: string;
  audioText: string;
  audioPinyin?: string;
  options: {
    id: string;
    hanzi?: string;
    pinyin?: string;
    label: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface ToneDrill {
  id: string;
  type: 'tone';
  prompt: string;
  audioText: string;
  baseSyllable: string;
  options: {
    id: string;
    hanzi: string;
    pinyin: string;
    toneNumber: 1 | 2 | 3 | 4 | 5;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface SentenceTile {
  id: string;
  hanzi: string;
  pinyin: string;
}

export interface SentenceBuilderDrill {
  id: string;
  type: 'sentence-builder';
  prompt: string;
  englishPrompt: string;
  tiles: SentenceTile[];
  correctSequence: string[];
  fullHanzi: string;
  fullPinyin: string;
  explanation: string;
}

export interface MatchingPair {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface MatchingDrill {
  id: string;
  type: 'matching';
  prompt: string;
  pairs: MatchingPair[];
  explanation: string;
}

export interface FillBlankDrill {
  id: string;
  type: 'fill-blank';
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  sentencePinyinBefore: string;
  sentencePinyinAfter: string;
  englishTranslation: string;
  options: {
    id: string;
    hanzi: string;
    pinyin: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export type DrillItem =
  | ListeningDrill
  | ToneDrill
  | SentenceBuilderDrill
  | MatchingDrill
  | FillBlankDrill;

export interface LessonData {
  id: string;
  unitId: string;
  order: number;
  title: string;
  description: string;
  xpReward: number;
  estimatedMinutes: number;
  introCard: GrammarIntroCard;
  vocabulary: VocabItem[];
  characters: CharacterFocus[];
  drills: DrillItem[];
}

export interface CurriculumUnit {
  id: string;
  unitNumber: number;
  hskLevel: HSKLevel;
  title: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  lessons: LessonData[];
}

export interface HSKMilestone {
  id: string;
  hskLevel: HSKLevel;
  title: string;
  subtitle: string;
  wordTarget: number;
  topics: string[];
  locked: boolean;
}

export interface CurriculumCatalog {
  version: string;
  units: CurriculumUnit[];
  milestones: HSKMilestone[];
}
