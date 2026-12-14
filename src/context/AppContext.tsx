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
  SRSCard,
  UnlockedCharacterRecord,
  UserSettings,
  UserStats,
} from '../types/app';
import {
  DEFAULT_STATS,
  awardXPAndUpdateStreak,
  db,
  getAllLessonProgress,
  getAllUnlockedCharacters,
  loadAIConfig,
  loadSettings,
  loadStats,
  saveAIConfig,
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
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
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
