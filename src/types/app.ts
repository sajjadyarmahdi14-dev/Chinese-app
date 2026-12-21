export type AppLanguageId = 'fa' | 'en' | 'zh' | 'fr' | 'de';
/** Languages with full localized UI strings (RTL for fa, LTR for en/zh) */
export type UILanguageId = 'fa' | 'en' | 'zh';
/** All active target languages users can learn in v3.1.0 */
export type ActiveLanguageId = 'fa' | 'en' | 'zh' | 'de' | 'fr';

export interface CourseNodeProgress {
  lessonId: string;
  pairKey: string; // e.g. 'fa->de', 'en->fr', 'fa->zh'
  completed: boolean;
  stars: number; // 1 to 3
  bestAccuracy: number;
  completions: number;
  xpEarned: number;
  lastCompletedAt: number;
}

export interface ResumeState {
  hearts: number;
  lastActiveUnitByPair: Record<string, string>;
  lastActiveLessonByPair: Record<string, string>;
  lastTab?: AppTab;
  learnView?: 'path' | 'hsk';
  updatedAt: number;
}

export type AppTab =
  | 'learn'
  | 'practice'
  | 'dictionary'
  | 'characters'
  | 'review'
  | 'tutor'
  | 'profile';

export type PracticeSection =
  | 'chat'
  | 'novels'
  | 'grammar'
  | 'radicals'
  | 'phrasebook'
  | 'games'
  | 'stories'
  | 'hanzi';

export interface FriendChatProgress {
  scenarioId: string;
  stars: number; // 1 to 3
  bestXp: number;
  spokenTurns: number;
  completions: number;
  completedAt: number;
  lastMessagePreview?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type PinyinDisplayMode = 'both' | 'hanzi-only';

export type SRSRating = 1 | 2 | 3 | 4; // 1 = Again, 2 = Hard, 3 = Good, 4 = Easy

export type SRSReviewMode =
  | 'meaning'
  | 'reverse'
  | 'listening'
  | 'cloze'
  | 'writing'
  | 'shadowing';

export type SRSDeckFilter = 'due' | 'all' | 'slang' | 'saved' | `hsk-${number}`;

export interface SRSCard {
  id: string;
  itemType: 'vocab' | 'character';
  hanzi: string;
  pinyin: string;
  english: string;
  literalBreakdown?: string;
  radicalHint?: string;
  lessonId: string;
  source?: 'lesson' | 'slang' | 'dictionary' | 'story' | 'custom';
  hskLevel?: number;
  exampleHanzi?: string;
  examplePinyin?: string;
  exampleEnglish?: string;
  usageNote?: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt?: number;
  lapses: number;
  createdAt: number;
}

export interface DictionaryExample {
  hanzi: string;
  pinyin: string;
  english: string;
}

export type CedictCompactTuple = [
  simplified: string,
  traditionalIfDiff: string,
  pinyin: string,
  pinyinNormalized: string,
  definitions: string[],
  hskLevel: number,
];

export interface DictionaryEntry {
  id: string;
  hanzi: string;
  traditional?: string;
  pinyin: string;
  pinyinNormalized: string;
  pinyinNumbered: string;
  english: string;
  definitions?: string[];
  partOfSpeech?: string;
  register?: 'casual' | 'neutral' | 'formal' | 'slang' | 'idiom';
  usageNote?: string;
  hskLevel?: number;
  category?: string;
  source: 'curriculum' | 'slang' | 'core' | 'cedict' | 'ai-cached';
  examples: DictionaryExample[];
}

export interface ArcadeHighScores {
  toneRush: number;
  hanziRain: number;
  radicalMatch: number;
  radicalHunt?: number;
}

export type OnboardingLevel = 'beginner' | 'basics' | 'intermediate';

export interface OnboardingState {
  completed: boolean;
  hasSeenIntro?: boolean;
  hasCompletedOnboarding?: boolean;
  level?: OnboardingLevel;
  nativeLang?: UILanguageId;
  targetLang?: ActiveLanguageId;
  completedAt?: number;
}

export interface TutorPrefillRequest {
  scenarioId?: string;
  starterNote?: string;
  initialPrompt?: string;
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

export type TTSEnginePreference = 'auto' | 'online' | 'offline';

export interface UserSettings {
  theme: ThemeMode;
  pinyinMode: PinyinDisplayMode;
  ttsVoiceURI: string;
  ttsSpeed: 'normal' | 'slow';
  ttsEngine: TTSEnginePreference;
  showStrokeHints: boolean;
  soundEffectsEnabled: boolean;
  unlimitedHearts: boolean;
  nativeLang?: UILanguageId;
  targetLang?: ActiveLanguageId;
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

export type AITutorMode = 'chat' | 'grammar' | 'exam' | 'story';

export interface AITutorCorrection {
  isCorrect: boolean;
  correctedHanzi: string;
  correctedPinyin: string;
  explanation: string;
}

export interface AITutorVocabItem {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface AITutorQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AITutorSession {
  id: string;
  title: string;
  mode: AITutorMode;
  scenarioId: string;
  hskLevel: number;
  createdAt: number;
  updatedAt: number;
}

export interface AITutorMessage {
  id: string;
  role: 'user' | 'assistant';
  sessionId?: string;
  scenarioId?: string;
  mode?: AITutorMode;
  rawText: string;
  hanzi?: string;
  pinyin?: string;
  english?: string;
  grammarTip?: string;
  correction?: AITutorCorrection;
  vocabItems?: AITutorVocabItem[];
  quizQuestion?: AITutorQuizQuestion;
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
  arcadeHighScores?: ArcadeHighScores;
  claimedChests?: string[];
  friendChatProgress?: Record<string, FriendChatProgress>;
  completedNovelChapters?: string[];
  bookmarkedGrammarIds?: string[];
}
