import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Settings,
  NotebookPen,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  PRACTICE_PACKS,
  type NonZhLanguageId,
  type PracticeFriend,
  type PracticeStory,
} from '../../data/languages/practiceContent';
import type { AIProviderConfig, UILanguageId } from '../../types/app';
import { isAIConfigured, sendMultiLangTutorTurn, type MultiLangTutorMode } from '../../services/aiService';
import { isSpeechRecognitionSupported, startSpeechCheck } from '../../services/speechService';
import { speakText, stopSpeaking } from '../../services/ttsService';
import {
  playCorrectSound,
  playLessonCompleteSound,
  playTapSound,
  playWrongBuzzSound,
} from '../../services/soundService';
import { JellyMascot } from '../common/JellyMascot';
import { VocabSticker, matchVocabStickerKey } from '../common/VocabSticker';

interface BaseProps {
  targetLang: NonZhLanguageId;
  nativeLang: UILanguageId;
  onAddXP?: (amount: number) => void;
}

const UI_COPY: Record<
  UILanguageId,
  {
    back: string;
    listen: string;
    slow: string;
    startChat: string;
    replyIdeas: string;
    tapToSend: string;
    chatDone: string;
    chatDoneSub: string;
    replayChat: string;
    readStory: string;
    showTranslations: string;
    hideTranslations: string;
    keyVocab: string;
    quickQuiz: string;
    correct: string;
    tryAgain: string;
    quizHint: string;
    examples: string;
    rule: string;
    checkAnswer: string;
    aiTitle: string;
    aiSubtitle: string;
    aiBadge: string;
    aiTapHint: string;
    aiReset: string;
  }
> = {
  fa: {
    back: 'بازگشت',
    listen: 'پخش صدا',
    slow: 'آهسته',
    startChat: 'شروع گفتگو',
    replyIdeas: 'پیشنهاد پاسخ',
    tapToSend: 'برای ارسال لمس کنید',
    chatDone: 'آفرین! مکالمه کامل شد',
    chatDoneSub: 'امتیاز تجربه دریافت کردید و تلفظ را تمرین کردید.',
    replayChat: 'تمرین دوباره',
    readStory: 'خواندن داستان',
    showTranslations: 'نمایش ترجمه',
    hideTranslations: 'مخفی‌کردن ترجمه',
    keyVocab: 'واژگان کلیدی',
    quickQuiz: 'آزمون سریع درک مطلب',
    correct: 'عالی! پاسخ درست است',
    tryAgain: 'دوباره امتحان کنید',
    quizHint: 'گزینه درست را انتخاب کنید:',
    examples: 'مثال‌ها',
    rule: 'قانون کلیدی',
    checkAnswer: 'پاسخ',
    aiTitle: 'مربی هوشمند گفتگو',
    aiSubtitle: 'با جمله‌های واقعی این زبان، تلفظ و مکالمه را آفلاین تمرین کنید.',
    aiBadge: 'آفلاین + صدا',
    aiTapHint: 'یک سناریو انتخاب کنید تا با پخش صوتی شروع شود.',
    aiReset: 'انتخاب سناریوی دیگر',
  },
  en: {
    back: 'Back',
    listen: 'Listen',
    slow: 'Slow',
    startChat: 'Start Voice Chat',
    replyIdeas: 'Reply Ideas',
    tapToSend: 'Tap to reply',
    chatDone: 'Awesome! Conversation complete',
    chatDoneSub: 'You earned XP and practiced natural pronunciation.',
    replayChat: 'Practice Again',
    readStory: 'Read Story',
    showTranslations: 'Show translations',
    hideTranslations: 'Hide translations',
    keyVocab: 'Key Vocabulary',
    quickQuiz: 'Quick Comprehension Check',
    correct: 'Spot on! Correct answer',
    tryAgain: 'Not quite — try again',
    quizHint: 'Pick the best answer:',
    examples: 'Examples',
    rule: 'Key Rule',
    checkAnswer: 'Quiz',
    aiTitle: 'Smart Conversation Coach',
    aiSubtitle: 'Practice real starter prompts with native audio — works offline.',
    aiBadge: 'Offline + Audio',
    aiTapHint: 'Pick a scenario below to hear and practice the opener.',
    aiReset: 'Choose another scenario',
  },
  zh: {
    back: '返回',
    listen: '朗读',
    slow: '慢速',
    startChat: '开始对话',
    replyIdeas: '回复建议',
    tapToSend: '点击回复',
    chatDone: '太棒了！对话完成',
    chatDoneSub: '你获得了经验值并练习了地道发音。',
    replayChat: '再练一次',
    readStory: '阅读故事',
    showTranslations: '显示翻译',
    hideTranslations: '隐藏翻译',
    keyVocab: '核心词汇',
    quickQuiz: '快速理解测验',
    correct: '回答正确！',
    tryAgain: '再试一次',
    quizHint: '选择正确答案：',
    examples: '例句',
    rule: '核心规则',
    checkAnswer: '测验',
    aiTitle: '智能对话教练',
    aiSubtitle: '使用地道开场白离线练习发音与对话。',
    aiBadge: '离线 + 语音',
    aiTapHint: '选择一个场景开始听音练习。',
    aiReset: '切换其他场景',
  },
};

