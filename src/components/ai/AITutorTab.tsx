import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  CheckCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  History,
  Loader2,
  MessageSquare,
  Mic,
  PenTool,
  Plus,
  PlusCircle,
  Send,
  Settings,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  AITutorMessage,
  AITutorMode,
  AITutorSession,
  AITutorVocabItem,
  DictionaryEntry,
} from '../../types/app';
import {
  addWordToSRS,
  createAISession,
  db,
  deleteAISession,
  getAISessionMessages,
  listAISessions,
  touchAISession,
} from '../../db/storage';
import {
  explainMandarinGrammar,
  isAIConfigured,
  sendAdvancedTutorTurn,
} from '../../services/aiService';
import { getOfflineDictionaryEntries } from '../../services/dictionaryService';
import {
  isSpeechRecognitionSupported,
  startMandarinSpeechCheck,
} from '../../services/speechService';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { MultiLangAITutorView } from '../practice/MultiLangPracticeViews';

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
    title: 'Cafe & Tea',
    icon: '☕',
    starterHanzi: '你好！请问你想喝什么？',
    starterPinyin: 'Nǐ hǎo! Qǐngwèn nǐ xiǎng hē shénme?',
    starterEnglish: 'Hello! May I ask what you would like to drink?',
    systemGoal:
      'You work at a friendly Chinese cafe. Greet the customer, take drink orders (水, 茶, 咖啡), and discuss sizes or prices.',
  },
  {
    id: 'intro',
    title: 'Self Intro',
    icon: '👋',
    starterHanzi: '你好！我叫小李。你叫什么名字？',
    starterPinyin: 'Nǐ hǎo! Wǒ jiào Xiǎo Lǐ. Nǐ jiào shénme míngzi?',
    starterEnglish: 'Hi! My name is Xiao Li. What is your name?',
    systemGoal:
      'You are meeting a new friend for the first time. Ask their name, origin, studies/work, and hobbies warmly.',
  },
  {
    id: 'family',
    title: 'Family Chat',
    icon: '👨‍👩‍👧',
    starterHanzi: '你家有几口人？你常和家人一起吃饭吗？',
    starterPinyin: 'Nǐ jiā yǒu jǐ kǒu rén? Nǐ cháng hé jiārén yìqǐ chīfàn ma?',
    starterEnglish: 'How many people are in your family? Do you often eat together with them?',
    systemGoal:
      'Chat naturally about family members, daily life at home, and weekends using 有/没有 and 的.',
  },
  {
    id: 'directions',
    title: 'Travel & Ways',
    icon: '🧭',
    starterHanzi: '今天你去哪里？需要我帮你查路线吗？',
    starterPinyin: 'Jīntiān nǐ qù nǎlǐ? Xūyào wǒ bāng nǐ chá lùxiàn ma?',
    starterEnglish: 'Where are you heading today? Do you need help checking directions?',
    systemGoal:
      'Help the user navigate subways, taxis, locations using 在, and future travel plans.',
  },
  {
    id: 'cafe',
    title: 'Night Market',
    icon: '🍢',
    starterHanzi: '你好！想尝尝什么小吃？要微辣还是不辣？',
    starterPinyin: 'Nǐ hǎo! Xiǎng chángchang shénme xiǎochī? Yào wēilà háishi bú là?',
    starterEnglish: 'Hi! What street snacks would you like? Mild spice or not spicy?',
    systemGoal:
      'Roleplay a lively night-market vendor helping the learner order skewers, customize heat, and pay.',
  },
  {
    id: 'shopping',
    title: 'Bargaining',
    icon: '🛍️',
    starterHanzi: '来看看，这些茶具和礼物都很实惠！你喜欢哪一个？',
    starterPinyin: 'Lái kànkan, zhèxiē chájù hé lǐwù dōu hěn shíhuì! Nǐ xǐhuan nǎ yí gè?',
    starterEnglish: 'Come look—great prices on tea sets and gifts! Which one catches your eye?',
    systemGoal:
      'Play a cheerful market vendor bargaining prices in yuan with 便宜, 打折, and 成交.',
  },
  {
    id: 'daily',
    title: 'Clinic / Help',
    icon: '🏥',
    starterHanzi: '请坐，今天感觉怎么样？哪里不舒服吗？',
    starterPinyin: 'Qǐng zuò, jīntiān gǎnjué zěnmeyàng? Nǎlǐ bù shūfu ma?',
    starterEnglish: 'Have a seat—how are you feeling today? Is anything bothering you?',
    systemGoal:
      'Roleplay a caring Mandarin clinic doctor or everyday assistant asking about symptoms clearly.',
  },
];

