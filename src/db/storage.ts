import Dexie, { type Table } from 'dexie';
import type {
  AIProviderConfig,
  AITutorMessage,
  AITutorSession,
  AppBackupPayload,
  ArcadeHighScores,
  CedictCompactTuple,
  CourseNodeProgress,
  ResumeState,
  DictionaryEntry,
  FriendChatProgress,
  LessonProgress,
  OnboardingState,
  SRSCard,
  UnlockedCharacterRecord,
  UserSettings,
  UserStats,
} from '../types/app';
import type { CharacterFocus } from '../types/curriculum';

export interface HanziStrokeCacheEntry {
  char: string;
  data: unknown;
  cachedAt: number;
}

export interface CachedDictionaryRecord extends DictionaryEntry {
  createdAt: number;
}

export interface CedictCacheRecord {
  key: string;
  version: string;
  count: number;
  entries: CedictCompactTuple[];
  cachedAt: number;
}

class HanziPathDatabase extends Dexie {
  lessonProgress!: Table<LessonProgress, string>;
  srsCards!: Table<SRSCard, string>;
  unlockedCharacters!: Table<UnlockedCharacterRecord, string>;
  hanziStrokeCache!: Table<HanziStrokeCacheEntry, string>;
  aiMessages!: Table<AITutorMessage, string>;
  aiSessions!: Table<AITutorSession, string>;
  customDictCache!: Table<CachedDictionaryRecord, string>;
  cedictCache!: Table<CedictCacheRecord, string>;

  constructor() {
    super('HanziPathDB');
    this.version(1).stores({
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      srsCards: 'id, dueAt, lessonId, itemType',
      unlockedCharacters: 'char, lessonId, mastered, unlockedAt',
      hanziStrokeCache: 'char, cachedAt',
      aiMessages: 'id, createdAt, scenarioId',
    });
    this.version(2).stores({
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      srsCards: 'id, dueAt, lessonId, itemType',
      unlockedCharacters: 'char, lessonId, mastered, unlockedAt',
      hanziStrokeCache: 'char, cachedAt',
      aiMessages: 'id, createdAt, scenarioId',
      customDictCache: 'id, hanzi, pinyinNormalized, createdAt',
    });
    this.version(3).stores({
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      srsCards: 'id, dueAt, lessonId, itemType',
      unlockedCharacters: 'char, lessonId, mastered, unlockedAt',
      hanziStrokeCache: 'char, cachedAt',
      aiMessages: 'id, sessionId, createdAt, scenarioId',
      aiSessions: 'id, updatedAt, mode',
      customDictCache: 'id, hanzi, pinyinNormalized, createdAt',
    });
    this.version(4).stores({
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      srsCards: 'id, dueAt, lessonId, itemType',
      unlockedCharacters: 'char, lessonId, mastered, unlockedAt',
      hanziStrokeCache: 'char, cachedAt',
      aiMessages: 'id, sessionId, createdAt, scenarioId',
      aiSessions: 'id, updatedAt, mode',
      customDictCache: 'id, hanzi, pinyinNormalized, createdAt',
      cedictCache: 'key, cachedAt',
    });
  }
}

export const db = new HanziPathDatabase();

const STORAGE_KEYS = {
  STATS: 'hanzipath_stats_v1',
  SETTINGS: 'hanzipath_settings_v1',
  AI_CONFIG: 'hanzipath_ai_config_v1',
  PINYIN_SCORE: 'hanzipath_pinyin_score_v1',
  ARCADE_SCORES: 'hanzipath_arcade_scores_v1',
  ARCADE_DAILY: 'hanzipath_arcade_daily_v1',
  ONBOARDING: 'hanzipath_onboarding_v1',
  CLAIMED_CHESTS: 'hanzipath_claimed_chests_v1',
  RECENT_DICT_SEARCHES: 'hanzipath_recent_dict_v1',
  FRIEND_CHATS: 'hanzipath_friend_chats_v1',
  NOVEL_CHAPTERS: 'hanzipath_novel_chapters_v1',
  GRAMMAR_BOOKMARKS: 'hanzipath_grammar_bookmarks_v1',
  COURSE_PROGRESS: 'hanzipath_course_progress_v3',
  RESUME_STATE: 'hanzipath_resume_state_v3',
} as const;

