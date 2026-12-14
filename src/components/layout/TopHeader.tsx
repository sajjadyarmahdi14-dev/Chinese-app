import React from 'react';
import { Download, Flame, Moon, Search, Sparkles, Sun, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TopHeader: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    stats,
    settings,
    updateSettings,
    isOnline,
    canInstallPWA,
    triggerInstallPWA,
  } = useApp();

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const togglePinyin = () => {
    updateSettings({
      pinyinMode: settings.pinyinMode === 'both' ? 'hanzi-only' : 'both',
    });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-lg font-bold text-white shadow-sm font-hanzi">
            汉
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                HanziPath
              </span>
              {!isOnline && (
                <span
                  title="Offline Mode Active"
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                >
                  <WifiOff className="h-3 w-3" />
                  Offline
                </span>
              )}
            </div>
            <p className="text-[11px] leading-none text-slate-500 dark:text-slate-400">
              Free Mandarin Studio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {canInstallPWA && (
            <button
              type="button"
              onClick={() => void triggerInstallPWA()}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          {/* Dictionary Search Shortcut */}
          <button
            type="button"
            onClick={() => setActiveTab('dictionary')}
            title="Open Bilingual Dictionary"
            aria-label="Open Bilingual Dictionary"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition ${
              activeTab === 'dictionary'
                ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dict</span>
          </button>

          {/* Streak */}
          <div
            title="Daily Learning Streak"
            className="flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/40 px-2.5 py-1 text-xs font-bold text-rose-600 dark:text-rose-400"
          >
            <Flame className="h-3.5 w-3.5 fill-current" />
            <span>{stats.streakDays}</span>
          </div>

          {/* XP */}
          <div
            title="Total XP"
            className="flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/40 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{stats.xp}</span>
          </div>

          {/* Pinyin visibility toggle */}
          <button
            type="button"
            onClick={togglePinyin}
            title={
              settings.pinyinMode === 'both'
                ? 'Showing Pinyin + Hanzi (tap for Hanzi-only)'
                : 'Hanzi-only mode (tap to show Pinyin)'
            }
            className={`rounded-lg border px-2 py-1 text-xs font-bold transition ${
              settings.pinyinMode === 'both'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {settings.pinyinMode === 'both' ? '拼+汉' : '汉'}
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
