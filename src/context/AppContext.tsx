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
  ActiveLanguageId,
  AppTab,
  CourseNodeProgress,
  LessonProgress,
  OnboardingLevel,
  OnboardingState,
  PracticeSection,
  ResumeState,
  SRSCard,
  TutorPrefillRequest,
  UILanguageId,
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
  loadCourseProgress,
  loadOnboardingState,
  loadResumeState,
  loadSettings,
  loadStats,
  saveAIConfig,
  saveCourseNodeProgress,
  saveOnboardingState,
  saveResumeState,
  saveSettings,
  saveStats,
} from '../db/storage';
import { getLanguagePack, getPairKey } from '../data/languages/registry';
import { getUIStrings, type UIStrings } from '../i18n/uiStrings';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  learnView: 'path' | 'hsk';
  setLearnView: (view: 'path' | 'hsk') => void;
  nativeLang: UILanguageId;
  targetLang: ActiveLanguageId;
  isRTL: boolean;
  t: UIStrings;
  setLanguagePair: (nativeLang: UILanguageId, targetLang: ActiveLanguageId) => void;
  courseProgress: Record<string, CourseNodeProgress>;
  completeCourseLesson: (lessonId: string, accuracy: number, xpEarned: number, unitId?: string) => void;
  activeCourseLessonId: string | null;
  openCourseLesson: (lessonId: string, unitId?: string) => void;
  closeCourseLesson: () => void;
  hearts: number;
  setHearts: (val: number | ((prev: number) => number)) => void;
  resumeState: ResumeState;
  recordActiveUnit: (unitId: string) => void;
  markIntroSeen: (lang?: UILanguageId) => void;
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
    targetAction?: 'pinyin' | 'hsk1' | 'hsk3' | 'stories' | 'path',
    nativeLang?: UILanguageId,
    targetLang?: ActiveLanguageId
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
  const [resumeState, setResumeState] = useState<ResumeState>(() => loadResumeState());
  const [activeTab, setActiveTabState] = useState<AppTab>(() => resumeState.lastTab ?? 'learn');
  const [learnView, setLearnViewState] = useState<'path' | 'hsk'>(() => resumeState.learnView ?? 'path');
  const [activeCourseLessonId, setActiveCourseLessonId] = useState<string | null>(null);
  const [courseProgress, setCourseProgress] = useState<Record<string, CourseNodeProgress>>(() =>
    loadCourseProgress()
  );
  const [hearts, setHeartsState] = useState<number>(() => resumeState.hearts ?? 5);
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

  const nativeLang: UILanguageId = settings.nativeLang ?? 'en';
  const targetLang: ActiveLanguageId = settings.targetLang ?? 'zh';
  const isRTL = getLanguagePack(nativeLang).dir === 'rtl';
  const t = useMemo(() => getUIStrings(nativeLang), [nativeLang]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = isRTL ? 'rtl' : 'ltr';
    root.lang = nativeLang;
  }, [isRTL, nativeLang]);

  const setHearts = useCallback((val: number | ((prev: number) => number)) => {
    setHeartsState((prev) => {
      const nextRaw = typeof val === 'function' ? val(prev) : val;
      const next = Math.max(0, Math.min(5, nextRaw));
      const updatedResume = saveResumeState({ hearts: next });
      setResumeState(updatedResume);
      return next;
    });
  }, []);

  const setLearnView = useCallback((view: 'path' | 'hsk') => {
    setLearnViewState(view);
    const updated = saveResumeState({ learnView: view });
    setResumeState(updated);
  }, []);

  const recordActiveUnit = useCallback(
    (unitId: string) => {
      const pairKey = getPairKey(nativeLang, targetLang);
      const updated = saveResumeState({
        lastActiveUnitByPair: { [pairKey]: unitId },
      });
      setResumeState(updated);
    },
    [nativeLang, targetLang]
  );

  const markIntroSeen = useCallback((lang?: UILanguageId) => {
    setOnboardingState((prev) => {
      const next: OnboardingState = {
        ...prev,
        hasSeenIntro: true,
        nativeLang: lang ?? prev.nativeLang,
      };
      saveOnboardingState(next);
      return next;
    });
  }, []);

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
    setCourseProgress(loadCourseProgress());
    const freshResume = loadResumeState();
    setResumeState(freshResume);
    setHeartsState(freshResume.hearts);
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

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

  const setLanguagePair = useCallback(
    (nextNative: UILanguageId, nextTarget: ActiveLanguageId) => {
      if (nextNative === nextTarget) return;
      setSettings((prev) => {
        const next: UserSettings = { ...prev, nativeLang: nextNative, targetLang: nextTarget };
        saveSettings(next);
        return next;
      });
      setActiveCourseLessonId(null);
      setActiveLessonId(null);
      if (nextTarget !== 'zh') {
        setLearnViewState('path');
        const updated = saveResumeState({ learnView: 'path' });
        setResumeState(updated);
      }
      const nPack = getLanguagePack(nextNative);
      const tPack = getLanguagePack(nextTarget);
      showToast(`${nPack.flagEmoji} ${nPack.nativeName} → ${tPack.flagEmoji} ${tPack.nativeName}`);
    },
    [showToast]
  );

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

  const completeCourseLesson = useCallback(
    (lessonId: string, accuracy: number, xpEarned: number, unitId?: string) => {
      const pairKey = getPairKey(nativeLang, targetLang);
      const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
      const updated = saveCourseNodeProgress({
        lessonId,
        pairKey,
        completed: true,
        stars,
        bestAccuracy: accuracy,
        completions: 1,
        xpEarned,
        lastCompletedAt: Date.now(),
      });
      setCourseProgress(updated);
      const nextStats = awardXPAndUpdateStreak(xpEarned);
      setStats(nextStats);
      const updatedResume = saveResumeState({
        lastActiveLessonByPair: { [pairKey]: lessonId },
        ...(unitId ? { lastActiveUnitByPair: { [pairKey]: unitId } } : {}),
      });
      setResumeState(updatedResume);
    },
    [nativeLang, targetLang]
  );

  const openCourseLesson = useCallback(
    (lessonId: string, unitId?: string) => {
      const pairKey = getPairKey(nativeLang, targetLang);
      const updatedResume = saveResumeState({
        lastActiveLessonByPair: { [pairKey]: lessonId },
        ...(unitId ? { lastActiveUnitByPair: { [pairKey]: unitId } } : {}),
      });
      setResumeState(updatedResume);
      setActiveLessonId(null);
      setShowPinyinLab(false);
      setActiveCourseLessonId(lessonId);
    },
    [nativeLang, targetLang]
  );

  const closeCourseLesson = useCallback(() => {
    setActiveCourseLessonId(null);
    void refreshData();
  }, [refreshData]);

  const triggerInstallPWA = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('jellyling installed!');
    }
  }, [installPrompt, showToast]);

  const openLesson = useCallback((lessonId: string) => {
    setActiveCourseLessonId(null);
    setShowPinyinLab(false);
    setActiveLessonId(lessonId);
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
    void refreshData();
  }, [refreshData]);

  const openPinyinLab = useCallback(() => {
    setActiveCourseLessonId(null);
    setActiveLessonId(null);
    setShowPinyinLab(true);
  }, []);

  const closePinyinLab = useCallback(() => {
    setShowPinyinLab(false);
    void refreshData();
  }, [refreshData]);

  const setActiveTab = useCallback((tab: AppTab) => {
    setActiveCourseLessonId(null);
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setActiveTabState(tab);
    const updated = saveResumeState({ lastTab: tab });
    setResumeState(updated);
  }, []);

  const openPracticeSection = useCallback((section: PracticeSection) => {
    setActiveCourseLessonId(null);
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setPracticeSection(section);
    setActiveTabState('practice');
    const updated = saveResumeState({ lastTab: 'practice' });
    setResumeState(updated);
  }, []);

  const openAITutorWithContext = useCallback((req: TutorPrefillRequest) => {
    setActiveCourseLessonId(null);
    setActiveLessonId(null);
    setShowPinyinLab(false);
    setTutorPrefill(req);
    setActiveTabState('tutor');
  }, []);

  const clearTutorPrefill = useCallback(() => {
    setTutorPrefill(null);
  }, []);

  const openGrammarGuide = useCallback((guideId?: string) => {
    setActiveCourseLessonId(null);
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
    (
      level: OnboardingLevel,
      targetAction?: 'pinyin' | 'hsk1' | 'hsk3' | 'stories' | 'path',
      chosenNative?: UILanguageId,
      chosenTarget?: ActiveLanguageId
    ) => {
      const finalNative = chosenNative ?? nativeLang;
      const finalTarget =
        chosenTarget && chosenTarget !== finalNative
          ? chosenTarget
          : finalNative === 'zh'
            ? 'en'
            : 'zh';

      setSettings((prev) => {
        const next: UserSettings = { ...prev, nativeLang: finalNative, targetLang: finalTarget };
        saveSettings(next);
        return next;
      });

      const next: OnboardingState = {
        completed: true,
        hasSeenIntro: true,
        hasCompletedOnboarding: true,
        level,
        nativeLang: finalNative,
        targetLang: finalTarget,
        completedAt: Date.now(),
      };
      saveOnboardingState(next);
      setOnboardingState(next);

      const route = targetAction ?? 'path';
      setActiveCourseLessonId(null);
      setActiveLessonId(null);
      setShowPinyinLab(false);

      if (route === 'pinyin' && finalTarget === 'zh') {
        setActiveTabState('learn');
        setSkillTreeLevel(1);
        setShowPinyinLab(true);
      } else if (route === 'hsk1' && finalTarget === 'zh') {
        setActiveTabState('learn');
        setLearnView('hsk');
        setSkillTreeLevel(1);
      } else if (route === 'hsk3' && finalTarget === 'zh') {
        setActiveTabState('learn');
        setLearnView('hsk');
        setSkillTreeLevel(3);
      } else if (route === 'stories' && finalTarget === 'zh') {
        setPracticeSection('stories');
        setActiveTabState('practice');
      } else {
        setActiveTabState('learn');
        setLearnView('path');
      }
    },
    [nativeLang, setLearnView]
  );

  const reopenOnboarding = useCallback(() => {
    const next: OnboardingState = { ...onboardingState, completed: false, hasCompletedOnboarding: false };
    saveOnboardingState(next);
    setOnboardingState(next);
  }, [onboardingState]);

  useEffect(() => {
    if (!stats) {
      saveStats(DEFAULT_STATS);
    }
  }, [stats]);

  const value = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      learnView,
      setLearnView,
      nativeLang,
      targetLang,
      isRTL,
      t,
      setLanguagePair,
      courseProgress,
      completeCourseLesson,
      activeCourseLessonId,
      openCourseLesson,
      closeCourseLesson,
      hearts,
      setHearts,
      resumeState,
      recordActiveUnit,
      markIntroSeen,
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
      learnView,
      setLearnView,
      nativeLang,
      targetLang,
      isRTL,
      t,
      setLanguagePair,
      courseProgress,
      completeCourseLesson,
      activeCourseLessonId,
      openCourseLesson,
      closeCourseLesson,
      hearts,
      setHearts,
      resumeState,
      recordActiveUnit,
      markIntroSeen,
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