function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage errors in restricted environments
  }
}

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

export const DEFAULT_STATS: UserStats = {
  xp: 0,
  streakDays: 0,
  lastActiveDate: '',
  totalReviews: 0,
  dailyGoalXp: 50,
  todayXp: 0,
  todayDate: getLocalDateString(),
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  pinyinMode: 'both',
  ttsVoiceURI: '',
  ttsSpeed: 'normal',
  ttsEngine: 'auto',
  showStrokeHints: true,
  soundEffectsEnabled: true,
  unlimitedHearts: false,
  nativeLang: 'en',
  targetLang: 'zh',
};

export const DEFAULT_AI_CONFIG: AIProviderConfig = {
  baseUrl: 'https://openrouter.ai/api/v1',
  apiKey: '',
  selectedModel: '',
  showAllModels: false,
};

export function loadStats(): UserStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    if (!raw) return { ...DEFAULT_STATS, todayDate: getLocalDateString() };
    const parsed = JSON.parse(raw) as Partial<UserStats>;
    const today = getLocalDateString();
    const yesterday = getYesterdayDateString();
    const sameDay = parsed.todayDate === today;
    const streakBroken =
      parsed.lastActiveDate &&
      parsed.lastActiveDate !== today &&
      parsed.lastActiveDate !== yesterday;

    return {
      ...DEFAULT_STATS,
      ...parsed,
      todayDate: today,
      todayXp: sameDay ? parsed.todayXp ?? 0 : 0,
      streakDays: streakBroken ? 0 : parsed.streakDays ?? 0,
    };
  } catch {
    return { ...DEFAULT_STATS, todayDate: getLocalDateString() };
  }
}

export function saveStats(stats: UserStats): void {
  safeSetItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
}

export function awardXPAndUpdateStreak(xpDelta: number): UserStats {
  const current = loadStats();
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();

  let newStreak = current.streakDays;
  if (current.lastActiveDate === today) {
    newStreak = Math.max(1, current.streakDays);
  } else if (current.lastActiveDate === yesterday || !current.lastActiveDate) {
    newStreak = current.streakDays + 1;
  } else {
    newStreak = 1;
  }

  const next: UserStats = {
    ...current,
    xp: current.xp + Math.max(0, xpDelta),
    todayXp: (current.todayDate === today ? current.todayXp : 0) + Math.max(0, xpDelta),
    todayDate: today,
    lastActiveDate: today,
    streakDays: newStreak,
  };
  saveStats(next);
  return next;
}

export function incrementReviewCount(): UserStats {
  const current = loadStats();
  const next: UserStats = {
    ...current,
    totalReviews: current.totalReviews + 1,
  };
  saveStats(next);
  return next;
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  safeSetItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadAIConfig(): AIProviderConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AI_CONFIG);
    if (!raw) return { ...DEFAULT_AI_CONFIG };
    return { ...DEFAULT_AI_CONFIG, ...(JSON.parse(raw) as Partial<AIProviderConfig>) };
  } catch {
    return { ...DEFAULT_AI_CONFIG };
  }
}

export function saveAIConfig(config: AIProviderConfig): void {
  safeSetItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(config));
}

export function loadPinyinLabScore(): { attempts: number; correct: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PINYIN_SCORE);
    if (!raw) return { attempts: 0, correct: 0 };
    const parsed = JSON.parse(raw) as { attempts?: number; correct?: number };
    return {
      attempts: Number(parsed.attempts ?? 0),
      correct: Number(parsed.correct ?? 0),
    };
  } catch {
    return { attempts: 0, correct: 0 };
  }
}

export function savePinyinLabScore(score: { attempts: number; correct: number }): void {
  safeSetItem(STORAGE_KEYS.PINYIN_SCORE, JSON.stringify(score));
}

