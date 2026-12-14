import React from 'react';
import {
  BookOpen,
  Compass,
  GraduationCap,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OnboardingModal: React.FC = () => {
  const { onboardingState, completeOnboarding } = useApp();

  if (onboardingState.completed) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to HanziPath"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={() => completeOnboarding('beginner', 'hsk1')}
          aria-label="Skip onboarding"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-2xl font-extrabold text-white shadow-md font-hanzi">
            汉
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            <span>HanziPath v1.1.0 · 100% Free & Offline</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Choose Your Mandarin Starting Point
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Where are you in your Chinese journey? We will take you straight to the best place to begin.
          </p>
        </div>

        <div className="space-y-2.5">
          {/* Beginner */}
          <button
            type="button"
            onClick={() => completeOnboarding('beginner', 'pinyin')}
            className="w-full flex items-start gap-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-left hover:border-emerald-500 transition"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Volume2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                Total Beginner — Start with Pinyin & Tones
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Learn Mandarin sounds, all 4 tones + neutral tone, and tap interactive Pinyin syllables first.
              </p>
            </div>
          </button>

          {/* Know Basics */}
          <button
            type="button"
            onClick={() => completeOnboarding('basics', 'hsk1')}
            className="w-full flex items-start gap-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4 text-left hover:border-emerald-400 transition"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                Know Basics — Jump to HSK 1 Skill Tree
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Start learning practical greetings, food ordering, numbers, and stroke-order writing right away.
              </p>
            </div>
          </button>

          {/* Intermediate / Advanced */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4 space-y-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Intermediate / Advanced (HSK 3–9)
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Already know everyday basics? Filter the curriculum directly or read graded stories.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pl-13">
              <button
                type="button"
                onClick={() => completeOnboarding('intermediate', 'hsk3')}
                className="rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700 transition"
              >
                Open HSK 3 Track
              </button>
              <button
                type="button"
                onClick={() => completeOnboarding('intermediate', 'stories')}
                className="inline-flex items-center gap-1 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-purple-700 dark:text-purple-300"
              >
                <BookOpen className="h-3.5 w-3.5" /> Graded Stories
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          You can switch HSK levels, toggle Pinyin visibility, or re-open this setup anytime.
        </p>
      </div>
    </div>
  );
};
