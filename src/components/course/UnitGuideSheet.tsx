import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Globe,
  Headphones,
  Lightbulb,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { CourseVocab, UnitTeachingGuide } from '../../data/languages/types';
import type { UILanguageId } from '../../types/app';
import { speakText, stopSpeaking } from '../../services/ttsService';
import { playGuideOpenSound, playHintSparkleSound, playTapSound } from '../../services/soundService';
import { JellyMascot } from '../common/JellyMascot';
import { VoiceStudioCard } from '../profile/VoiceStudioCard';
import { normalizeVoiceLang } from '../../services/voiceStudioService';
import {
  buildAudioLessonScript,
  type AudioLessonSection,
} from '../../utils/audioLessonScript';

interface UnitGuideSheetProps {
  guide: UnitTeachingGuide;
  vocab?: CourseVocab[];
  ttsLang: string;
  nativeLang: UILanguageId;
  unitTitle?: string;
  mode?: 'pre-lesson' | 'modal';
  onContinue: () => void;
  onClose?: () => void;
}

const COPY: Record<
  UILanguageId,
  {
    badge: string;
    grammarLabel: string;
    pronunciationLabel: string;
    mistakeLabel: string;
    cultureLabel: string;
    vocabLabel: string;
    examplesLabel: string;
    playAudioLesson: string;
    stopAudioLesson: string;
    playingNow: string;
    normalSpeed: string;
    slowSpeed: string;
    startQuiz: string;
    close: string;
  }
> = {
  fa: {
    badge: 'اول یاد بگیر!',
    grammarLabel: 'نکته گرامری',
    pronunciationLabel: 'نکته تلفظ',
    mistakeLabel: 'اشتباه رایج',
    cultureLabel: 'نکته کاربردی',
    vocabLabel: 'واژگان کلیدی این درس',
    examplesLabel: 'مثال‌های واقعی',
    playAudioLesson: 'توضیح صوتی درس',
    stopAudioLesson: 'توقف پخش',
    playingNow: 'در حال پخش',
    normalSpeed: '1.0×',
    slowSpeed: '0.7× آهسته',
    startQuiz: 'شروع تمرین‌ها ←',
    close: 'بستن راهنما',
  },
  en: {
    badge: 'Learn First!',
    grammarLabel: 'Grammar Rule',
    pronunciationLabel: 'Pronunciation Tip',
    mistakeLabel: 'Common Mistake',
    cultureLabel: 'Usage & Culture',
    vocabLabel: 'Key Vocabulary',
    examplesLabel: 'Real Examples',
    playAudioLesson: 'Play Audio Lesson',
    stopAudioLesson: 'Stop Audio',
    playingNow: 'Speaking',
    normalSpeed: '1.0×',
    slowSpeed: '0.7× Slow',
    startQuiz: 'Start Practice →',
    close: 'Close Guide',
  },
  zh: {
    badge: '先学再练！',
    grammarLabel: '语法要点',
    pronunciationLabel: '发音提示',
    mistakeLabel: '常见误区',
    cultureLabel: '实用与文化',
    vocabLabel: '核心词汇',
    examplesLabel: '真实造句',
    playAudioLesson: '播放语音讲解',
    stopAudioLesson: '停止播放',
    playingNow: '讲解中',
    normalSpeed: '1.0×',
    slowSpeed: '0.7× 慢速',
    startQuiz: '开始练习 →',
    close: '关闭指南',
  },
};