export const DEFAULT_ARCADE_SCORES: ArcadeHighScores = {
  toneRush: 0,
  hanziRain: 0,
  radicalMatch: 0,
  radicalHunt: 0,
};

export function loadArcadeScores(): ArcadeHighScores {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARCADE_SCORES);
    if (!raw) return { ...DEFAULT_ARCADE_SCORES };
    const parsed = JSON.parse(raw) as Partial<ArcadeHighScores>;
    return {
      toneRush: Number(parsed.toneRush ?? 0),
      hanziRain: Number(parsed.hanziRain ?? 0),
      radicalMatch: Number(parsed.radicalMatch ?? 0),
      radicalHunt: Number(parsed.radicalHunt ?? 0),
    };
  } catch {
    return { ...DEFAULT_ARCADE_SCORES };
  }
}

export function loadDailyArcadeScores(): ArcadeHighScores {
  const today = getLocalDateString();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARCADE_DAILY);
    if (!raw) return { ...DEFAULT_ARCADE_SCORES };
    const parsed = JSON.parse(raw) as { date?: string; scores?: Partial<ArcadeHighScores> };
    if (parsed.date !== today || !parsed.scores) {
      return { ...DEFAULT_ARCADE_SCORES };
    }
    return {
      toneRush: Number(parsed.scores.toneRush ?? 0),
      hanziRain: Number(parsed.scores.hanziRain ?? 0),
      radicalMatch: Number(parsed.scores.radicalMatch ?? 0),
      radicalHunt: Number(parsed.scores.radicalHunt ?? 0),
    };
  } catch {
    return { ...DEFAULT_ARCADE_SCORES };
  }
}

export function saveArcadeScore(
  game: keyof ArcadeHighScores,
  score: number
): ArcadeHighScores {
  const cleanScore = Math.max(0, Math.round(score));
  const current = loadArcadeScores();
  const next: ArcadeHighScores = {
    ...current,
    [game]: Math.max(current[game] ?? 0, cleanScore),
  };
  safeSetItem(STORAGE_KEYS.ARCADE_SCORES, JSON.stringify(next));

  const daily = loadDailyArcadeScores();
  const nextDaily: ArcadeHighScores = {
    ...daily,
    [game]: Math.max(daily[game] ?? 0, cleanScore),
  };
  safeSetItem(
    STORAGE_KEYS.ARCADE_DAILY,
    JSON.stringify({ date: getLocalDateString(), scores: nextDaily })
  );

  return next;
}

export function loadOnboardingState(): OnboardingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ONBOARDING);
    if (!raw) return { completed: false, hasSeenIntro: false, hasCompletedOnboarding: false };
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    const done = Boolean(parsed.completed || parsed.hasCompletedOnboarding);
    return {
      completed: done,
      hasCompletedOnboarding: done,
      hasSeenIntro: Boolean(parsed.hasSeenIntro || done),
      level: parsed.level,
      nativeLang: parsed.nativeLang,
      targetLang: parsed.targetLang,
      completedAt: parsed.completedAt,
    };
  } catch {
    return { completed: false, hasSeenIntro: false, hasCompletedOnboarding: false };
  }
}

export function saveOnboardingState(state: OnboardingState): void {
  safeSetItem(STORAGE_KEYS.ONBOARDING, JSON.stringify(state));
}

