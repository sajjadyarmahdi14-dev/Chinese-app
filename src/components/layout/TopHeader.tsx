import React from 'react';
import { Download, Flame, Gem, Moon, Search, Sparkles, Sun, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageFlag } from '../common/LanguageFlag';
import { getLanguagePack } from '../../data/languages/registry';
import { JellyMascot } from '../common/JellyMascot';
import { loadGems } from '../../services/dailyQuestsService';

export const TopHeader: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    nativeLang,
    targetLang,
    isRTL,
    t,
    stats,
    settings,
    updateSettings,
    isOnline,
    canInstallPWA,
    triggerInstallPWA,
  } = useApp();

  const [gems, setGems] = React.useState<number>(() => loadGems());
  React.useEffect(() => {
    const onGems = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      setGems(typeof detail === 'number' ? detail : loadGems());
    };
    window.addEventListener('jellyling-gems-updated', onGems);
    return () => window.removeEventListener('jellyling-gems-updated', onGems);
  }, []);

  const nativePack = getLanguagePack(nativeLang);
  const targetPack = getLanguagePack(targetLang);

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

  const toggleSfx = () => {
    updateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-[#37464f] bg-white/90 dark:bg-[#131f24]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#58cc02] to-[#46a302] border-b-2 border-[#398600] shadow-sm">
            <JellyMascot mood="happy" size={34} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                jellyling
              </span>
              {!isOnline && (
                <span
                  title={t.offline}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                >
                  <WifiOff className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.offline}</span>
                </span>
              )}
            </div>
            <p className="text-[10px] leading-none text-slate-500 dark:text-slate-400 truncate">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Active Language Pair Pill */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            title={t.languageSettingsTitle}
            className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
          >
            <LanguageFlag code={nativePack.id} size="xs" />
            <span>{isRTL ? '←' : '→'}</span>
            <LanguageFlag code={targetPack.id} size="xs" />
          </button>

          {canInstallPWA && (
            <button
              type="button"
              onClick={() => void triggerInstallPWA()}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.install}</span>
            </button>
          )}

          {targetLang === 'zh' && (
            <button
              type="button"
              onClick={() => setActiveTab('dictionary')}
              title={t.dictShort}
              aria-label={t.dictShort}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition ${
                activeTab === 'dictionary'
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.dictShort}</span>
            </button>
          )}

          {/* Streak */}
          <div
            title={t.streakLabel}
            className="flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/40 px-2 py-1 text-xs font-bold text-rose-600 dark:text-rose-400"
          >
            <Flame className="h-3.5 w-3.5 fill-current" />
            <span>{stats.streakDays}</span>
          </div>

          {/* XP */}
          <div
            title={t.xpLabel}
            className="flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/40 px-2 py-1 text-xs font-bold text-amber-600 dark:text-amber-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{stats.xp}</span>
          </div>

          {/* Gems */}
          <div
            title="Gems"
            className="hidden sm:flex items-center gap-1 rounded-full bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/40 px-2 py-1 text-xs font-bold text-sky-600 dark:text-sky-400"
          >
            <Gem className="h-3.5 w-3.5" />
            <span>{gems}</span>
          </div>

          {targetLang === 'zh' && (
            <button
              type="button"
              onClick={togglePinyin}
              className={`hidden md:inline-block rounded-lg border px-2 py-1 text-xs font-bold transition ${
                settings.pinyinMode === 'both'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {settings.pinyinMode === 'both' ? '拼+汉' : '汉'}
            </button>
          )}

          {/* SFX mute toggle */}
          <button
            type="button"
            onClick={toggleSfx}
            aria-label={settings.soundEffectsEnabled ? t.soundOn : t.soundOff}
            title={settings.soundEffectsEnabled ? t.soundOn : t.soundOff}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {settings.soundEffectsEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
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
