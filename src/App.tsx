import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/layout/TopHeader';
import { BottomNav } from './components/layout/BottomNav';
import { PinyinLab } from './components/pinyin/PinyinLab';
import { CharactersTab } from './components/hanzi/CharactersTab';
import { PracticeHub } from './components/practice/PracticeHub';
import { DictionaryTab } from './components/dictionary/DictionaryTab';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { SkillTree } from './components/learn/SkillTree';
import { LessonRunner } from './components/lesson/LessonRunner';
import { ReviewTab } from './components/review/ReviewTab';
import { ProfileTab } from './components/profile/ProfileTab';
import { AIProviderSettings } from './components/ai/AIProviderSettings';
import { AITutorTab } from './components/ai/AITutorTab';
import { getLessonById } from './data/curriculum';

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
          <ProfileTab aiSettingsSection={<AIProviderSettings />} />
        )}
      </main>
      <BottomNav />
      <OnboardingModal />

      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg">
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