const MODE_CONFIG: {
  id: AITutorMode;
  label: string;
  shortDesc: string;
  placeholder: string;
  icon: React.FC<{ className?: string }>;
  starter: { hanzi: string; pinyin: string; english: string };
}[] = [
  {
    id: 'chat',
    label: 'Partner',
    shortDesc: 'Natural chat tailored to your HSK level & weak SRS words.',
    placeholder: 'Reply in Mandarin, Pinyin, or English...',
    icon: MessageSquare,
    starter: {
      hanzi: '你好！今天想练习什么对话？我们可以随时用中文聊聊。',
      pinyin: 'Nǐ hǎo! Jīntiān xiǎng liànxí shénme duìhuà? Wǒmen kěyǐ suíshí yòng Zhōngwén liáoliao.',
      english: 'Hi! What conversation would you like to practice today? We can chat in Chinese anytime.',
    },
  },
  {
    id: 'grammar',
    label: 'Grammar Coach',
    shortDesc: 'Strict sentence analysis with Correction & Natural Phrasing cards.',
    placeholder: 'Write any Chinese sentence to get strict grammar feedback...',
    icon: CheckCheck,
    starter: {
      hanzi: '请给我发一句你想检查的中文，我会帮你改正并解释地道说法！',
      pinyin: 'Qǐng gěi wǒ fā yí jù nǐ xiǎng jiǎnchá de Zhōngwén, wǒ huì bāng nǐ gǎizhèng bìng jiěshì dìdao shuōfǎ!',
      english: 'Send me any Mandarin sentence you want checked—I will correct it and show native phrasing!',
    },
  },
  {
    id: 'exam',
    label: 'HSK Exam',
    shortDesc: 'Interactive HSK 1–9 drills with graded explanations.',
    placeholder: 'Type "Start drill" or ask for reading / grammar / translation...',
    icon: GraduationCap,
    starter: {
      hanzi: '准备好模拟测试了吗？发送“开始”或者你的目标题型，我马上出题！',
      pinyin: 'Zhǔnbèi hǎo mónǐ cèshì le ma? Fāsòng “kāishǐ” huòzhě nǐ de mùbiāo tíxíng, wǒ mǎshàng chūtí!',
      english: 'Ready for an HSK practice test? Send "Start" or your preferred question style to begin!',
    },
  },
  {
    id: 'story',
    label: 'Story Gen',
    shortDesc: 'Generate a custom mini-story, vocabulary list & comprehension quiz on any topic.',
    placeholder: 'Enter any topic (e.g. "bargaining at a night market")...',
    icon: BookOpen,
    starter: {
      hanzi: '告诉我你想读什么主题的小故事！比如“在成都吃火锅”或“第一次坐高铁”。',
      pinyin: 'Gàosu wǒ nǐ xiǎng dú shénme zhǔtí de xiǎo gùshi! Bǐrú “zài Chéngdū chī huǒguō” huò “dì-yī cì zuò gāotiě”.',
      english: 'Tell me any story topic you want to read—like eating hotpot in Chengdu or riding high-speed rail!',
    },
  },
];

const QUICK_PROMPTS: Record<AITutorMode, string[]> = {
  chat: ['我们聊聊周末计划吧', '给我出两个简单的问题', '用我最近的生词跟我聊天'],
  grammar: ['我昨天去了图书馆看书了。', '他在宿舍学习汉语很努力。', '这个菜比那个更很好吃。'],
  exam: ['给我出一道阅读理解题', '出一道选词填空题', '考考我翻译句子'],
  story: ['在夜市买小吃砍价', '第一次在中国坐高铁', '周末和朋友去爬山'],
};

interface InteractiveWordToken {
  hanzi: string;
  pinyin?: string;
  english?: string;
  tappable: boolean;
}

