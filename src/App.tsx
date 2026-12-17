import React, { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/layout/TopHeader';
import { BottomNav } from './components/layout/BottomNav';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { SkillTree } from './components/learn/SkillTree';
import { LessonRunner } from './components/lesson/LessonRunner';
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

const TabLoader: React.FC = () => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400 dark:text-slate-500">
    <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
    <span className="text-xs font-semibold">Loading...</span>
  </div>
);

const AppShell: React.FC = () => {
  const {
    activeTab,
    activeLessonId,
    closeLesson,
    showPinyinLab,
    closePinyinLab,
    toastMessage,
  } = useApp();

  const activeLesson = activeLessonId ? getLessonById(activeLessonId) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <TopHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-24">
        <ErrorBoundary resetKey={`${activeTab}-${activeLessonId ?? ''}-${showPinyinLab}`}>
          <Suspense fallback={<TabLoader />}>
            {activeTab === 'learn' &&
              (activeLesson ? (
                <LessonRunner lesson={activeLesson} onExit={closeLesson} />
              ) : showPinyinLab ? (
                <PinyinLab onClose={closePinyinLab} />
              ) : (
                <SkillTree />
              ))}

            {activeTab === 'practice' && <PracticeHub />}

            {activeTab === 'dictionary' && <DictionaryTab />}

            {activeTab === 'characters' && <CharactersTab />}

            {activeTab === 'review' && <ReviewTab />}

            {activeTab === 'tutor' && <AITutorTab />}

            {activeTab === 'profile' && (
              <ProfileTab
                aiSettingsSection={
                  <Suspense fallback={<TabLoader />}>
                    <AIProviderSettings />
                  </Suspense>
                }
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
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