export const UnitGuideSheet: React.FC<UnitGuideSheetProps> = ({
  guide,
  vocab = [],
  ttsLang,
  nativeLang,
  unitTitle,
  mode = 'pre-lesson',
  onContinue,
  onClose,
}) => {
  const copy = COPY[nativeLang];
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [activeSection, setActiveSection] = useState<AudioLessonSection | null>(null);
  const [audioStepIdx, setAudioStepIdx] = useState(0);
  const [slowMode, setSlowMode] = useState(false);
  const [showVoiceStudio, setShowVoiceStudio] = useState(false);
  const abortRef = useRef(false);

  const script = useMemo(
    () =>
      buildAudioLessonScript({
        guide,
        vocab,
        nativeLang,
        targetTtsLang: ttsLang,
      }),
    [guide, vocab, nativeLang, ttsLang]
  );

  const stopWalkthrough = () => {
    abortRef.current = true;
    stopSpeaking();
    setIsPlayingWalkthrough(false);
    setActiveSection(null);
    setAudioStepIdx(0);
  };

  useEffect(() => {
    playGuideOpenSound();
    return () => {
      abortRef.current = true;
      stopSpeaking();
    };
  }, []);

  const handlePlayWalkthrough = async () => {
    playTapSound();
    if (isPlayingWalkthrough) {
      stopWalkthrough();
      return;
    }

    playHintSparkleSound();
    abortRef.current = false;
    stopSpeaking();
    setIsPlayingWalkthrough(true);
    const speed: 'normal' | 'slow' = slowMode ? 'slow' : 'normal';

    for (let i = 0; i < script.length; i++) {
      if (abortRef.current) break;
      const step = script[i];
      setAudioStepIdx(i + 1);
      setActiveSection(step.section);
      try {
        await speakText(step.text, step.lang, { speed });
      } catch {
        // continue gracefully if TTS throws on one segment
      }
      if (abortRef.current) break;
      await new Promise((res) => setTimeout(res, 220));
    }

    if (!abortRef.current) {
      setIsPlayingWalkthrough(false);
      setActiveSection(null);
      setAudioStepIdx(0);
    }
  };

  const playLine = (text: string) => {
    playTapSound();
    stopWalkthrough();
    void speakText(text, ttsLang, { speed: slowMode ? 'slow' : 'normal' });
  };

  const highlightCls = (section: AudioLessonSection) =>
    activeSection === section
      ? 'ring-2 ring-emerald-400 shadow-md scale-[1.01] transition-all'
      : 'transition-all';

  const handleClose = () => {
    stopWalkthrough();
    onClose?.();
  };

  const handleContinue = () => {
    playTapSound();
    stopWalkthrough();
    onContinue();
  };

  const inner = (
    <div className="duo-card p-5 space-y-4 w-full max-w-xl mx-auto max-h-[85vh] overflow-y-auto">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <JellyMascot mood={isPlayingWalkthrough ? 'cheering' : 'happy'} size={56} />
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black text-amber-600 dark:text-amber-400">
              <Lightbulb className="h-3 w-3" />
              {copy.badge}
            </span>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-0.5 leading-snug">
              {guide.title}
            </h2>
            {unitTitle && (
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                {unitTitle}
              </p>
            )}
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.close}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Dedicated Audio-Only Walkthrough Bar */}
      <div className="rounded-2xl border-2 border-sky-400/40 bg-sky-500/10 p-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handlePlayWalkthrough()}
          className={`flex-1 min-w-[170px] duo-btn py-2.5 px-3 text-xs sm:text-sm inline-flex items-center justify-center gap-2 ${
            isPlayingWalkthrough ? 'bg-rose-500 border-rose-700 text-white hover:bg-rose-400' : 'bg-sky-500 border-sky-700 text-white hover:bg-sky-400'
          }`}
        >
          {isPlayingWalkthrough ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>{copy.stopAudioLesson} ({audioStepIdx}/{script.length})</span>
            </>
          ) : (
            <>
              <Headphones className="h-4 w-4" />
              <span>{copy.playAudioLesson}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            setSlowMode((s) => !s);
          }}
          className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition shrink-0 ${
            slowMode
              ? 'border-amber-400 bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
          }`}
        >
          {slowMode ? copy.slowSpeed : copy.normalSpeed}
        </button>

        <button
          type="button"
          onClick={() => {
            playGuideOpenSound();
            setShowVoiceStudio((v) => !v);
          }}
          className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition shrink-0 ${
            showVoiceStudio
              ? 'border-fuchsia-400 bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-200'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
          }`}
        >
          {nativeLang === 'fa' ? '🎙 صداها' : nativeLang === 'zh' ? '🎙 语音' : '🎙 Voices'}
        </button>

        {isPlayingWalkthrough && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400 animate-pulse">
            <Volume2 className="h-3 w-3" />
            {copy.playingNow}
          </span>
        )}
      </div>

      {showVoiceStudio && (
        <VoiceStudioCard initialLang={normalizeVoiceLang(ttsLang)} compact />
      )}

      <div className="space-y-2.5">
        <div className={`rounded-2xl border border-purple-400/30 bg-purple-500/10 p-3.5 space-y-1 ${highlightCls('grammar')}`}>
          <p className="text-[11px] font-black text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {copy.grammarLabel}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
            {guide.grammarRule}
          </p>
        </div>

        <div className={`rounded-2xl border border-sky-400/30 bg-sky-500/10 p-3.5 space-y-1 ${highlightCls('pronunciation')}`}>
          <p className="text-[11px] font-black text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5" />
            {copy.pronunciationLabel}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
            {guide.pronunciationTip}
          </p>
        </div>

        {guide.commonMistake && (
          <div className={`rounded-2xl border border-rose-400/35 bg-rose-500/10 p-3.5 space-y-1 ${highlightCls('mistake')}`}>
            <p className="text-[11px] font-black text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              {copy.mistakeLabel}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
              {guide.commonMistake}
            </p>
          </div>
        )}

        <div className={`rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 space-y-1 ${highlightCls('culture')}`}>
          <p className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            {copy.cultureLabel}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
            {guide.culturalNote}
          </p>
        </div>
      </div>

      {vocab.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-black text-slate-500 dark:text-slate-400">
            {copy.vocabLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {vocab.slice(0, 6).map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => playLine(v.audioText ?? v.target)}
                className={`duo-tile p-2.5 flex items-center justify-between gap-2 text-start ${highlightCls(`vocab-${idx}`)}`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 dark:text-white truncate" dir="auto">
                    {v.target}
                  </p>
                  {v.transliteration && (
                    <p className="text-[10px] font-bold text-emerald-500 truncate">
                      {v.transliteration}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {v.native}
                  </p>
                </div>
                <Volume2 className="h-4 w-4 text-sky-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {guide.examples.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-black text-slate-500 dark:text-slate-400">
            {copy.examplesLabel}
          </p>
          <div className="space-y-1.5">
            {guide.examples.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => playLine(ex.target)}
                className={`duo-tile w-full p-2.5 flex items-center justify-between gap-2 text-start ${highlightCls(`example-${idx}`)}`}
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white" dir="auto">
                    {ex.target}
                  </p>
                  {ex.translit && (
                    <p className="text-[10px] font-semibold text-emerald-500">{ex.translit}</p>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{ex.meaning}</p>
                </div>
                <Volume2 className="h-4 w-4 text-sky-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleContinue}
        className="duo-btn duo-btn-green w-full py-3 text-sm inline-flex items-center justify-center gap-2"
      >
        <Play className="h-4 w-4 fill-current" />
        <span>{mode === 'pre-lesson' ? copy.startQuiz : copy.close}</span>
      </button>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) handleClose();
        }}
      >
        {inner}
      </div>
    );
  }

  return <div className="py-2">{inner}</div>;
};