export async function addWordToSRS(item: {
  hanzi: string;
  pinyin: string;
  english: string;
  literalBreakdown?: string;
  radicalHint?: string;
  lessonId?: string;
  source?: SRSCard['source'];
  hskLevel?: number;
  exampleHanzi?: string;
  examplePinyin?: string;
  exampleEnglish?: string;
  usageNote?: string;
}): Promise<'added' | 'exists'> {
  const cleanHanzi = item.hanzi.trim();
  const id = `vocab:${cleanHanzi}`;
  const existing = await db.srsCards.get(id);
  const now = Date.now();
  if (existing) {
    // Enrich missing metadata without resetting user review progress
    await db.srsCards.put({
      ...existing,
      source: existing.source ?? item.source,
      hskLevel: existing.hskLevel ?? item.hskLevel,
      exampleHanzi: existing.exampleHanzi ?? item.exampleHanzi,
      examplePinyin: existing.examplePinyin ?? item.examplePinyin,
      exampleEnglish: existing.exampleEnglish ?? item.exampleEnglish,
      usageNote: existing.usageNote ?? item.usageNote,
    });
    return 'exists';
  }
  await db.srsCards.put({
    id,
    itemType: 'vocab',
    hanzi: cleanHanzi,
    pinyin: item.pinyin.trim(),
    english: item.english.trim(),
    literalBreakdown: item.literalBreakdown,
    radicalHint: item.radicalHint,
    lessonId: item.lessonId ?? (item.source === 'slang' ? 'slang' : 'custom'),
    source: item.source ?? 'custom',
    hskLevel: item.hskLevel,
    exampleHanzi: item.exampleHanzi,
    examplePinyin: item.examplePinyin,
    exampleEnglish: item.exampleEnglish,
    usageNote: item.usageNote,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: now,
    lapses: 0,
    createdAt: now,
  });
  return 'added';
}

export async function saveDictionaryEntryToCache(
  entry: DictionaryEntry
): Promise<void> {
  await db.customDictCache.put({
    ...entry,
    source: 'ai-cached',
    createdAt: Date.now(),
  });
}

export async function getCachedDictionaryEntries(): Promise<CachedDictionaryRecord[]> {
  return db.customDictCache.orderBy('createdAt').reverse().toArray();
}

export async function loadCedictFromIDB(): Promise<CedictCacheRecord | undefined> {
  try {
    return await db.cedictCache.get('cedict-compact-v2');
  } catch {
    return undefined;
  }
}

export async function saveCedictToIDB(
  entries: CedictCompactTuple[],
  version = '2'
): Promise<void> {
  try {
    await db.cedictCache.put({
      key: 'cedict-compact-v2',
      version,
      count: entries.length,
      entries,
      cachedAt: Date.now(),
    });
  } catch {
    // Ignore IDB quota / private mode issues cleanly
  }
}

export function loadRecentDictSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_DICT_SEARCHES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveRecentDictSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return loadRecentDictSearches();
  const next = [
    clean,
    ...loadRecentDictSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, 10);
  safeSetItem(STORAGE_KEYS.RECENT_DICT_SEARCHES, JSON.stringify(next));
  return next;
}

export function clearRecentDictSearches(): void {
  safeRemoveItem(STORAGE_KEYS.RECENT_DICT_SEARCHES);
}

export async function createAISession(session: AITutorSession): Promise<void> {
  await db.aiSessions.put(session);
}

export async function listAISessions(): Promise<AITutorSession[]> {
  return db.aiSessions.orderBy('updatedAt').reverse().toArray();
}

export async function touchAISession(
  sessionId: string,
  title?: string
): Promise<void> {
  const existing = await db.aiSessions.get(sessionId);
  if (!existing) return;
  await db.aiSessions.put({
    ...existing,
    ...(title ? { title } : {}),
    updatedAt: Date.now(),
  });
}

export async function deleteAISession(sessionId: string): Promise<void> {
  await db.transaction('rw', db.aiSessions, db.aiMessages, async () => {
    await db.aiSessions.delete(sessionId);
    await db.aiMessages.where('sessionId').equals(sessionId).delete();
  });
}

export async function getAISessionMessages(sessionId: string): Promise<AITutorMessage[]> {
  return db.aiMessages.where('sessionId').equals(sessionId).sortBy('createdAt');
}

export async function getAllLessonProgress(): Promise<LessonProgress[]> {
  return db.lessonProgress.toArray();
}