function tokenizeChineseForTap(
  text: string,
  vocabItems: AITutorVocabItem[] | undefined,
  dictByHanzi: Map<string, DictionaryEntry>
): InteractiveWordToken[] {
  const aiLookup = new Map<string, AITutorVocabItem>();
  if (vocabItems) {
    for (const v of vocabItems) {
      if (v.hanzi?.trim()) aiLookup.set(v.hanzi.trim(), v);
    }
  }

  const chars = Array.from(text);
  const tokens: InteractiveWordToken[] = [];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (!/\p{Script=Han}/u.test(ch)) {
      tokens.push({ hanzi: ch, tappable: false });
      i += 1;
      continue;
    }

    let matched: InteractiveWordToken | null = null;
    for (let len = Math.min(4, chars.length - i); len >= 1; len--) {
      const slice = chars.slice(i, i + len).join('');
      const fromAi = aiLookup.get(slice);
      if (fromAi) {
        matched = {
          hanzi: slice,
          pinyin: fromAi.pinyin,
          english: fromAi.english,
          tappable: true,
        };
        i += len;
        break;
      }
      const fromDict = dictByHanzi.get(slice);
      if (fromDict) {
        matched = {
          hanzi: slice,
          pinyin: fromDict.pinyin,
          english: fromDict.english,
          tappable: true,
        };
        i += len;
        break;
      }
    }

    if (matched) {
      tokens.push(matched);
    } else {
      tokens.push({ hanzi: ch, tappable: true });
      i += 1;
    }
  }

  return tokens;
}

function makeStarterMessage(
  sessionId: string,
  mode: AITutorMode,
  scenario: RoleplayScenario
): AITutorMessage {
  const modeMeta = MODE_CONFIG.find((m) => m.id === mode) ?? MODE_CONFIG[0];
  const src = mode === 'chat' ? {
    hanzi: scenario.starterHanzi,
    pinyin: scenario.starterPinyin,
    english: scenario.starterEnglish,
  } : modeMeta.starter;

  return {
    id: `starter-${sessionId}`,
    role: 'assistant',
    sessionId,
    scenarioId: scenario.id,
    mode,
    rawText: src.hanzi,
    hanzi: src.hanzi,
    pinyin: src.pinyin,
    english: src.english,
    createdAt: Date.now(),
  };
}

