import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCourseForPair, getLanguagePack } from '../../data/languages/registry';
import { PRACTICE_PACKS, type NonZhLanguageId } from '../../data/languages/practiceContent';
import { speakText, stopSpeaking } from '../../services/ttsService';
import { playCorrectSound, playFlipSound, playLessonCompleteSound, playTapSound } from '../../services/soundService';
import { JellyMascot } from '../common/JellyMascot';
import { VocabSticker, matchVocabStickerKey } from '../common/VocabSticker';
import type { UILanguageId } from '../../types/app';

interface ReviewCard {
  id: string;
  target: string;
  translit?: string;
  meaning: string;
  example?: string;
  stickerKey: ReturnType<typeof matchVocabStickerKey>;
}

const COPY: Record<
  UILanguageId,
  {
    title: string;
    subtitle: string;
    tapFlip: string;
    listen: string;
    slow: string;
    again: string;
    hard: string;
    good: string;
    easy: string;
    doneTitle: string;
    doneSub: string;
    restart: string;
    reviewed: string;
    cardsLeft: string;
  }
> = {
  fa: {
    title: 'مرور هوشمند فلش‌کارت',
    subtitle: 'کلمات کلیدی زبان انتخاب‌شده را با صدا و تکرار فاصله‌دار مرور کنید.',
    tapFlip: 'برای دیدن معنی لمس کنید',
    listen: 'پخش صدا',
    slow: 'آهسته',
    again: 'دوباره',
    hard: 'سخت',
    good: 'خوب',
    easy: 'آسان',
    doneTitle: 'آفرین! مرور این دور کامل شد',
    doneSub: 'امتیاز تجربه دریافت کردید و حافظه بلندمدت تقویت شد.',
    restart: 'مرور دوباره',
    reviewed: 'مرورشده',
    cardsLeft: 'کارت باقی‌مانده',
  },
  en: {
    title: 'Smart Flashcard Review',
    subtitle: 'Practice active-language vocabulary with audio and spaced repetition.',
    tapFlip: 'Tap card to reveal meaning',
    listen: 'Listen',
    slow: 'Slow',
    again: 'Again',
    hard: 'Hard',
    good: 'Good',
    easy: 'Easy',
    doneTitle: 'Awesome! Review session complete',
    doneSub: 'You earned XP and strengthened your long-term recall.',
    restart: 'Review Again',
    reviewed: 'Reviewed',
    cardsLeft: 'cards left',
  },
  zh: {
    title: '智能闪卡复习',
    subtitle: '使用音频和间隔重复练习当前目标语言核心词汇。',
    tapFlip: '点击卡片查看释义',
    listen: '朗读',
    slow: '慢速',
    again: '重来',
    hard: '困难',
    good: '良好',
    easy: '简单',
    doneTitle: '太棒了！本轮复习完成',
    doneSub: '你已获得经验值并巩固了长期记忆。',
    restart: '再复习一次',
    reviewed: '已复习',
    cardsLeft: '张剩余',
  },
};

