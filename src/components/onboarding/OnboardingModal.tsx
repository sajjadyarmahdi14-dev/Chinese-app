import React, { useState } from 'react';
import { Globe, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageFlag } from '../common/LanguageFlag';
import {
  ACTIVE_TARGET_LANGUAGE_IDS,
  UI_LANGUAGE_IDS,
  getLanguagePack,
} from '../../data/languages/registry';
import { getUIStrings } from '../../i18n/uiStrings';
import type { ActiveLanguageId, OnboardingLevel, UILanguageId } from '../../types/app';
import { playTapSound } from '../../services/soundService';

export const OnboardingModal: React.FC = () => {
  const { onboardingState, completeOnboarding, nativeLang, targetLang } = useApp();
  const [chosenNative, setChosenNative] = useState<UILanguageId>(nativeLang);
  const [chosenTarget, setChosenTarget] = useState<ActiveLanguageId>(
    targetLang === nativeLang ? (nativeLang === 'zh' ? 'de' : 'zh') : targetLang
  );
  const [level, setLevel] = useState<OnboardingLevel>('beginner');

  // Show Intro first on brand-new users; never replay once completed!
  if (!onboardingState.hasSeenIntro || onboardingState.completed) return null;

  const t = getUIStrings(chosenNative);
  const isRTL = getLanguagePack(chosenNative).dir === 'rtl';
  const samePair = chosenNative === chosenTarget;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to jellyling v1.0.0"
    >
      <div className="relative my-auto w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={() => completeOnboarding('beginner', 'path', chosenNative, chosenTarget)}
          aria-label={t.skip}
          className="absolute end-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-2xl font-extrabold text-white shadow-md font-hanzi">
            汉
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            <span>jellyling v1.0.0 · 5 Active Languages</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {t.welcomeTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.welcomeSubtitle}</p>
        </div>

        {/* Native / UI Language */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <Globe className="h-3.5 w-3.5 text-emerald-500" />
            {t.nativeLangLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {UI_LANGUAGE_IDS.map((id) => {
              const pack = getLanguagePack(id);
              const active = chosenNative === id;
              return (
                <button
                  key={`native-${id}`}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setChosenNative(id);
                    if (id === chosenTarget) {
                      setChosenTarget(id === 'zh' ? 'de' : 'zh');
                    }
                  }}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2.5 text-xs font-bold transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <LanguageFlag code={pack.id} size="md" />
                  <span>{pack.nativeName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Language (ALL 5 ACTIVE: zh, en, fa, de, fr!) */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-sky-500" />
            {t.targetLangLabel}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {ACTIVE_TARGET_LANGUAGE_IDS.map((id) => {
              const pack = getLanguagePack(id);
              const active = chosenTarget === id;
              const disabled = id === chosenNative;
              return (
                <button
                  key={`target-${id}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    playTapSound();
                    setChosenTarget(id);
                  }}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-[11px] font-bold transition ${
                    disabled
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 opacity-35 cursor-not-allowed'
                      : active
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-sky-300'
                  }`}
                >
                  <LanguageFlag code={pack.id} size="sm" />
                  <span>{pack.nativeName}</span>
                  {(id === 'de' || id === 'fr') && (
                    <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      A1–C2
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {samePair && (
            <p className="text-xs font-bold text-rose-500">{t.sameLangError}</p>
          )}
        </div>

        {/* Starting Level */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'beginner' as const, label: t.beginnerOption },
              { id: 'basics' as const, label: t.basicsOption },
              { id: 'intermediate' as const, label: t.intermediateOption },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playTapSound();
                setLevel(item.id);
              }}
              className={`rounded-xl border p-2 text-[11px] font-bold transition ${
                level === item.id
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={samePair}
          onClick={() => {
            playTapSound();
            completeOnboarding(level, 'path', chosenNative, chosenTarget);
          }}
          className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 py-3.5 text-sm font-extrabold text-white shadow-lg hover:opacity-95 disabled:opacity-40 transition"
        >
          {t.startJourney} →
        </button>
      </div>
    </div>
  );
};
