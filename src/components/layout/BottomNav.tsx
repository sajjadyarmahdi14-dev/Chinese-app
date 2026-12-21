import React from 'react';
import { playTabTickSound } from '../../services/soundService';
import { BookOpen, Bot, Brain, Compass, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AppTab } from '../../types/app';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, dueSrsCount, aiConfig, t } = useApp();
  const aiConfigured = Boolean(aiConfig.apiKey.trim() && aiConfig.selectedModel.trim());

  const tabs: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    dot?: boolean;
  }[] = [
    { id: 'learn', label: t.navLearn, icon: BookOpen },
    { id: 'practice', label: t.navPractice, icon: Compass },
    { id: 'review', label: t.navReview, icon: Brain, badge: dueSrsCount > 0 ? dueSrsCount : undefined },
    { id: 'tutor', label: t.navTutor, icon: Bot, dot: aiConfigured },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5 px-1 pt-1.5 pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            activeTab === tab.id ||
            (tab.id === 'practice' && activeTab === 'characters');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => { playTabTickSound(); setActiveTab(tab.id); }}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {tab.badge !== undefined && (
                  <span className="absolute -end-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
                {tab.dot && (
                  <span
                    title="AI Provider Configured"
                    className="absolute -end-1 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950"
                  />
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