export const MultiLangReviewView: React.FC<{ targetLang: NonZhLanguageId }> = ({ targetLang }) => {
  const { nativeLang, addXP } = useApp();
  const copy = COPY[nativeLang];
  const pack = getLanguagePack(targetLang);
  const practicePack = PRACTICE_PACKS[targetLang];

  const cards = useMemo<ReviewCard[]>(() => {
    const out: ReviewCard[] = [];
    const seen = new Set<string>();
    const pushCard = (item: Omit<ReviewCard, 'stickerKey'>) => {
      const clean = item.target.trim();
      if (!clean || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      out.push({
        ...item,
        stickerKey: matchVocabStickerKey(item.meaning) ?? matchVocabStickerKey(clean),
      });
    };

    for (const story of practicePack.stories) {
      for (const v of story.vocab) {
        pushCard({
          id: `st-${story.id}-${v.word}`,
          target: v.word,
          translit: v.translit,
          meaning: v.meaning[nativeLang],
        });
      }
    }

    const course = getCourseForPair(nativeLang, targetLang);
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        for (const v of lesson.vocab) {
          pushCard({
            id: `vc-${lesson.id}-${v.id}`,
            target: v.target,
            translit: v.transliteration,
            meaning: v.native,
            example: v.exampleTarget,
          });
          if (out.length >= 24) break;
        }
        if (out.length >= 24) break;
      }
      if (out.length >= 24) break;
    }

    return out;
  }, [nativeLang, targetLang, practicePack.stories]);

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = cards[index];

  const handleFlip = () => {
    playFlipSound();
    setFlipped((f) => !f);
  };

  const handleSpeak = (speed: 'normal' | 'slow' = 'normal') => {
    if (!current) return;
    playTapSound();
    stopSpeaking();
    void speakText(current.target, pack.ttsLang, { speed });
  };

  const handleRate = (xp: number) => {
    playCorrectSound(xp >= 8 ? 3 : 1);
    addXP(xp);
    const nextReviewed = reviewedCount + 1;
    setReviewedCount(nextReviewed);
    setFlipped(false);
    if (index + 1 >= cards.length) {
      setDone(true);
      playLessonCompleteSound();
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleRestart = () => {
    playTapSound();
    setIndex(0);
    setFlipped(false);
    setDone(false);
  };

  const pct = cards.length > 0 ? Math.round(((done ? cards.length : index) / cards.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="duo-card p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <JellyMascot mood={done ? 'cheering' : 'happy'} size={60} />
          <div className="min-w-0 space-y-0.5">
            <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
              {copy.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {copy.subtitle}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400 shrink-0">
          <Sparkles className="h-3.5 w-3.5" />
          {reviewedCount} {copy.reviewed}
        </span>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-[#202f36] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#58cc02] to-[#1cb0f6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-end">
          {Math.max(0, cards.length - (done ? cards.length : index))} {copy.cardsLeft}
        </p>
      </div>

      {done || !current ? (
        <div className="duo-card p-6 text-center space-y-4 border-emerald-500/40">
          <div className="flex justify-center">
            <JellyMascot mood="cheering" size={84} />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-emerald-500 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              <span>{copy.doneTitle}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{copy.doneSub}</p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="duo-btn duo-btn-green px-6 py-3 text-sm inline-flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{copy.restart}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleFlip}
            className="duo-card w-full min-h-[230px] p-6 flex flex-col items-center justify-center gap-3 text-center hover:border-sky-400 transition"
          >
            {current.stickerKey && <VocabSticker sticker={current.stickerKey} size={64} />}
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white" dir="auto">
              {current.target}
            </p>
            {current.translit && (
              <p className="text-sm font-bold text-emerald-500">{current.translit}</p>
            )}
            {flipped ? (
              <div className="pt-2 border-t border-slate-200 dark:border-[#37464f] w-full max-w-md space-y-1">
                <p className="text-lg font-black text-sky-500">{current.meaning}</p>
                {current.example && (
                  <p className="text-xs text-slate-500 dark:text-slate-400" dir="auto">
                    {current.example}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs font-bold text-slate-400">{copy.tapFlip}</p>
            )}
          </button>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => handleSpeak('normal')}
              className="duo-btn duo-btn-blue px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Volume2 className="h-4 w-4" />
              <span>{copy.listen}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeak('slow')}
              className="duo-btn duo-btn-ghost px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <span>🐢 {copy.slow}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleRate(2)}
              className="duo-btn duo-btn-red py-2.5 text-xs font-black"
            >
              {copy.again}
            </button>
            <button
              type="button"
              onClick={() => handleRate(5)}
              className="duo-btn duo-btn-orange py-2.5 text-xs font-black"
            >
              {copy.hard}
            </button>
            <button
              type="button"
              onClick={() => handleRate(8)}
              className="duo-btn duo-btn-blue py-2.5 text-xs font-black"
            >
              {copy.good}
            </button>
            <button
              type="button"
              onClick={() => handleRate(12)}
              className="duo-btn duo-btn-green py-2.5 text-xs font-black"
            >
              {copy.easy}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
