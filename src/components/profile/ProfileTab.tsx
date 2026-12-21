import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bug,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Flame,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DailyQuestsCard } from '../common/DailyQuestsCard';
import { ACTIVE_TARGET_LANGUAGE_IDS, UI_LANGUAGE_IDS, getCourseForPair, getLanguagePack } from '../../data/languages/registry';
import { diagnoseTTS, speakChinese, waitForVoicesReady } from '../../services/ttsService';
import { VoiceStudioCard } from './VoiceStudioCard';
import { LanguageFlag } from '../common/LanguageFlag';
import { playCorrectSound } from '../../services/soundService';
import type { TTSEnginePreference } from '../../types/app';
import {
  exportAllProgress,
  getLocalDateString,
  importAllProgress,
  loadStats,
  resetAllProgress,
  saveStats,
} from '../../db/storage';
import { getAllLessons, getAvailableHSKLevels } from '../../data/curriculum';

export const ProfileTab: React.FC<{
  aiSettingsSection?: React.ReactNode;
}> = ({ aiSettingsSection }) => {
  const {
    stats,
    settings,
    lessonProgress,
    unlockedCharacters,
    totalSrsCount,
    dueSrsCount,
    updateSettings,
    refreshData,
    reopenOnboarding,
    showToast,
    nativeLang,
    targetLang,
    setLanguagePair,
    t,
  } = useApp();

  const [ttsDiag, setTtsDiag] = useState(() => diagnoseTTS());
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void waitForVoicesReady(600).then(() => {
      setTtsDiag(diagnoseTTS());
    });
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const handler = () => setTtsDiag(diagnoseTTS());
    window.speechSynthesis.addEventListener('voiceschanged', handler);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', handler);
  }, []);

  const refreshVoices = () => {
    void waitForVoicesReady(600).then(() => {
      setTtsDiag(diagnoseTTS());
    });
  };

  const activeCourse = getCourseForPair(nativeLang, targetLang);
  const activeLessonIds = new Set(
    activeCourse.units.flatMap((u) => u.lessons.map((l) => l.id))
  );
  const totalLessons =
    targetLang === 'zh' && activeLessonIds.size === 0
      ? getAllLessons().length
      : activeLessonIds.size || 240;
  const availableLevels = getAvailableHSKLevels();
  const trackLabel =
    targetLang === 'zh'
      ? availableLevels.length > 1
        ? `HSK ${availableLevels[0]}–${availableLevels[availableLevels.length - 1]} Track`
        : `HSK ${availableLevels[0] ?? 1} Track`
      : 'CEFR A1–C2';
  const completedLessons =
    targetLang === 'zh'
      ? Object.values(lessonProgress).filter((l) => l.completed).length
      : Object.entries(lessonProgress).filter(
          ([id, l]) => l.completed && activeLessonIds.has(id)
        ).length;
  const masteredChars = unlockedCharacters.filter((c) => c.mastered).length;

  const handleDailyGoalChange = (goal: number) => {
    const current = loadStats();
    saveStats({ ...current, dailyGoalXp: goal });
    void refreshData();
    showToast(`Daily goal updated to ${goal} XP`);
  };

  const handleExport = async () => {
    const payload = await exportAllProgress();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hanzipath-backup-${getLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progress backup downloaded!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await importAllProgress(text);
      await refreshData();
      showToast(
        `Restored ${result.lessons} lessons, ${result.srsCards} SRS cards, ${result.characters} vocab entries!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import JSON backup');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    await resetAllProgress();
    setConfirmReset(false);
    await refreshData();
    showToast('All local progress cleared.');
  };

  return (
    <div className="space-y-4">
      <DailyQuestsCard />
      {/* Stats Overview */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Learner Profile
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              100% private & stored locally on your device.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              v1.0.0
            </span>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {trackLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3">
            <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 text-xs font-bold">
              <Flame className="h-3.5 w-3.5" />
              <span>Streak</span>
            </div>
            <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {stats.streakDays}d
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3">
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Total XP</span>
            </div>
            <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {stats.xp}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3">
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Lessons</span>
            </div>
            <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {completedLessons}/{totalLessons}
            </div>
          </div>

          <div className="rounded-xl bg-sky-50 dark:bg-sky-950/40 p-3">
            <div className="flex items-center gap-1 text-sky-600 dark:text-sky-400 text-xs font-bold">
              <Award className="h-3.5 w-3.5" />
              <span>{targetLang === 'zh' ? 'Hanzi / SRS' : 'Vocab / SRS'}</span>
            </div>
            <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {unlockedCharacters.length}{' '}
              <span className="text-xs font-semibold text-slate-500">
                ({masteredChars}★ • {dueSrsCount}/{totalSrsCount} SRS)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Display & Learning Preferences */}
      {/* Language Pair Switcher (v3.0) */}
      <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="h-4 w-4 text-emerald-500" />
            <span>{t.languageSettingsTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.languageSettingsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t.nativeLangLabel}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {UI_LANGUAGE_IDS.map((id) => {
                const pack = getLanguagePack(id);
                const active = nativeLang === id;
                return (
                  <button
                    key={`p-nat-${id}`}
                    type="button"
                    onClick={() => {
                      const nextTarget = targetLang === id ? (id === 'zh' ? 'en' : 'zh') : targetLang;
                      setLanguagePair(id, nextTarget);
                    }}
                    className={`rounded-xl border-2 py-2 px-1 text-center text-[11px] font-bold transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex justify-center"><LanguageFlag code={pack.id} size="sm" /></div>
                    <div>{pack.nativeName}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t.targetLangLabel}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {ACTIVE_TARGET_LANGUAGE_IDS.map((id) => {
                const pack = getLanguagePack(id);
                const active = targetLang === id;
                const disabled = id === nativeLang;
                return (
                  <button
                    key={`p-tgt-${id}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => setLanguagePair(nativeLang, id)}
                    className={`rounded-xl border-2 py-2 px-1 text-center text-[11px] font-bold transition ${
                      disabled
                        ? 'border-slate-200 dark:border-slate-800 opacity-35 cursor-not-allowed'
                        : active
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex justify-center"><LanguageFlag code={pack.id} size="sm" /></div>
                    <div>{pack.nativeName}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
          ✓ {t.futureLanguagesDesc}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
          <Settings className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Learning & Display Preferences</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Theme */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Theme Appearance
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['system', 'light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateSettings({ theme: t })}
                  className={`rounded-lg py-1.5 text-xs font-bold capitalize transition ${
                    settings.theme === t
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Script / Pronunciation Hints Visibility */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              {targetLang === 'zh' ? 'Pinyin Display' : 'Pronunciation Hints'}
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => updateSettings({ pinyinMode: 'both' })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.pinyinMode === 'both'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {targetLang === 'zh' ? 'Pinyin + Hanzi' : 'Show Hints'}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ pinyinMode: 'hanzi-only' })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.pinyinMode === 'hanzi-only'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {targetLang === 'zh' ? 'Hanzi Only' : 'Target Only'}
              </button>
            </div>
          </div>

          {/* Default Audio Speed */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Default Drill Audio Speed
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => updateSettings({ ttsSpeed: 'normal' })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.ttsSpeed === 'normal'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Normal (1.0x)
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ ttsSpeed: 'slow' })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.ttsSpeed === 'slow'
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                🐢 Slow (0.65x)
              </button>
            </div>
          </div>

          {/* Hearts & Unlimited Hearts Mode */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Lesson Hearts Mode (Free!)
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => updateSettings({ unlimitedHearts: false })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  !settings.unlimitedHearts
                    ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                ❤️ 5 Hearts
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ unlimitedHearts: true })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.unlimitedHearts
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                💖 Unlimited ∞
              </button>
            </div>
          </div>

          {/* Sound Effects Toggle */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              UI Sound Effects
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => {
                  updateSettings({ soundEffectsEnabled: true });
                  setTimeout(() => playCorrectSound(1), 20);
                }}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.soundEffectsEnabled !== false
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                🔔 Sound On
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ soundEffectsEnabled: false })}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  settings.soundEffectsEnabled === false
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                🔇 Muted
              </button>
            </div>
          </div>

          {/* Audio Engine Preference (3-Layer Hybrid TTS) */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Audio Engine Preference
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(
                [
                  {
                    id: 'auto',
                    label: 'Auto (Recommended)',
                    sub: 'Native/Web TTS + Online fallback',
                  },
                  {
                    id: 'online',
                    label: 'Online Natural Voice',
                    sub: 'Crisp natural audio stream for active language',
                  },
                  {
                    id: 'offline',
                    label: 'Device Offline Voice',
                    sub: 'Local system voice pack only',
                  },
                ] as { id: TTSEnginePreference; label: string; sub: string }[]
              ).map((eng) => {
                const active = (settings.ttsEngine ?? 'auto') === eng.id;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => updateSettings({ ttsEngine: eng.id })}
                    className={`rounded-lg px-2.5 py-2 text-left transition ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-slate-700/40'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{eng.label}</div>
                    <div className="text-[10px] opacity-75">{eng.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Goal XP */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Daily Goal (XP)
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {[30, 50, 100].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => handleDailyGoalChange(goal)}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    stats.dailyGoalXp === goal
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {goal} XP
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Language Voice Studio & Offline Packs */}
      <VoiceStudioCard />

      {/* Mandarin-Specific TTS Diagnostics (shown only for Chinese; Voice Studio handles all 5 languages above) */}
      {targetLang === 'zh' && (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Mandarin Audio (TTS) & Voice Diagnostics</span>
          </div>
          <button
            type="button"
            onClick={refreshVoices}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Refresh</span>
          </button>
        </div>

        {/* Diagnostic Status Banner */}
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            ttsDiag.hasChineseVoice
              ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
              : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'
          }`}
        >
          {ttsDiag.hasChineseVoice ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-bold">{ttsDiag.statusMessage}</div>
            <p className="mt-0.5 opacity-90">{ttsDiag.recommendation}</p>
          </div>
        </div>

        {/* Voice Selector */}
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={settings.ttsVoiceURI}
            onChange={(e) => updateSettings({ ttsVoiceURI: e.target.value })}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="">Auto-select best zh-CN voice</option>
            {ttsDiag.chineseVoices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              speakChinese('你好，欢迎来到汉字之路！', {
                speed: settings.ttsSpeed,
                voiceURI: settings.ttsVoiceURI,
                onError: (msg) => showToast(msg),
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Test Mandarin Voice</span>
          </button>
        </div>
      </div>
      )}

      {/* Optional AI Provider Configuration (Phase 6) */}
      {aiSettingsSection}

      {/* Backup & Data Portability */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Offline Backup & Data Management
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Export your XP, streaks, completed lessons, vocab & course progress, and SM-2 flashcard history as JSON, or restore on any device.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import Backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-900/60 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleReset()}
                className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
              >
                Confirm Erase
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
      {/* About v1.0.0 & Send Feedback */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              jellyling v1.0.0
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Offline-first multi-language learning studio for Chinese, English, Persian, German & French.
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            Open Source
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="https://github.com/sajjadyarmahdi14-dev/Chinese-app/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 border border-slate-700 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition"
          >
            <Bug className="h-3.5 w-3.5 text-emerald-400" />
            <span>Send Feedback / Report a Bug</span>
            <ExternalLink className="h-3 w-3 opacity-75" />
          </a>

          <button
            type="button"
            onClick={reopenOnboarding}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
          >
            <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Choose Level Onboarding</span>
          </button>
        </div>
      </div>
    </div>
  );
};
