import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AIProviderConfig,
  AppTab,
  LessonProgress,
  OnboardingLevel,
  OnboardingState,
  PracticeSection,
  SRSCard,
  TutorPrefillRequest,
  UnlockedCharacterRecord,
  UserSettings,
  UserStats,
} from '../types/app';
import type { HSKLevel } from '../types/curriculum';
import {
  DEFAULT_STATS,
  awardXPAndUpdateStreak,
  db,
  getAllLessonProgress,
  getAllUnlockedCharacters,
  loadAIConfig,
  loadOnboardingState,
  loadSettings,
  loadStats,
  saveAIConfig,
  saveOnboardingState,
  saveSettings,
  saveStats,
} from '../db/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  practiceSection: PracticeSection;
  setPracticeSection: (section: PracticeSection) => void;
  openPracticeSection: (section: PracticeSection) => void;
  skillTreeLevel: 'all' | HSKLevel;
  setSkillTreeLevel: (level: 'all' | HSKLevel) => void;
  tutorPrefill: TutorPrefillRequest | null;
  openAITutorWithContext: (req: TutorPrefillRequest) => void;
  clearTutorPrefill: () => void;
  focusedGrammarId: string | null;
  openGrammarGuide: (guideId?: string) => void;
  clearFocusedGrammar: () => void;
  onboardingState: OnboardingState;
  completeOnboarding: (
    level: OnboardingLevel,
    targetAction?: 'pinyin' | 'hsk1' | 'hsk3' | 'stories'
  ) => void;
  reopenOnboarding: () => void;
  stats: UserStats;
  settings: UserSettings;
  aiConfig: AIProviderConfig;
  lessonProgress: Record<string, LessonProgress>;
  unlockedCharacters: UnlockedCharacterRecord[];
  dueSrsCount: number;
  totalSrsCount: number;
  isOnline: boolean;
  canInstallPWA: boolean;
  triggerInstallPWA: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => void;
  updateAIConfig: (patch: Partial<AIProviderConfig>) => void;
  addXP: (xp: number) => void;
  refreshData: () => Promise<void>;
  activeLessonId: string | null;
  openLesson: (lessonId: string) => void;
  closeLesson: () => void;
  showPinyinLab: boolean;
  openPinyinLab: () => void;
  closePinyinLab: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<AppTab>('learn');
  const [practiceSection, setPracticeSection] = useState<PracticeSection>('chat');
  const [skillTreeLevel, setSkillTreeLevel] = useState<'all' | HSKLevel>('all');
  const [tutorPrefill, setTutorPrefill] = useState<TutorPrefillRequest | null>(null);
  const [focusedGrammarId, setFocusedGrammarId] = useState<string | null>(null);
  const [onboardingState, setOnboardingState] = useState<OnboardingState>(() =>
    loadOnboardingState()
  );
  const [stats, setStats] = useState<UserStats>(() => loadStats());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [aiConfig, setAiConfig] = useState<AIProviderConfig>(() => loadAIConfig());
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>({});
  const [unlockedCharacters, setUnlockedCharacters] = useState<UnlockedCharacterRecord[]>([]);
  const [dueSrsCount, setDueSrsCount] = useState(0);
  const [totalSrsCount, setTotalSrsCount] = useState(0);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showPinyinLab, setShowPinyinLab] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshData = useCallback(async () => {
    const [progressArr, chars, cards] = await Promise.all([
      getAllLessonProgress(),
      getAllUnlockedCharacters(),
      db.srsCards.toArray(),
    ]);

    const map: Record<string, LessonProgress> = {};
    for (const p of progressArr) {
      map[p.lessonId] = p;
    }

    const now = Date.now();
    const due = cards.filter((c: SRSCard) => c.dueAt <= now).length;

    setLessonProgress(map);
    setUnlockedCharacters(chars);
    setDueSrsCount(due);
    setTotalSrsCount(cards.length);
    setStats(loadStats());
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', shouldDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Online / offline & PWA install prompt listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateAIConfig = useCallback((patch: Partial<AIProviderConfig>) => {
    setAiConfig((prev) => {
      const next = { ...prev, ...patch };
      saveAIConfig(next);
      return next;
    });
  }, []);

  const addXP = useCallback((xp: number) => {
    const updated = awardXPAndUpdateStreak(xp);
    setStats(updated);
  }, []);

  const triggerInstallPWA = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('HanziPath installed!');
    }
  }, [installPrompt, showToast]);

  const openLesson = useCallback((lessonId: string) => {
    setShowPinyinLab(false);
    setActiveLessonId(lessonId);
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
    void refreshData();
  }, [refreshData]);

  const openPinyinLab = useCallback(() => {
    setActiveLessonId(null);
    setShowPinyinLab(true);
  }, []);

  const closePinyinLab = useCallback(() => {
    setShowPinyinLab(false);
    void refreshData();
  }, [refreshData]);

  const setActiveTab = useCallback((tab: AppTab) => {
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setActiveTabState(tab);
  }, []);

  const openPracticeSection = useCallback((section: PracticeSection) => {
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setPracticeSection(section);
    setActiveTabState('practice');
  }, []);

  const openAITutorWithContext = useCallback((req: TutorPrefillRequest) => {
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setTutorPrefill(req);
    setActiveTabState('tutor');
  }, []);

  const clearTutorPrefill = useCallback(() => {
    setTutorPrefill(null);
  }, []);

  const openGrammarGuide = useCallback((guideId?: string) => {
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setFocusedGrammarId(guideId ?? null);
    setPracticeSection('grammar');
    setActiveTabState('practice');
  }, []);

  const clearFocusedGrammar = useCallback(() => {
    setFocusedGrammarId(null);
  }, []);

  const completeOnboarding = useCallback(
    (level: OnboardingLevel, targetAction?: 'pinyin' | 'hsk1' | 'hsk3' | 'stories') => {
      const next: OnboardingState = {
        completed: true,
        level,
        completedAt: Date.now(),
      };
      saveOnboardingState(next);
      setOnboardingState(next);

      const route =
        targetAction ??
        (level === 'beginner' ? 'pinyin' : level === 'basics' ? 'hsk1' : 'hsk3');

      if (route === 'pinyin') {
        setActiveTabState('learn');
        setSkillTreeLevel(1);
        setActiveLessonId(null);
        setShowPinyinLab(true);
      } else if (route === 'hsk1') {
        setActiveTabState('learn');
        setSkillTreeLevel(1);
        setActiveLessonId(null);
        setShowPinyinLab(false);
      } else if (route === 'hsk3') {
        setActiveTabState('learn');
        setSkillTreeLevel(3);
        setActiveLessonId(null);
        setShowPinyinLab(false);
      } else if (route === 'stories') {
        setPracticeSection('stories');
        setActiveTabState('practice');
        setActiveLessonId(null);
        setShowPinyinLab(false);
      }
    },
    []
  );

  const reopenOnboarding = useCallback(() => {
    const next: OnboardingState = { ...onboardingState, completed: false };
    saveOnboardingState(next);
    setOnboardingState(next);
  }, [onboardingState]);

  // Keep stats synced if reset happens
  useEffect(() => {
    if (!stats) {
      saveStats(DEFAULT_STATS);
    }
  }, [stats]);

  const value = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      practiceSection,
      setPracticeSection,
      openPracticeSection,
      skillTreeLevel,
      setSkillTreeLevel,
      tutorPrefill,
      openAITutorWithContext,
      clearTutorPrefill,
      focusedGrammarId,
      openGrammarGuide,
      clearFocusedGrammar,
      onboardingState,
      completeOnboarding,
      reopenOnboarding,
      stats,
      settings,
      aiConfig,
      lessonProgress,
      unlockedCharacters,
      dueSrsCount,
      totalSrsCount,
      isOnline,
      canInstallPWA: Boolean(installPrompt),
      triggerInstallPWA,
      updateSettings,
      updateAIConfig,
      addXP,
      refreshData,
      activeLessonId,
      openLesson,
      closeLesson,
      showPinyinLab,
      openPinyinLab,
      closePinyinLab,
      toastMessage,
      showToast,
    }),
    [
      activeTab,
      setActiveTab,
      practiceSection,
      openPracticeSection,
      skillTreeLevel,
      tutorPrefill,
      openAITutorWithContext,
      clearTutorPrefill,
      focusedGrammarId,
      openGrammarGuide,
      clearFocusedGrammar,
      onboardingState,
      completeOnboarding,
      reopenOnboarding,
      stats,
      settings,
      aiConfig,
      lessonProgress,
      unlockedCharacters,
      dueSrsCount,
      totalSrsCount,
      isOnline,
      installPrompt,
      triggerInstallPWA,
      updateSettings,
      updateAIConfig,
      addXP,
      refreshData,
      activeLessonId,
      openLesson,
      closeLesson,
      showPinyinLab,
      openPinyinLab,
      closePinyinLab,
      toastMessage,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
