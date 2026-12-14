export type AppTab = 'learn' | 'characters' | 'review' | 'tutor' | 'profile';

export type ThemeMode = 'light' | 'dark' | 'system';

export type PinyinDisplayMode = 'both' | 'hanzi-only';

export type SRSRating = 1 | 2 | 3 | 4; // 1 = Again, 2 = Hard, 3 = Good, 4 = Easy

export type SRSReviewMode = 'meaning' | 'listening' | 'writing';

export interface SRSCard {
  id: string;
  itemType: 'vocab' | 'character';
  hanzi: string;
  pinyin: string;
  english: string;
  literalBreakdown?: string;
  radicalHint?: string;
  lessonId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt?: number;
  lapses: number;
  createdAt: number;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestAccuracy: number;
  completions: number;
  lastCompletedAt: number;
  xpEarned: number;
}

export interface UnlockedCharacterRecord {
  char: string;
  pinyin: string;
  meaning: string;
  radical: string;
  radicalMeaning: string;
  mnemonic: string;
  components?: string[];
  lessonId: string;
  practiceCount: number;
  mastered: boolean;
  unlockedAt: number;
}

export interface UserStats {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  totalReviews: number;
  dailyGoalXp: number;
  todayXp: number;
  todayDate: string;
}

export interface UserSettings {
  theme: ThemeMode;
  pinyinMode: PinyinDisplayMode;
  ttsVoiceURI: string;
  ttsSpeed: 'normal' | 'slow';
  showStrokeHints: boolean;
}

export interface AIProviderConfig {
  baseUrl: string;
  apiKey: string;
  selectedModel: string;
  showAllModels: boolean;
}

export interface AIModelInfo {
  id: string;
  name?: string;
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
  };
  context_length?: number;
  isFree: boolean;
}

export interface AITutorMessage {
  id: string;
  role: 'user' | 'assistant';
  scenarioId?: string;
  rawText: string;
  hanzi?: string;
  pinyin?: string;
  english?: string;
  grammarTip?: string;
  createdAt: number;
}

export interface AppBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  stats: UserStats;
  settings: UserSettings;
  lessonProgress: LessonProgress[];
  srsCards: SRSCard[];
  unlockedCharacters: UnlockedCharacterRecord[];
  pinyinLabScore: {
    attempts: number;
    correct: number;
  };
}
