import React, { useEffect, useState } from 'react';
import {
  Bot,
  Loader2,
  Mic,
  Send,
  Settings,
  Sparkles,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AITutorMessage } from '../../types/app';
import { db } from '../../db/storage';
import {
  explainMandarinGrammar,
  isAIConfigured,
  sendRoleplayTurn,
} from '../../services/aiService';
import { AudioButtons } from '../common/AudioButtons';
import {
  isSpeechRecognitionSupported,
  startMandarinSpeechCheck,
} from '../../services/speechService';

interface RoleplayScenario {
  id: string;
  title: string;
  icon: string;
  starterHanzi: string;
  starterPinyin: string;
  starterEnglish: string;
  systemGoal: string;
}

const SCENARIOS: RoleplayScenario[] = [
  {
    id: 'coffee',
    title: 'Ordering Coffee & Tea',
    icon: '☕',
    starterHanzi: '你好！请问你想喝什么？',
    starterPinyin: 'Nǐ hǎo! Qǐngwèn nǐ xiǎng hē shénme?',
    starterEnglish: 'Hello! May I ask what you would like to drink?',
    systemGoal:
      'You work at a friendly Chinese cafe. Greet the customer, take drink orders (水, 茶, 咖啡), and mention simple prices in 块.',
  },
  {
    id: 'intro',
    title: 'Introducing Yourself',
    icon: '👋',
    starterHanzi: '你好！我叫小李。你叫什么名字？',
    starterPinyin: 'Nǐ hǎo! Wǒ jiào Xiǎo Lǐ. Nǐ jiào shénme míngzi?',
    starterEnglish: 'Hi! My name is Xiao Li. What is your name?',
    systemGoal:
      'You are meeting a new friend for the first time. Ask their name, where they study/work, and chat warmly.',
  },
  {
    id: 'family',
    title: 'Talking About Family',
    icon: '👨‍👩‍👧',
    starterHanzi: '你家有几口人？你有哥哥或姐姐吗？',
    starterPinyin: 'Nǐ jiā yǒu jǐ kǒu rén? Nǐ yǒu gēge huò jiějie ma?',
    starterEnglish: 'How many people are in your family? Do you have older brothers or sisters?',
    systemGoal:
      'You are chatting about family members (爸爸, 妈妈, 哥哥, 姐姐, 弟弟, 妹妹) using 有 / 没有 and 的.',
  },
  {
    id: 'directions',
    title: 'Where & Daily Plans',
    icon: '🧭',
    starterHanzi: '今天你去哪里？你在学校学习吗？',
    starterPinyin: 'Jīntiān nǐ qù nǎlǐ? Nǐ zài xuéxiào xuéxí ma?',
    starterEnglish: 'Where are you going today? Do you study at school?',
    systemGoal:
      'Ask about today’s schedule, locations using 在, motion with 去/来, and completed actions with 了.',
  },
  {
    id: 'cafe',
    title: 'Street Food & Dining',
    icon: '🍢',
    starterHanzi: '你好！想尝尝什么小吃？要微辣还是不辣？',
    starterPinyin: 'Nǐ hǎo! Xiǎng chángchang shénme xiǎochī? Yào wēilà háishi bú là?',
    starterEnglish: 'Hi! What street snacks would you like to try? Mild spice or not spicy?',
    systemGoal:
      'Roleplay a lively Chinese night-market food vendor. Help the user order food, adjust spice levels, and pay.',
  },
  {
    id: 'shopping',
    title: 'Market Bargaining',
    icon: '🛍️',
    starterHanzi: '来看看，这些茶具和纪念品都很实惠！你喜欢哪一个？',
    starterPinyin: 'Lái kànkan, zhèxiē chájù hé jìniànpǐn dōu hěn shíhuì! Nǐ xǐhuan nǎ yí gè?',
    starterEnglish: 'Come take a look—great prices on tea sets and souvenirs! Which one do you like?',
    systemGoal:
      'Play a warm market shopkeeper in China who negotiates prices playfully in yuan using 便宜, 打折, and 成交.',
  },
  {
    id: 'daily',
    title: 'Clinic & Everyday Help',
    icon: '🏥',
    starterHanzi: '请坐，今天感觉怎么样？哪里不舒服吗？',
    starterPinyin: 'Qǐng zuò, jīntiān gǎnjué zěnmeyàng? Nǎlǐ bù shūfu ma?',
    starterEnglish: 'Please sit—how are you feeling today? Is anything bothering you?',
    systemGoal:
      'Roleplay a helpful Chinese clinic doctor or daily service assistant using clear everyday vocabulary.',
  },
];

