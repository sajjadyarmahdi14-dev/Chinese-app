import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Globe2, Headphones, Heart, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UI_LANGUAGE_IDS, getLanguagePack } from '../../data/languages/registry';
import { getUIStrings } from '../../i18n/uiStrings';
import type { UILanguageId } from '../../types/app';
import { playSwipeSound } from '../../services/soundService';

export const JELLYBEAN_DEDICATION = 'Made with love jellybean';

export const IntroScreen: React.FC = () => {
  const { onboardingState, nativeLang, markIntroSeen, updateSettings } = useApp();
  const [slide, setSlide] = useState(0);
  const [previewLang, setPreviewLang] = useState<UILanguageId>(nativeLang);

  // NEVER show again once user has seen intro OR completed onboarding
  if (onboardingState.hasSeenIntro || onboardingState.completed) {
    return null;
  }

  const t = getUIStrings(previewLang);
  const isRTL = getLanguagePack(previewLang).dir === 'rtl';

  const slides: Array<{
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    badge: string;
    title: string;
    desc: string;
    emoji: string;
    isDedication?: boolean;
  }> = [
    {
      icon: Sparkles,
      accent: 'from-emerald-500 to-teal-500',
      badge: 'jellyling v1.0.0',
      title: t.introSlide1Title,
      desc: t.introSlide1Desc,
      emoji: '🎮',
    },
    {
      icon: Headphones,
      accent: 'from-sky-500 to-indigo-500',
      badge: 'TTS + Mic + 3D Cards',
      title: t.introSlide2Title,
      desc: t.introSlide2Desc,
      emoji: '🎧',
    },
    {
      icon: Trophy,
      accent: 'from-amber-500 to-orange-500',
      badge: 'ZH · DE · FR · EN · FA',
      title: t.introSlide3Title,
      desc: t.introSlide3Desc,
      emoji: '🏆',
    },
    {
      icon: Heart,
      accent: 'from-rose-500 via-pink-500 to-amber-400',
      badge: '♥',
      title: JELLYBEAN_DEDICATION,
      desc:
        previewLang === 'fa'
          ? 'همه چیز آماده است — بیایید یادگیری را شروع کنیم!'
          : previewLang === 'zh'
            ? '一切准备就绪——一起开启愉快的学习之旅吧！'
            : 'Everything is ready — let’s begin your journey!',
      emoji: '✨',
      isDedication: true,
    },
  ];

  const current = slides[slide];
  const Icon = current.icon;
  const isLast = slide === slides.length - 1;

  const handleFinish = () => {
    playSwipeSound();
    updateSettings({ nativeLang: previewLang });
    markIntroSeen(previewLang);
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="jellyling Introduction"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-6 animate-sheet-slide-up">
        {/* Top Row: Quick Language Toggle & Skip */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 p-1">
            <Globe2 className="h-3.5 w-3.5 text-slate-400 mx-1" />
            {UI_LANGUAGE_IDS.map((id) => {
              const active = previewLang === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSwipeSound();
                    setPreviewLang(id);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {id === 'fa' ? 'فارسی' : id === 'en' ? 'EN' : '中文'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleFinish}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-2 py-1"
          >
            {t.introSkip}
          </button>
        </div>

        {/* Slide Hero */}
        <div className="text-center space-y-4 py-2">
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            <div
              className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${current.accent} opacity-20 blur-xl ${
                current.isDedication ? 'animate-pulse-gentle' : ''
              }`}
            />
            <div
              className={`relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${current.accent} text-white shadow-lg ${
                current.isDedication ? 'animate-pulse-gentle' : ''
              }`}
            >
              <Icon className={`h-10 w-10 ${current.isDedication ? 'fill-white/90' : ''}`} />
            </div>
            <span className="absolute -bottom-1 -end-1 text-2xl">{current.emoji}</span>
          </div>

          <div
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold ${
              current.isDedication
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {current.badge}
          </div>

          <div className="space-y-2 min-h-[96px]">
            <h1
              dir={current.isDedication ? 'ltr' : undefined}
              className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
                current.isDedication
                  ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {current.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {current.desc}
            </p>
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => {
                playSwipeSound();
                setSlide(idx);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === slide
                  ? current.isDedication && idx === slides.length - 1
                    ? 'w-7 bg-rose-500'
                    : 'w-7 bg-emerald-500'
                  : 'w-2 bg-slate-300 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          {slide > 0 && (
            <button
              type="button"
              onClick={() => {
                playSwipeSound();
                setSlide((s) => Math.max(0, s - 1));
              }}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Previous"
            >
              {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) {
                handleFinish();
              } else {
                playSwipeSound();
                setSlide((s) => s + 1);
              }
            }}
            className={`flex-1 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-lg hover:opacity-95 transition ${
              isLast
                ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500'
                : 'bg-gradient-to-r from-emerald-600 to-teal-500'
            }`}
          >
            {isLast ? t.introStart : t.introNext}
          </button>
        </div>
      </div>
    </div>
  );
};