export async function saveLessonCompletion(
  lessonId: string,
  accuracy: number,
  xpEarned: number
): Promise<void> {
  const existing = await db.lessonProgress.get(lessonId);
  const record: LessonProgress = {
    lessonId,
    completed: true,
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
    completions: (existing?.completions ?? 0) + 1,
    lastCompletedAt: Date.now(),
    xpEarned: (existing?.xpEarned ?? 0) + xpEarned,
  };
  await db.lessonProgress.put(record);
}

export async function unlockCharacters(
  characters: CharacterFocus[],
  lessonId: string
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.unlockedCharacters, async () => {
    for (const item of characters) {
      const existing = await db.unlockedCharacters.get(item.char);
      if (!existing) {
        await db.unlockedCharacters.put({
          char: item.char,
          pinyin: item.pinyin,
          meaning: item.meaning,
          radical: item.radical,
          radicalMeaning: item.radicalMeaning,
          mnemonic: item.mnemonic,
          components: item.components,
          lessonId,
          practiceCount: 0,
          mastered: false,
          unlockedAt: now,
        });
      }
    }
  });
}

export async function markCharacterPracticed(
  char: string,
  completedQuiz = false
): Promise<void> {
  const existing = await db.unlockedCharacters.get(char);
  if (!existing) return;
  const nextCount = existing.practiceCount + 1;
  await db.unlockedCharacters.put({
    ...existing,
    practiceCount: nextCount,
    mastered: existing.mastered || completedQuiz || nextCount >= 3,
  });
}

export async function getAllUnlockedCharacters(): Promise<UnlockedCharacterRecord[]> {
  return db.unlockedCharacters.orderBy('unlockedAt').toArray();
}