function playLine(text: string, ttsLang: string, speed: 'normal' | 'slow' = 'normal') {
  playTapSound();
  stopSpeaking();
  void speakText(text, ttsLang, { speed });
}

/* ──────────────────────────────────────────────────────────
   1. Voice Chat / Roleplay Friends
   ────────────────────────────────────────────────────────── */
export const MultiLangFriendsView: React.FC<
  BaseProps & { onSessionActiveChange?: (active: boolean) => void }
> = ({ targetLang, nativeLang, onAddXP, onSessionActiveChange }) => {
  const pack = PRACTICE_PACKS[targetLang];
  const copy = UI_COPY[nativeLang];
  const [selectedFriend, setSelectedFriend] = useState<PracticeFriend | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [replies, setReplies] = useState<string[]>([]);
  const [completed, setCompleted] = useState(false);
  const [micListening, setMicListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const handleFriendSpeak = () => {
    if (!isSpeechRecognitionSupported()) {
      setMicError('Speech recognition is not supported in this browser.');
      return;
    }
    setMicError(null);
    playTapSound();
    setMicListening(true);
    startSpeechCheck({
      lang: pack.ttsLang,
      onResult: (transcript) => {
        setMicListening(false);
        if (transcript.trim()) handleReply(transcript.trim());
      },
      onError: (err) => {
        setMicListening(false);
        setMicError(err);
      },
      onEnd: () => setMicListening(false),
    });
  };

  useEffect(() => {
    setSelectedFriend(null);
    setStepIndex(0);
    setReplies([]);
    setCompleted(false);
    onSessionActiveChange?.(false);
  }, [targetLang, onSessionActiveChange]);

  const openFriend = (friend: PracticeFriend) => {
    playTapSound();
    setSelectedFriend(friend);
    setStepIndex(0);
    setReplies([]);
    setCompleted(false);
    onSessionActiveChange?.(true);
    playLine(friend.greeting, pack.ttsLang);
  };

  const closeFriend = () => {
    stopSpeaking();
    playTapSound();
    setSelectedFriend(null);
    onSessionActiveChange?.(false);
  };

  const handleReply = (text: string) => {
    playCorrectSound(replies.length + 1);
    const nextReplies = [...replies, text];
    setReplies(nextReplies);
    playLine(text, pack.ttsLang);
    if (!selectedFriend) return;
    const nextIdx = stepIndex + 1;
    if (nextIdx >= selectedFriend.turns.length) {
      setCompleted(true);
      playLessonCompleteSound();
      onAddXP?.(30);
    } else {
      setStepIndex(nextIdx);
    }
  };

  if (selectedFriend) {
    const visibleTurns = selectedFriend.turns.slice(0, Math.min(stepIndex + 1, selectedFriend.turns.length));
    return (
      <div className="space-y-4">
        <div className="duo-card p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeFriend}
            className="duo-btn duo-btn-ghost px-3 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.back}</span>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl">{selectedFriend.emoji}</span>
            <div className="min-w-0">
              <p className="text-sm font-black text-slate-900 dark:text-white truncate">
                {selectedFriend.name}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {selectedFriend.city} · {selectedFriend.level}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
            {selectedFriend.level}
          </span>
        </div>

        <div className="space-y-3">
          {visibleTurns.map((turn, idx) => {
            const isFriend = turn.speaker === 'friend';
            return (
              <div
                key={`${turn.text}-${idx}`}
                className={`flex ${isFriend ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl border-2 p-3.5 space-y-1.5 ${
                    isFriend
                      ? 'bg-white dark:bg-[#202f36] border-slate-200 dark:border-[#37464f]'
                      : 'bg-sky-500/15 border-sky-500/40'
                  }`}
                >
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white" dir="auto">
                    {turn.text}
                  </p>
                  {turn.translit && (
                    <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {turn.translit}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {turn.translation[nativeLang]}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => playLine(turn.text, pack.ttsLang, 'normal')}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#131f24] px-2.5 py-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:opacity-80"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{copy.listen}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => playLine(turn.text, pack.ttsLang, 'slow')}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#131f24] px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:opacity-80"
                    >
                      <span>🐢 {copy.slow}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {replies.map((reply, idx) => (
            <div key={`r-${idx}`} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5">
                <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300" dir="auto">
                  {reply}
                </p>
              </div>
            </div>
          ))}
        </div>

        {!completed ? (
          <div className="duo-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-500">
                <Lightbulb className="h-4 w-4" />
                <span>{copy.replyIdeas}</span>
              </div>
              <button
                type="button"
                onClick={handleFriendSpeak}
                className={`duo-btn px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 ${
                  micListening ? 'duo-btn-red' : 'duo-btn-blue'
                }`}
              >
                {micListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                <span>{micListening ? '...' : 'Speak'}</span>
              </button>
            </div>
            {micError && <p className="text-[11px] font-bold text-rose-500">{micError}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedFriend.replyIdeas.map((idea) => (
                <button
                  key={idea.text}
                  type="button"
                  onClick={() => handleReply(idea.text)}
                  className="duo-tile p-3 text-start space-y-1 hover:border-emerald-400 transition"
                >
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white" dir="auto">
                    {idea.text}
                  </p>
                  {idea.translit && (
                    <p className="text-[11px] font-semibold text-sky-500">{idea.translit}</p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {idea.meaning[nativeLang]}
                  </p>
                  <span className="inline-block text-[10px] font-black text-emerald-500">
                    {copy.tapToSend} →
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="duo-card p-5 text-center space-y-3 border-emerald-500/50">
            <div className="flex justify-center">
              <JellyMascot mood="cheering" size={76} />
            </div>
            <h3 className="text-lg font-black text-emerald-500">{copy.chatDone}</h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {copy.chatDoneSub}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => openFriend(selectedFriend)}
                className="duo-btn duo-btn-green px-4 py-2.5 text-xs"
              >
                {copy.replayChat}
              </button>
              <button
                type="button"
                onClick={closeFriend}
                className="duo-btn duo-btn-ghost px-4 py-2.5 text-xs"
              >
                {copy.back}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="duo-card p-4 sm:p-5 flex items-center gap-4">
        <JellyMascot mood="happy" size={68} />
        <div className="space-y-1 min-w-0">
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            {pack.friendsTitle[nativeLang]}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {pack.friendsSubtitle[nativeLang]}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pack.friends.map((friend) => (
          <button
            key={friend.id}
            type="button"
            onClick={() => openFriend(friend)}
            className="duo-card p-4 text-start space-y-3 hover:border-emerald-400 transition group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${friend.accentColor} flex items-center justify-center text-2xl shrink-0 shadow-sm`}
                >
                  {friend.emoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-black text-slate-900 dark:text-white truncate">
                      {friend.name}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                      {friend.level}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {friend.city}
                  </p>
                </div>
              </div>
              <MessageCircle className="h-4 w-4 text-sky-500 shrink-0" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-black text-slate-800 dark:text-slate-100">
                {friend.scenarioTitle[nativeLang]}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {friend.scenarioSubtitle[nativeLang]}
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 dark:bg-[#131f24] px-3 py-2">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-2" dir="auto">
                “{friend.greeting}”
              </p>
            </div>

            <div className="flex items-center justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
              <span>{copy.startChat}</span>
              <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   2. Graded Mini-Stories Reader
   ────────────────────────────────────────────────────────── */
export const MultiLangStoriesView: React.FC<
  BaseProps & { onReaderActiveChange?: (active: boolean) => void }
> = ({ targetLang, nativeLang, onAddXP, onReaderActiveChange }) => {
  const pack = PRACTICE_PACKS[targetLang];
  const copy = UI_COPY[nativeLang];
  const [activeStory, setActiveStory] = useState<PracticeStory | null>(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    setActiveStory(null);
    setSelectedOption(null);
    onReaderActiveChange?.(false);
  }, [targetLang, onReaderActiveChange]);

  const openStory = (story: PracticeStory) => {
    playTapSound();
    setActiveStory(story);
    setSelectedOption(null);
    onReaderActiveChange?.(true);
  };

  const closeStory = () => {
    stopSpeaking();
    playTapSound();
    setActiveStory(null);
    onReaderActiveChange?.(false);
  };

  if (activeStory) {
    const isCorrect = selectedOption === activeStory.quiz.correctIndex;
    return (
      <div className="space-y-4">
        <div className="duo-card p-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={closeStory}
            className="duo-btn duo-btn-ghost px-3 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.back}</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeStory.emoji}</span>
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              {activeStory.title[nativeLang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowTranslations((v) => !v)}
            className="rounded-xl bg-slate-100 dark:bg-[#131f24] px-3 py-1.5 text-[11px] font-bold text-sky-600 dark:text-sky-400"
          >
            {showTranslations ? copy.hideTranslations : copy.showTranslations}
          </button>
        </div>

        <div className="space-y-2.5">
          {activeStory.lines.map((line, i) => (
            <button
              key={i}
              type="button"
              onClick={() => playLine(line.target, pack.ttsLang)}
              className="duo-card w-full p-3.5 text-start flex items-start justify-between gap-3 hover:border-sky-400 transition"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white" dir="auto">
                  {line.target}
                </p>
                {line.translit && (
                  <p className="text-[11px] font-semibold text-emerald-500">{line.translit}</p>
                )}
                {showTranslations && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {line.translation[nativeLang]}
                  </p>
                )}
              </div>
              <Volume2 className="h-4 w-4 text-sky-500 shrink-0 mt-1" />
            </button>
          ))}
        </div>

        <div className="duo-card p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-purple-500">
            <BookOpen className="h-4 w-4" />
            <span>{copy.keyVocab}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeStory.vocab.map((item) => {
              const stickerKey = matchVocabStickerKey(item.meaning.en);
              return (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => playLine(item.word, pack.ttsLang)}
                  className="duo-tile p-2.5 flex items-center gap-2.5 text-start"
                >
                  {stickerKey && <VocabSticker sticker={stickerKey} size={28} />}
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 dark:text-white" dir="auto">
                      {item.word}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.meaning[nativeLang]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="duo-card p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-500">
            <HelpCircle className="h-4 w-4" />
            <span>{copy.quickQuiz}</span>
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white">
            {activeStory.quiz.question[nativeLang]}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {activeStory.quiz.options.map((opt, idx) => {
              const chosen = selectedOption === idx;
              const right = idx === activeStory.quiz.correctIndex;
              let cls = 'duo-tile p-3 text-start text-xs font-bold';
              if (chosen && right) {
                cls =
                  'rounded-2xl border-2 border-emerald-500 bg-emerald-500/15 p-3 text-start text-xs font-black text-emerald-700 dark:text-emerald-300';
              } else if (chosen && !right) {
                cls =
                  'rounded-2xl border-2 border-rose-500 bg-rose-500/15 p-3 text-start text-xs font-black text-rose-700 dark:text-rose-300';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedOption(idx);
                    if (right) {
                      playCorrectSound(2);
                      onAddXP?.(20);
                    } else {
                      playWrongBuzzSound();
                    }
                  }}
                  className={cls}
                >
                  {opt[nativeLang]}
                </button>
              );
            })}
          </div>
          {selectedOption !== null && (
            <div
              className={`flex items-center gap-2 text-xs font-black ${
                isCorrect ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              <span>{isCorrect ? copy.correct : copy.tryAgain}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {pack.stories.map((story) => (
        <button
          key={story.id}
          type="button"
          onClick={() => openStory(story)}
          className="duo-card p-4 text-start space-y-2.5 hover:border-sky-400 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-3xl">{story.emoji}</span>
            <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-black text-sky-600 dark:text-sky-400">
              {story.level}
            </span>
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {story.title[nativeLang]}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {story.summary[nativeLang]}
          </p>
          <div className="flex items-center justify-between text-xs font-black text-sky-500 pt-1">
            <span>{copy.readStory}</span>
            <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </div>
        </button>
      ))}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   3. Grammar Cheat-Sheets
   ────────────────────────────────────────────────────────── */
export const MultiLangGrammarView: React.FC<BaseProps> = ({ targetLang, nativeLang }) => {
  const pack = PRACTICE_PACKS[targetLang];
  const copy = UI_COPY[nativeLang];

  return (
    <div className="space-y-3">
      {pack.grammar.map((card) => (
        <div key={card.id} className="duo-card p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-purple-500" />
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {card.title[nativeLang]}
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {card.summary[nativeLang]}
              </p>
            </div>
            <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-black text-purple-600 dark:text-purple-400 shrink-0">
              {card.badge}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-100 dark:bg-[#131f24] p-3 text-xs font-bold text-slate-700 dark:text-slate-200 leading-relaxed">
            <span className="text-purple-500 font-black me-1.5">{copy.rule}:</span>
            {card.rule[nativeLang]}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {copy.examples}
            </p>
            {card.examples.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => playLine(ex.target, pack.ttsLang)}
                className="duo-tile w-full p-3 flex items-center justify-between gap-2 text-start"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white" dir="auto">
                    {ex.target}
                  </p>
                  {ex.translit && (
                    <p className="text-[11px] font-semibold text-emerald-500">{ex.translit}</p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ex.meaning[nativeLang]}
                  </p>
                </div>
                <Volume2 className="h-4 w-4 text-sky-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   4. Dynamic 4th Skill Lab (Idioms / der-die-das / le-la / FA Letters)
   ────────────────────────────────────────────────────────── */
export const MultiLangLabView: React.FC<BaseProps> = ({ targetLang, nativeLang, onAddXP }) => {
  const pack = PRACTICE_PACKS[targetLang];
  const copy = UI_COPY[nativeLang];
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setAnswers({});
  }, [targetLang]);

  return (
    <div className="space-y-4">
      <div className="duo-card p-4 sm:p-5 flex items-center gap-4">
        <JellyMascot mood="thinking" size={64} />
        <div className="space-y-1 min-w-0">
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            {pack.labTitle[nativeLang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pack.labSubtitle[nativeLang]}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pack.labItems.map((item) => {
          const picked = answers[item.id];
          const isCorrect = picked !== undefined && picked === item.correctOption;
          return (
            <div key={item.id} className="duo-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-600 dark:text-amber-400 mb-1">
                    {item.badge}
                  </span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white" dir="auto">
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <p className="text-xs font-bold text-sky-500">{item.subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => playLine(item.example, pack.ttsLang)}
                  className="duo-btn duo-btn-blue p-2 rounded-xl shrink-0"
                  aria-label={copy.listen}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.detail[nativeLang]}
              </p>

              <div className="rounded-xl bg-slate-100 dark:bg-[#131f24] px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200" dir="auto">
                {item.example}
              </div>

              {item.quizOptions && item.correctOption && (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {item.quizOptions.map((opt) => {
                      const active = picked === opt;
                      const right = opt === item.correctOption;
                      let cls = 'duo-tile px-3 py-1.5 text-xs font-black';
                      if (active && right) {
                        cls =
                          'rounded-xl border-2 border-emerald-500 bg-emerald-500/20 px-3 py-1.5 text-xs font-black text-emerald-600 dark:text-emerald-300';
                      } else if (active && !right) {
                        cls =
                          'rounded-xl border-2 border-rose-500 bg-rose-500/20 px-3 py-1.5 text-xs font-black text-rose-600 dark:text-rose-300';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [item.id]: opt }));
                            if (right) {
                              playCorrectSound(1);
                              onAddXP?.(10);
                            } else {
                              playWrongBuzzSound();
                            }
                          }}
                          className={cls}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <p
                      className={`text-[11px] font-black ${
                        isCorrect ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {isCorrect ? copy.correct : copy.tryAgain}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   5. Language-Aware AI Tutor View (non-zh, zero Chinese leakage!)
   ────────────────────────────────────────────────────────── */
export const MultiLangAITutorView: React.FC<
  BaseProps & { aiConfig?: AIProviderConfig; onOpenSettings?: () => void }
> = ({ targetLang, nativeLang, onAddXP, aiConfig, onOpenSettings }) => {
  const pack = PRACTICE_PACKS[targetLang];
  const copy = UI_COPY[nativeLang];
  const aiReady = Boolean(aiConfig && isAIConfigured(aiConfig));

  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<MultiLangTutorMode>('chat');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    setActiveId(null);
    setMessages([]);
    setInput('');
    setError(null);
  }, [targetLang]);

  const activePrompt = pack.aiStarterPrompts.find((p) => p.id === activeId) ?? null;

  const handleSend = async (overrideText?: string, scenarioGoal?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending || !aiConfig || !aiReady) return;
    setError(null);
    setSending(true);
    const nextHistory = [...messages, { role: 'user' as const, content: text }];
    setMessages(nextHistory);
    if (!overrideText) setInput('');
    try {
      const reply = await sendMultiLangTutorTurn({
        config: aiConfig,
        message: text,
        history: messages,
        targetLang,
        nativeLang,
        mode,
        scenarioGoal,
      });
      setMessages([...nextHistory, { role: 'assistant', content: reply }]);
      onAddXP?.(10);
      playCorrectSound(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach AI provider.');
      playWrongBuzzSound();
    } finally {
      setSending(false);
    }
  };

  const handleMic = () => {
    if (!isSpeechRecognitionSupported()) {
      setError('Speech recognition is not supported on this browser.');
      return;
    }
    setError(null);
    playTapSound();
    setListening(true);
    startSpeechCheck({
      lang: pack.ttsLang,
      onResult: (transcript) => {
        setListening(false);
        if (transcript.trim()) setInput(transcript.trim());
      },
      onError: (err) => {
        setListening(false);
        setError(err);
      },
      onEnd: () => setListening(false),
    });
  };

  const modeLabels: Record<MultiLangTutorMode, string> =
    nativeLang === 'fa'
      ? { chat: 'گفتگو', grammar: 'گرامر', roleplay: 'سناریو' }
      : nativeLang === 'zh'
        ? { chat: '对话', grammar: '语法', roleplay: '角色扮演' }
        : { chat: 'Chat', grammar: 'Grammar', roleplay: 'Roleplay' };

  const configureHint =
    nativeLang === 'fa'
      ? 'برای چت زنده با هوش مصنوعی، کلید API رایگان خود را در پروفایل تنظیم کنید.'
      : nativeLang === 'zh'
        ? '如需实时 AI 对话，请在个人资料中配置您的免费 API 密钥。'
        : 'Add a free API key in Profile to unlock live multi-language AI chat.';

  const sendLabel = nativeLang === 'fa' ? 'ارسال' : nativeLang === 'zh' ? '发送' : 'Send';
  const inputPlaceholder =
    nativeLang === 'fa'
      ? 'پیام خود را بنویسید یا با میکروفون بگویید...'
      : nativeLang === 'zh'
        ? '输入消息或点击麦克风说话...'
        : 'Type your message or tap the mic to speak...';

  return (
    <div className="space-y-4">
      <div className="duo-card p-5 flex items-center gap-4">
        <JellyMascot mood={sending ? 'thinking' : messages.length > 0 ? 'cheering' : 'wink'} size={72} />
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-black text-slate-900 dark:text-white">
              {copy.aiTitle}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3 w-3" />
              {aiReady ? 'Live AI + Audio' : copy.aiBadge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {copy.aiSubtitle}
          </p>
        </div>
      </div>

      {aiReady ? (
        <div className="duo-card p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['chat', 'grammar', 'roleplay'] as MultiLangTutorMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  playTapSound();
                  setMode(m);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-black transition ${
                  mode === m
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-[#131f24] text-slate-600 dark:text-slate-300'
                }`}
              >
                {modeLabels[m]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {pack.aiStarterPrompts.map((prompt) => (
              <button
                key={prompt.id}
                type="button"
                onClick={() => {
                  setActiveId(prompt.id);
                  setMode('roleplay');
                  void handleSend(prompt.starter, prompt.goal);
                }}
                className="duo-tile px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5"
              >
                <span>{prompt.icon}</span>
                <span>{prompt.title[nativeLang]}</span>
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pe-1">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl border-2 p-3 space-y-1.5 ${
                      msg.role === 'user'
                        ? 'border-sky-500/40 bg-sky-500/15 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-[#37464f] bg-slate-50 dark:bg-[#131f24] text-slate-900 dark:text-white'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-semibold whitespace-pre-wrap leading-relaxed" dir="auto">
                      {msg.content}
                    </p>
                    {msg.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => playLine(msg.content, pack.ttsLang, 'normal')}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-[#202f36] px-2 py-1 text-[10px] font-bold text-sky-600 dark:text-sky-400"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>{copy.listen}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMic}
              aria-label="Speak"
              className={`duo-btn p-2.5 rounded-xl shrink-0 ${listening ? 'duo-btn-red' : 'duo-btn-blue'}`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(undefined, activePrompt?.goal);
                }
              }}
              placeholder={inputPlaceholder}
              dir="auto"
              className="flex-1 rounded-xl border-2 border-slate-200 dark:border-[#37464f] bg-white dark:bg-[#131f24] px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              disabled={!input.trim() || sending}
              onClick={() => void handleSend(undefined, activePrompt?.goal)}
              className="duo-btn duo-btn-green px-3.5 py-2.5 text-xs inline-flex items-center gap-1.5 disabled:opacity-40 shrink-0"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="hidden sm:inline">{sendLabel}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="duo-card p-3.5 flex flex-wrap items-center justify-between gap-2 border-amber-400/40 bg-amber-500/10">
            <p className="text-xs font-bold text-amber-700 dark:text-amber-300">{configureHint}</p>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="duo-btn duo-btn-orange px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </button>
            )}
          </div>

          {activePrompt ? (
            <div className="duo-card p-5 space-y-4 border-emerald-500/40">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{activePrompt.icon}</span>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    {activePrompt.title[nativeLang]}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="duo-btn duo-btn-ghost px-3 py-1.5 text-xs"
                >
                  {copy.aiReset}
                </button>
              </div>
              <div className="rounded-2xl bg-slate-100 dark:bg-[#131f24] p-4 space-y-2">
                <p className="text-base font-black text-slate-900 dark:text-white" dir="auto">
                  “{activePrompt.starter}”
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {activePrompt.translation[nativeLang]}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playLine(activePrompt.starter, pack.ttsLang, 'normal');
                    onAddXP?.(10);
                  }}
                  className="duo-btn duo-btn-green px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>{copy.listen}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playLine(activePrompt.starter, pack.ttsLang, 'slow')}
                  className="duo-btn duo-btn-blue px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
                >
                  <span>🐢 {copy.slow}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                {copy.aiTapHint}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pack.aiStarterPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => {
                      setActiveId(prompt.id);
                      playLine(prompt.starter, pack.ttsLang, 'normal');
                    }}
                    className="duo-card p-4 text-start space-y-2 hover:border-emerald-400 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{prompt.icon}</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">
                        {prompt.title[nativeLang]}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200" dir="auto">
                      “{prompt.starter}”
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {prompt.translation[nativeLang]}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