export const AITutorTab: React.FC = () => {
  const {
    aiConfig,
    settings,
    isOnline,
    setActiveTab,
    tutorPrefill,
    clearTutorPrefill,
    showToast,
  } = useApp();
  const showPinyin = settings.pinyinMode === 'both';
  const configured = isAIConfigured(aiConfig);

  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [contextNote, setContextNote] = useState<string | null>(null);
  const [hskLevel, setHskLevel] = useState(1);
  const [messages, setMessages] = useState<AITutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);

  // Quick grammar lookup state
  const [explainInput, setExplainInput] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [explainOutput, setExplainOutput] = useState<string | null>(null);

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  useEffect(() => {
    if (!tutorPrefill) return;
    if (tutorPrefill.scenarioId && SCENARIOS.some((s) => s.id === tutorPrefill.scenarioId)) {
      setScenarioId(tutorPrefill.scenarioId);
    }
    if (tutorPrefill.initialPrompt) {
      setInput(tutorPrefill.initialPrompt);
    }
    if (tutorPrefill.starterNote) {
      setContextNote(tutorPrefill.starterNote);
    }
    clearTutorPrefill();
  }, [tutorPrefill, clearTutorPrefill]);

  useEffect(() => {
    const load = async () => {
      const saved = await db.aiMessages
        .where('scenarioId')
        .equals(scenarioId)
        .sortBy('createdAt');
      if (saved.length > 0) {
        setMessages(saved);
      } else {
        const starter: AITutorMessage = {
          id: `starter-${scenarioId}`,
          role: 'assistant',
          scenarioId,
          rawText: activeScenario.starterHanzi,
          hanzi: activeScenario.starterHanzi,
          pinyin: activeScenario.starterPinyin,
          english: activeScenario.starterEnglish,
          createdAt: Date.now(),
        };
        setMessages([starter]);
      }
    };
    void load();
  }, [scenarioId, activeScenario]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || sending || !configured) return;

    const userMsg: AITutorMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      scenarioId,
      rawText: text,
      createdAt: Date.now(),
    };

    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setSending(true);
    await db.aiMessages.put(userMsg);

    try {
      const reply = await sendRoleplayTurn(
        aiConfig,
        activeScenario.systemGoal,
        nextMsgs,
        text,
        hskLevel
      );
      const aiMsg: AITutorMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        scenarioId,
        rawText: reply.hanzi,
        hanzi: reply.hanzi,
        pinyin: reply.pinyin,
        english: reply.english,
        grammarTip: reply.grammarTip,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      await db.aiMessages.put(aiMsg);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'AI request failed.');
    } finally {
      setSending(false);
    }
  };

  const handleClearScenario = async () => {
    await db.aiMessages.where('scenarioId').equals(scenarioId).delete();
    const starter: AITutorMessage = {
      id: `starter-${scenarioId}-${Date.now()}`,
      role: 'assistant',
      scenarioId,
      rawText: activeScenario.starterHanzi,
      hanzi: activeScenario.starterHanzi,
      pinyin: activeScenario.starterPinyin,
      english: activeScenario.starterEnglish,
      createdAt: Date.now(),
    };
    setMessages([starter]);
  };

  const handleVoiceInput = () => {
    if (!isSpeechRecognitionSupported() || listening) return;
    setListening(true);
    startMandarinSpeechCheck({
      onResult: (transcript) => {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      onError: (msg) => showToast(msg),
      onEnd: () => setListening(false),
    });
  };

  const handleExplainSentence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!explainInput.trim() || !configured || explaining) return;
    setExplaining(true);
    setExplainOutput(null);
    try {
      const res = await explainMandarinGrammar(aiConfig, explainInput.trim());
      setExplainOutput(res);
    } catch (err) {
      setExplainOutput(
        err instanceof Error ? err.message : 'Failed to explain sentence.'
      );
    } finally {
      setExplaining(false);
    }
  };

  if (!configured) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <Bot className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Optional AI Mandarin Tutor
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            HanziPath works 100% offline without AI. Want interactive roleplay chats, instant grammar breakdowns, and custom SRS quizzes? Connect a free OpenAI-compatible provider (like OpenRouter <code className="font-mono">:free</code> models or Groq) in Settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
        >
          <Settings className="h-4 w-4" />
          <span>Configure AI Provider in Settings</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Scenario & Level Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                AI Mandarin Roleplay Partner
              </h1>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <WifiOff className="h-3 w-3" />
                  Offline
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[240px] sm:max-w-none">
              Model: {aiConfig.selectedModel}
            </p>
            {contextNote && (
              <p className="mt-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {contextNote}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={hskLevel}
              onChange={(e) => setHskLevel(Number(e.target.value))}
              aria-label="Target HSK level"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => (
                <option key={lvl} value={lvl}>
                  HSK {lvl}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void handleClearScenario()}
              title="Reset Conversation"
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioId(sc.id)}
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                sc.id === scenarioId
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>{sc.icon}</span>
              <span className="truncate">{sc.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-emerald-600 px-3.5 py-2.5 text-sm text-white shadow-xs">
                    {msg.rawText}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-2 shadow-xs">
                  <div className="text-lg font-bold font-hanzi text-slate-900 dark:text-white">
                    {msg.hanzi || msg.rawText}
                  </div>
                  {showPinyin && msg.pinyin && (
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {msg.pinyin}
                    </div>
                  )}
                  {msg.english && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {msg.english}
                    </div>
                  )}
                  {msg.grammarTip && (
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                      💡 {msg.grammarTip}
                    </div>
                  )}
                  <AudioButtons text={msg.hanzi || msg.rawText} compact />
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-400 pl-2">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
              <span>AI partner is replying...</span>
            </div>
          )}
        </div>

        {/* Message Input */}
        <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {isSpeechRecognitionSupported() && (
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={listening}
              title="Speak Mandarin"
              className={`rounded-xl border p-2.5 transition ${
                listening
                  ? 'border-rose-500 bg-rose-500 text-white animate-pulse'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Reply in Chinese, Pinyin, or English..."
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="rounded-xl bg-emerald-600 p-2.5 text-white hover:bg-emerald-700 disabled:opacity-40 transition"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Instant Sentence & Grammar Explainer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
          <Sparkles className="h-4 w-4 text-emerald-500" />
          <span>Instant Grammar & Sentence Explainer</span>
        </div>
        <form onSubmit={(e) => void handleExplainSentence(e)} className="flex gap-2">
          <input
            type="text"
            value={explainInput}
            onChange={(e) => setExplainInput(e.target.value)}
            placeholder="Paste any Mandarin sentence (e.g. 我在家看了一本书)"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={explaining || !explainInput.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            {explaining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Explain'}
          </button>
        </form>
        {explainOutput && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
            {explainOutput}
          </div>
        )}
      </div>
    </div>
  );
};