export async function exportAllProgress(): Promise<AppBackupPayload> {
  const [lessonProgress, srsCards, unlockedCharacters] = await Promise.all([
    db.lessonProgress.toArray(),
    db.srsCards.toArray(),
    db.unlockedCharacters.toArray(),
  ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    stats: loadStats(),
    settings: loadSettings(),
    lessonProgress,
    srsCards,
    unlockedCharacters,
    pinyinLabScore: loadPinyinLabScore(),
    arcadeHighScores: loadArcadeScores(),
    claimedChests: loadClaimedChests(),
    friendChatProgress: loadFriendChatProgress(),
    completedNovelChapters: loadCompletedNovelChapters(),
    bookmarkedGrammarIds: loadBookmarkedGrammarIds(),
  };
}

export function loadCompletedNovelChapters(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOVEL_CHAPTERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markNovelChapterCompleted(chapterId: string): string[] {
  const existing = loadCompletedNovelChapters();
  if (existing.includes(chapterId)) return existing;
  const next = [...existing, chapterId];
  safeSetItem(STORAGE_KEYS.NOVEL_CHAPTERS, JSON.stringify(next));
  return next;
}

export function loadBookmarkedGrammarIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GRAMMAR_BOOKMARKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleBookmarkedGrammarId(guideId: string): string[] {
  const existing = loadBookmarkedGrammarIds();
  const next = existing.includes(guideId)
    ? existing.filter((id) => id !== guideId)
    : [...existing, guideId];
  safeSetItem(STORAGE_KEYS.GRAMMAR_BOOKMARKS, JSON.stringify(next));
  return next;
}

export function loadFriendChatProgress(): Record<string, FriendChatProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FRIEND_CHATS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, FriendChatProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveFriendChatProgress(
  scenarioId: string,
  stars: number,
  xpEarned: number,
  spokenTurns: number,
  lastMessagePreview?: string
): Record<string, FriendChatProgress> {
  const all = loadFriendChatProgress();
  const prev = all[scenarioId];
  const nextRecord: FriendChatProgress = {
    scenarioId,
    stars: Math.max(prev?.stars ?? 0, Math.min(3, Math.max(1, stars))),
    bestXp: Math.max(prev?.bestXp ?? 0, xpEarned),
    spokenTurns: Math.max(prev?.spokenTurns ?? 0, spokenTurns),
    completions: (prev?.completions ?? 0) + 1,
    completedAt: Date.now(),
    lastMessagePreview: lastMessagePreview ?? prev?.lastMessagePreview,
  };
  const updated = { ...all, [scenarioId]: nextRecord };
  safeSetItem(STORAGE_KEYS.FRIEND_CHATS, JSON.stringify(updated));
  return updated;
}

export function loadClaimedChests(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLAIMED_CHESTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markChestClaimed(chestId: string): string[] {
  const existing = loadClaimedChests();
  if (existing.includes(chestId)) return existing;
  const next = [...existing, chestId];
  safeSetItem(STORAGE_KEYS.CLAIMED_CHESTS, JSON.stringify(next));
  return next;
}

export async function importAllProgress(rawJson: string): Promise<{
  lessons: number;
  srsCards: number;
  characters: number;
}> {
  const parsed = JSON.parse(rawJson) as Partial<AppBackupPayload>;
  if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
    throw new Error('Invalid jellyling backup file (unsupported or missing schemaVersion).');
  }

  if (parsed.stats) {
    saveStats({ ...DEFAULT_STATS, ...parsed.stats });
  }
  if (parsed.settings) {
    saveSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
  }
  if (parsed.pinyinLabScore) {
    savePinyinLabScore(parsed.pinyinLabScore);
  }
  if (parsed.arcadeHighScores) {
    safeSetItem(STORAGE_KEYS.ARCADE_SCORES, JSON.stringify(parsed.arcadeHighScores));
  }
  if (Array.isArray(parsed.claimedChests)) {
    safeSetItem(STORAGE_KEYS.CLAIMED_CHESTS, JSON.stringify(parsed.claimedChests));
  }
  if (parsed.friendChatProgress && typeof parsed.friendChatProgress === 'object') {
    safeSetItem(STORAGE_KEYS.FRIEND_CHATS, JSON.stringify(parsed.friendChatProgress));
  }
  if (Array.isArray(parsed.completedNovelChapters)) {
    safeSetItem(
      STORAGE_KEYS.NOVEL_CHAPTERS,
      JSON.stringify(parsed.completedNovelChapters)
    );
  }
  if (Array.isArray(parsed.bookmarkedGrammarIds)) {
    safeSetItem(
      STORAGE_KEYS.GRAMMAR_BOOKMARKS,
      JSON.stringify(parsed.bookmarkedGrammarIds)
    );
  }

  const lessons = Array.isArray(parsed.lessonProgress)
    ? parsed.lessonProgress.filter((l): l is LessonProgress => Boolean(l && typeof l.lessonId === 'string'))
    : [];
  const cards = Array.isArray(parsed.srsCards)
    ? parsed.srsCards.filter((c): c is SRSCard => Boolean(c && typeof c.id === 'string' && typeof c.hanzi === 'string'))
    : [];
  const chars = Array.isArray(parsed.unlockedCharacters)
    ? parsed.unlockedCharacters.filter((ch): ch is UnlockedCharacterRecord => Boolean(ch && typeof ch.char === 'string'))
    : [];

  await db.transaction(
    'rw',
    db.lessonProgress,
    db.srsCards,
    db.unlockedCharacters,
    async () => {
      await db.lessonProgress.clear();
      await db.srsCards.clear();
      await db.unlockedCharacters.clear();
      if (lessons.length > 0) await db.lessonProgress.bulkPut(lessons);
      if (cards.length > 0) await db.srsCards.bulkPut(cards);
      if (chars.length > 0) await db.unlockedCharacters.bulkPut(chars);
    }
  );

  return {
    lessons: lessons.length,
    srsCards: cards.length,
    characters: chars.length,
  };
}

export async function resetAllProgress(): Promise<void> {
  safeRemoveItem(STORAGE_KEYS.STATS);
  safeRemoveItem(STORAGE_KEYS.PINYIN_SCORE);
  safeRemoveItem(STORAGE_KEYS.ARCADE_SCORES);
  safeRemoveItem(STORAGE_KEYS.ARCADE_DAILY);
  safeRemoveItem(STORAGE_KEYS.CLAIMED_CHESTS);
  safeRemoveItem(STORAGE_KEYS.FRIEND_CHATS);
  safeRemoveItem(STORAGE_KEYS.NOVEL_CHAPTERS);
  safeRemoveItem(STORAGE_KEYS.GRAMMAR_BOOKMARKS);
  safeRemoveItem(STORAGE_KEYS.RECENT_DICT_SEARCHES);
  await db.transaction(
    'rw',
    [
      db.lessonProgress,
      db.srsCards,
      db.unlockedCharacters,
      db.aiMessages,
      db.aiSessions,
      db.customDictCache,
    ],
    async () => {
      await db.lessonProgress.clear();
      await db.srsCards.clear();
      await db.unlockedCharacters.clear();
      await db.aiMessages.clear();
      await db.aiSessions.clear();
      await db.customDictCache.clear();
    }
  );
}


export function loadCourseProgress(): Record<string, CourseNodeProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COURSE_PROGRESS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CourseNodeProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCourseNodeProgress(record: CourseNodeProgress): Record<string, CourseNodeProgress> {
  const current = loadCourseProgress();
  const compositeKey = `${record.pairKey}::${record.lessonId}`;
  const prev = current[compositeKey];
  const nextRecord: CourseNodeProgress = prev
    ? {
        ...record,
        completed: true,
        stars: Math.max(prev.stars, record.stars),
        bestAccuracy: Math.max(prev.bestAccuracy, record.bestAccuracy),
        completions: prev.completions + 1,
        xpEarned: prev.xpEarned + record.xpEarned,
      }
    : record;
  const updated = { ...current, [compositeKey]: nextRecord };
  safeSetItem(STORAGE_KEYS.COURSE_PROGRESS, JSON.stringify(updated));
  return updated;
}


export const DEFAULT_RESUME_STATE: ResumeState = {
  hearts: 5,
  lastActiveUnitByPair: {},
  lastActiveLessonByPair: {},
  lastTab: 'learn',
  learnView: 'path',
  updatedAt: 0,
};

export function loadResumeState(): ResumeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESUME_STATE);
    if (!raw) return { ...DEFAULT_RESUME_STATE, lastActiveUnitByPair: {}, lastActiveLessonByPair: {} };
    const parsed = JSON.parse(raw) as Partial<ResumeState>;
    return {
      hearts: typeof parsed.hearts === 'number' && parsed.hearts >= 0 && parsed.hearts <= 5 ? parsed.hearts : 5,
      lastActiveUnitByPair: parsed.lastActiveUnitByPair && typeof parsed.lastActiveUnitByPair === 'object' ? parsed.lastActiveUnitByPair : {},
      lastActiveLessonByPair: parsed.lastActiveLessonByPair && typeof parsed.lastActiveLessonByPair === 'object' ? parsed.lastActiveLessonByPair : {},
      lastTab: parsed.lastTab ?? 'learn',
      learnView: parsed.learnView ?? 'path',
      updatedAt: Number(parsed.updatedAt ?? 0),
    };
  } catch {
    return { ...DEFAULT_RESUME_STATE, lastActiveUnitByPair: {}, lastActiveLessonByPair: {} };
  }
}

export function saveResumeState(patch: Partial<ResumeState>): ResumeState {
  const current = loadResumeState();
  const next: ResumeState = {
    ...current,
    ...patch,
    lastActiveUnitByPair: patch.lastActiveUnitByPair
      ? { ...current.lastActiveUnitByPair, ...patch.lastActiveUnitByPair }
      : current.lastActiveUnitByPair,
    lastActiveLessonByPair: patch.lastActiveLessonByPair
      ? { ...current.lastActiveLessonByPair, ...patch.lastActiveLessonByPair }
      : current.lastActiveLessonByPair,
    updatedAt: Date.now(),
  };
  safeSetItem(STORAGE_KEYS.RESUME_STATE, JSON.stringify(next));
  return next;
}
