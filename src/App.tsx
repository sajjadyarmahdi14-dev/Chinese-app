import React, { Suspense, lazy } from 'react';
import { Layers, Loader2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/layout/TopHeader';
import { BottomNav } from './components/layout/BottomNav';
import { IntroScreen } from './components/onboarding/IntroScreen';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { SkillTree } from './components/learn/SkillTree';
import { LessonRunner } from './components/lesson/LessonRunner';
import { LanguageSkillPath } from './components/course/LanguageSkillPath';
import { GamifiedLessonPlayer } from './components/course/GamifiedLessonPlayer';
import { getCourseForPair } from './data/languages/registry';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { getLessonById } from './data/curriculum';

const PinyinLab = lazy(() =>
  import('./components/pinyin/PinyinLab').then((m) => ({ default: m.PinyinLab }))
);
const PracticeHub = lazy(() =>
  import('./components/practice/PracticeHub').then((m) => ({ default: m.PracticeHub }))
);
const DictionaryTab = lazy(() =>
  import('./components/dictionary/DictionaryTab').then((m) => ({ default: m.DictionaryTab }))
);
const CharactersTab = lazy(() =>
  import('./components/hanzi/CharactersTab').then((m) => ({ default: m.CharactersTab }))
);
const ReviewTab = lazy(() =>
  import('./components/review/ReviewTab').then((m) => ({ default: m.ReviewTab }))
);
const AITutorTab = lazy(() =>
  import('./components/ai/AITutorTab').then((m) => ({ default: m.AITutorTab }))
);
const ProfileTab = lazy(() =>
  import('./components/profile/ProfileTab').then((m) => ({ default: m.ProfileTab }))
);
const AIProviderSettings = lazy(() =>
  import('./components/ai/AIProviderSettings').then((m) => ({ default: m.AIProviderSettings }))
);

const TabLoader: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400 dark:text-slate-500">
    <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
    <span className="text-xs font-semibold">{label}</span>
  </div>
);

const AppShell: React.FC = () => {
  const {
    activeTab,
    learnView,
    setLearnView,
    nativeLang,
    targetLang,
    t,
    activeCourseLessonId,
    closeCourseLesson,
    openCourseLesson,
    
    
    activeLessonId,
    closeLesson,
    showPinyinLab,
    closePinyinLab,
    toastMessage,
  } = useApp();

  const activeLesson = activeLessonId ? getLessonById(activeLessonId) : undefined;
  const activeCourse = getCourseForPair(nativeLang, targetLang);
  const activeCourseLesson = activeCourseLessonId
    ? activeCourse.units.flatMap((u) => u.lessons).find((l) => l.id === activeCourseLessonId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9fa] dark:bg-[#131f24]">
      <TopHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-24">
        <ErrorBoundary
          resetKey={`${activeTab}-${learnView}-${activeCourseLessonId ?? ''}-${activeLessonId ?? ''}-${showPinyinLab}`}
        >
          <Suspense fallback={<TabLoader label={t.loading} />}>
            {activeTab === 'learn' &&
              (activeCourseLesson ? (
                (() => {
                  const allLessons = activeCourse.units.flatMap((u) => u.lessons);
                  const curIdx = allLessons.findIndex((l) => l.id === activeCourseLesson.id);
                  const nextLesson = curIdx >= 0 && curIdx + 1 < allLessons.length ? allLessons[curIdx + 1] : null;
                  return (
                    <GamifiedLessonPlayer
                      key={activeCourseLesson.id}
                      lesson={activeCourseLesson}
                      onExit={closeCourseLesson}
                      nextLessonTitle={nextLesson?.title}
                      onNextLesson={nextLesson ? () => openCourseLesson(nextLesson.id) : undefined}
                    />
                  );
                })()
              ) : activeLesson ? (
                <LessonRunner lesson={activeLesson} onExit={closeLesson} />
              ) : showPinyinLab ? (
                <PinyinLab onClose={closePinyinLab} />
              ) : learnView === 'hsk' && targetLang === 'zh' ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setLearnView('path')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>← {t.switchToGamified}</span>
                  </button>
                  <SkillTree />
                </div>
              ) : (
                <LanguageSkillPath />
              ))}

            {activeTab === 'practice' && <PracticeHub />}

            {activeTab === 'dictionary' && <DictionaryTab />}

            {activeTab === 'characters' && <CharactersTab />}

            {activeTab === 'review' && <ReviewTab />}

            {activeTab === 'tutor' && <AITutorTab />}

            {activeTab === 'profile' && (
              <ProfileTab
                aiSettingsSection={
                  <Suspense fallback={<TabLoader label={t.loading} />}>
                    <AIProviderSettings />
                  </Suspense>
                }
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <IntroScreen />
      <OnboardingModal />

      {toastMessage && (
        <div className="animate-sheet-slide-up fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