export const AITutorTab: React.FC = () => {
  const {
    aiConfig,
    settings,
    isOnline,
    setActiveTab,
    tutorPrefill,
    clearTutorPrefill,
    refreshData,
    addXP,
    showToast,
    targetLang,
    nativeLang,
  } = useApp();

  const [localShowPinyin, setLocalShowPinyin] = useState(
    settings.pinyinMode === 'both'
  );
  const configured = isAIConfigured(aiConfig);

  const [mode, setMode] = useState<AITutorMode>('chat');
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [hskLevel, setHskLevel] = useState(1);

  const [sessions, setSessions] = useState<AITutorSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<AITutorMessage[]>([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  const [contextNote, setContextNote] = useState<string | null>(null);
  const [focusSrsWords, setFocusSrsWords] = useState<
    { hanzi: string; pinyin: string; english: string }[]
  >([]);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [streamingPreview, setStreamingPreview] = useState<{
    hanzi?: string;
    pinyin?: string;
    english?: string;
  } | null>(null);
  const [listening, setListening] = useState(false);

  // Interactive tap-a-word & quiz state inside chat
  const [inspectedWord, setInspectedWord] = useState<InteractiveWordToken | null>(null);
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  // Quick grammar lookup card
  const [explainInput, setExplainInput] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [explainOutput, setExplainOutput] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const dictByHanzi = useMemo(() => {
    const map = new Map<string, DictionaryEntry>();
    for (const entry of getOfflineDictionaryEntries()) {
      map.set(entry.hanzi.trim(), entry);
    }
    return map;
  }, []);

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const activeModeMeta =
    MODE_CONFIG.find((m) => m.id === mode) ?? MODE_CONFIG[0];

  const loadContextWordsAndSaved = useCallback(async () => {
    const cards = await db.srsCards.orderBy('dueAt').toArray();
    setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
    const prioritized = [...cards]
      .sort((a, b) => {
        if (b.lapses !== a.lapses) return b.lapses - a.lapses;
        return a.dueAt - b.dueAt;
      })
      .slice(0, 5)
      .map((c) => ({ hanzi: c.hanzi, pinyin: c.pinyin, english: c.english }));
    setFocusSrsWords(prioritized);
  }, []);

  const refreshSessionList = useCallback(async () => {
    const list = await listAISessions();
    setSessions(list);
    return list;
  }, []);

  const startFreshSession = useCallback(
    async (
      targetMode: AITutorMode,
      targetScenarioId: string,
      targetHsk: number,
      customTitle?: string
    ) => {
      const id = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const scenario = SCENARIOS.find((s) => s.id === targetScenarioId) ?? SCENARIOS[0];
      const modeLabel = MODE_CONFIG.find((m) => m.id === targetMode)?.label ?? 'Chat';
      const title =
        customTitle ??
        (targetMode === 'chat'
          ? `${scenario.icon} ${scenario.title} (HSK ${targetHsk})`
          : `${modeLabel} · HSK ${targetHsk}`);

      const now = Date.now();
      const newSession: AITutorSession = {
        id,
        title,
        mode: targetMode,
        scenarioId: scenario.id,
        hskLevel: targetHsk,
        createdAt: now,
        updatedAt: now,
      };
      const starter = makeStarterMessage(id, targetMode, scenario);

      await createAISession(newSession);
      await db.aiMessages.put(starter);

      setMode(targetMode);
      setScenarioId(scenario.id);
      setHskLevel(targetHsk);
      setActiveSessionId(id);
      setMessages([starter]);
      setInspectedWord(null);
      setShowHistoryDrawer(false);
      await refreshSessionList();
      return id;
    },
    [refreshSessionList]
  );

  const openExistingSession = useCallback(async (sess: AITutorSession) => {
    const msgs = await getAISessionMessages(sess.id);
    setMode(sess.mode);
    setScenarioId(sess.scenarioId);
    setHskLevel(sess.hskLevel);
    setActiveSessionId(sess.id);
    if (msgs.length > 0) {
      setMessages(msgs);
    } else {
      const scenario = SCENARIOS.find((s) => s.id === sess.scenarioId) ?? SCENARIOS[0];
      setMessages([makeStarterMessage(sess.id, sess.mode, scenario)]);
    }
    setInspectedWord(null);
    setShowHistoryDrawer(false);
  }, []);

  // Initial load of sessions & SRS context words
  useEffect(() => {
    void loadContextWordsAndSaved();
    void (async () => {
      const existing = await refreshSessionList();
      if (existing.length > 0 && !activeSessionId) {
        await openExistingSession(existing[0]);
      } else if (existing.length === 0 && !activeSessionId) {
        await startFreshSession('chat', SCENARIOS[0].id, 1);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle cross-feature prefill (e.g., "Continue with AI Tutor" from Scenarios)
  useEffect(() => {
    if (!tutorPrefill) return;
    const nextScenarioId =
      tutorPrefill.scenarioId &&
      SCENARIOS.some((s) => s.id === tutorPrefill.scenarioId)
        ? tutorPrefill.scenarioId
        : SCENARIOS[0].id;
    const note = tutorPrefill.starterNote ?? null;
    const prompt = tutorPrefill.initialPrompt ?? '';
    clearTutorPrefill();

    setContextNote(note);
    void startFreshSession('chat', nextScenarioId, hskLevel, note ?? undefined).then(() => {
      if (prompt) setInput(prompt);
    });
  }, [tutorPrefill, clearTutorPrefill, startFreshSession, hskLevel]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, streamingPreview?.hanzi]);

  const handleSend = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const text = (overrideText ?? input).trim();
    if (!text || sending || !configured) return;

    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = await startFreshSession(mode, scenarioId, hskLevel);
    }

    const userMsg: AITutorMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      sessionId,
      scenarioId,
      mode,
      rawText: text,
      createdAt: Date.now(),
    };

    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    if (!overrideText) setInput('');
    setSending(true);
    setStreamingPreview({ hanzi: '' });
    await db.aiMessages.put(userMsg);

    // Rename session meaningfully after the first user turn
    const userTurnCount = nextMsgs.filter((m) => m.role === 'user').length;
    const nextTitle =
      userTurnCount === 1
        ? `${activeModeMeta.label}: ${text.slice(0, 26)}${text.length > 26 ? '…' : ''}`
        : undefined;
    await touchAISession(sessionId, nextTitle);

    try {
      const reply = await sendAdvancedTutorTurn({
        config: aiConfig,
        mode,
        scenarioPrompt: activeScenario.systemGoal,
        history: nextMsgs,
        userMessage: text,
        hskLevel,
        focusSrsWords,
        onStreamUpdate: (preview) => setStreamingPreview(preview),
      });

      const aiMsg: AITutorMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        sessionId,
        scenarioId,
        mode,
        rawText: reply.hanzi || reply.correction?.correctedHanzi || '',
        hanzi: reply.hanzi,
        pinyin: reply.pinyin,
        english: reply.english,
        grammarTip: reply.grammarTip,
        correction: reply.correction,
        vocabItems: reply.vocabItems,
        quizQuestion: reply.quizQuestion,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      await db.aiMessages.put(aiMsg);
      await touchAISession(sessionId);
      await refreshSessionList();
      addXP(4);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'AI request failed.');
    } finally {
      setSending(false);
      setStreamingPreview(null);
    }
  };

  const handleDeleteSession = async (id: string) => {
    await deleteAISession(id);
    const remaining = await refreshSessionList();
    if (id === activeSessionId) {
      if (remaining.length > 0) {
        await openExistingSession(remaining[0]);
      } else {
        await startFreshSession(mode, scenarioId, hskLevel);
      }
    }
    showToast('Conversation deleted.');
  };

  const handleSaveWordToSRS = async (item: {
    hanzi: string;
    pinyin?: string;
    english?: string;
  }) => {
    const clean = item.hanzi.trim();
    if (!clean) return;
    const dictHit = dictByHanzi.get(clean);
    const res = await addWordToSRS({
      hanzi: clean,
      pinyin: item.pinyin || dictHit?.pinyin || '',
      english: item.english || dictHit?.english || 'Saved from AI Tutor',
      source: 'custom',
      hskLevel,
      exampleHanzi: dictHit?.examples[0]?.hanzi,
      examplePinyin: dictHit?.examples[0]?.pinyin,
      exampleEnglish: dictHit?.examples[0]?.english,
    });
    setSavedHanzi((prev) => new Set(prev).add(clean));
    await refreshData();
    await loadContextWordsAndSaved();
    showToast(
      res === 'added'
        ? `Added "${clean}" to SRS Review Deck!`
        : `"${clean}" updated in Review Deck.`
    );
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

  if (targetLang !== 'zh') {
    return (
      <MultiLangAITutorView
        targetLang={targetLang}
        nativeLang={nativeLang}
        onAddXP={addXP}
        aiConfig={aiConfig}
        onOpenSettings={() => setActiveTab('profile')}
      />
    );
  }

  if (!configured) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <Bot className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Optional Advanced AI Mandarin Coach
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            jellyling works 100% offline without AI. Connect a free OpenAI-compatible provider (like OpenRouter <code className="font-mono">:free</code> models or Groq) in Settings to unlock streaming roleplay, Strict Grammar Coaching, HSK Exam Drills, and Custom Story Generation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
        >
          <Settings className="h-4 w-4" />
          <span>Configure Free AI Provider in Settings</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Control Header */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                AI Mandarin Coach
              </h1>
              <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                SSE Streaming
              </span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <WifiOff className="h-3 w-3" /> Offline
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[240px] sm:max-w-md">
              Model: {aiConfig.selectedModel}
            </p>
            {contextNote && (
              <p className="mt-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {contextNote}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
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
              onClick={() => setLocalShowPinyin((v) => !v)}
              title="Toggle Pinyin in AI Chat"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              {localShowPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Pinyin</span>
            </button>

            <button
              type="button"
              onClick={() => void startFreshSession(mode, scenarioId, hskLevel)}
              title="Start New Chat"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>New</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHistoryDrawer((v) => !v)}
              title="Saved Chat Sessions"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                showHistoryDrawer
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>({sessions.length})</span>
            </button>
          </div>
        </div>

        {/* 4 Specialized Persona Modes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {MODE_CONFIG.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (m.id !== mode) {
                    void startFreshSession(m.id, scenarioId, hskLevel);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {activeModeMeta.shortDesc}
        </p>

        {/* Scenario Pills (Conversation Mode) */}
        {mode === 'chat' && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  if (sc.id !== scenarioId) {
                    void startFreshSession('chat', sc.id, hskLevel);
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold transition ${
                  sc.id === scenarioId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>{sc.icon}</span>
                <span>{sc.title}</span>
              </button>
            ))}
          </div>
        )}

        {/* Context-Aware Weak/Due SRS Injection Indicator */}
        {focusSrsWords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/40 px-3 py-1.5 text-[11px] text-sky-800 dark:text-sky-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="font-bold">Context SRS words:</span>
            {focusSrsWords.map((w) => (
              <span
                key={w.hanzi}
                className="rounded-md bg-white/80 dark:bg-slate-900/60 px-1.5 py-0.5 font-hanzi font-bold"
              >
                {w.hanzi}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Persistent Session History Drawer */}
      {showHistoryDrawer && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-white dark:bg-slate-900 p-4 shadow-md space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Saved Conversations ({sessions.length})
            </span>
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-400">No saved chats yet.</p>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-1.5">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                    s.id === activeSessionId
                      ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void openExistingSession(s)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {s.title}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {s.mode.toUpperCase()} · HSK {s.hskLevel} ·{' '}
                      {new Date(s.updatedAt).toLocaleDateString()}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSession(s.id)}
                    aria-label="Delete session"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Word Inspector Bar (when user taps any Chinese word in an AI reply) */}
      {inspectedWord && (
        <div className="sticky top-16 z-20 rounded-2xl border-2 border-emerald-400 dark:border-emerald-600 bg-white dark:bg-slate-900 p-3.5 shadow-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {inspectedWord.hanzi}
                </span>
                {inspectedWord.pinyin && (
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {inspectedWord.pinyin}
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                {inspectedWord.english || 'Tap Save to SRS or Write to practice this word.'}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <AudioButtons text={inspectedWord.hanzi} compact />
              <button
                type="button"
                onClick={() => setInspectedWord(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {extractUniqueHanzi(inspectedWord.hanzi).length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setWriteTarget({
                    hanzi: inspectedWord.hanzi,
                    pinyin: inspectedWord.pinyin,
                    english: inspectedWord.english,
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <PenTool className="h-3.5 w-3.5 text-emerald-600" />
                <span>Write</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSaveWordToSRS(inspectedWord)}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-bold transition ${
                savedHanzi.has(inspectedWord.hanzi.trim())
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {savedHanzi.has(inspectedWord.hanzi.trim()) ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>In SRS Deck</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Save to SRS</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Chat Thread */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="max-h-[460px] overflow-y-auto space-y-3 pr-1">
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

            const mainHanzi = msg.hanzi || msg.rawText;
            const tokens = tokenizeChineseForTap(mainHanzi, msg.vocabItems, dictByHanzi);
            const pickedQuizIdx = quizSelections[msg.id];

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-2.5 shadow-xs">
                  {/* Strict Grammar Coach Correction Card */}
                  {msg.correction && (
                    <div
                      className={`rounded-xl border p-3 space-y-1.5 ${
                        msg.correction.isCorrect
                          ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider ${
                            msg.correction.isCorrect
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {msg.correction.isCorrect
                            ? 'Accurate & Natural!'
                            : 'Correction & More Natural Phrasing'}
                        </span>
                        <AudioButtons text={msg.correction.correctedHanzi} compact />
                      </div>
                      <div className="text-base font-extrabold font-hanzi text-slate-900 dark:text-white">
                        {msg.correction.correctedHanzi}
                      </div>
                      {localShowPinyin && msg.correction.correctedPinyin && (
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          {msg.correction.correctedPinyin}
                        </div>
                      )}
                      {msg.correction.explanation && (
                        <p className="text-xs text-slate-700 dark:text-slate-200">
                          {msg.correction.explanation}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Interactive Tappable Hanzi Text */}
                  {mainHanzi && (
                    <div className="flex flex-wrap items-baseline leading-relaxed">
                      {tokens.map((tok, tIdx) =>
                        tok.tappable ? (
                          <button
                            key={tIdx}
                            type="button"
                            onClick={() => setInspectedWord(tok)}
                            title={
                              tok.english
                                ? `${tok.pinyin ?? ''} — ${tok.english} (Tap to inspect or save)`
                                : 'Tap to pronounce or save'
                            }
                            className={`rounded px-0.5 text-lg font-bold font-hanzi transition ${
                              inspectedWord?.hanzi === tok.hanzi
                                ? 'bg-emerald-200 dark:bg-emerald-800 text-emerald-950 dark:text-white'
                                : 'text-slate-900 dark:text-white hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 underline decoration-dotted decoration-emerald-400/60 underline-offset-4'
                            }`}
                          >
                            {tok.hanzi}
                          </button>
                        ) : (
                          <span
                            key={tIdx}
                            className="text-base font-bold font-hanzi text-slate-700 dark:text-slate-300"
                          >
                            {tok.hanzi}
                          </span>
                        )
                      )}
                    </div>
                  )}

                  {localShowPinyin && msg.pinyin && (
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
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                      💡 {msg.grammarTip}
                    </div>
                  )}

                  {/* Extracted Vocabulary Save Chips */}
                  {msg.vocabItems && msg.vocabItems.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.vocabItems.map((v, vIdx) => {
                        const isSaved = savedHanzi.has(v.hanzi.trim());
                        return (
                          <button
                            key={vIdx}
                            type="button"
                            onClick={() => void handleSaveWordToSRS(v)}
                            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                              isSaved
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                            }`}
                          >
                            <span className="font-hanzi text-xs">{v.hanzi}</span>
                            {localShowPinyin && v.pinyin && (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {v.pinyin}
                              </span>
                            )}
                            <span className="opacity-70">· {v.english}</span>
                            {isSaved ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Plus className="h-3 w-3 text-emerald-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive HSK Exam / Story Comprehension Quiz */}
                  {msg.quizQuestion && (
                    <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/50 bg-white dark:bg-slate-900 p-3 space-y-2">
                      <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                        Quiz: {msg.quizQuestion.prompt}
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {msg.quizQuestion.options.map((opt, oIdx) => {
                          const isPicked = pickedQuizIdx === oIdx;
                          const isRight = oIdx === msg.quizQuestion!.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setQuizSelections((prev) => ({ ...prev, [msg.id]: oIdx }));
                                if (pickedQuizIdx === undefined && isRight) {
                                  addXP(5);
                                  showToast('Correct answer! +5 XP');
                                }
                              }}
                              className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                                pickedQuizIdx !== undefined
                                  ? isRight
                                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                                    : isPicked
                                      ? 'border-rose-500 bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                                      : 'border-slate-200 dark:border-slate-800 opacity-60'
                                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {pickedQuizIdx !== undefined && msg.quizQuestion.explanation && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          {msg.quizQuestion.explanation}
                        </p>
                      )}
                    </div>
                  )}

                  {mainHanzi && <AudioButtons text={mainHanzi} compact />}
                </div>
              </div>
            );
          })}

          {/* Real-time SSE Streaming Preview Bubble */}
          {sending && (
            <div className="flex justify-start">
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Streaming response...</span>
                </div>
                {streamingPreview?.hanzi && (
                  <div className="text-lg font-bold font-hanzi text-slate-900 dark:text-white">
                    {streamingPreview.hanzi}
                  </div>
                )}
                {localShowPinyin && streamingPreview?.pinyin && (
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {streamingPreview.pinyin}
                  </div>
                )}
                {streamingPreview?.english && (
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {streamingPreview.english}
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Quick Mode Starter Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {QUICK_PROMPTS[mode].map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending}
              onClick={() => void handleSend(undefined, q)}
              className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-emerald-400 disabled:opacity-40 transition"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Input */}
        <form
          onSubmit={(e) => void handleSend(e)}
          className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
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
            placeholder={activeModeMeta.placeholder}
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

      <HanziWriteModal target={writeTarget} onClose={() => setWriteTarget(null)} />
    </div>
  );
};
