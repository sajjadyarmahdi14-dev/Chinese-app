import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Keyboard,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  PenTool,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ChatReplyOption, ChatScenario, FriendPersona } from '../../data/chatScenarios';
import { FRIEND_PERSONAS } from '../../data/chatScenarios';
import { addWordToSRS, db, saveFriendChatProgress } from '../../db/storage';
import {
  isAIConfigured,
  sendFriendChatTurnAI,
  type FriendAISuggestedReply,
} from '../../services/aiService';
import {
  buildHanziLookupMap,
  getOfflineDictionaryEntries,
  loadFullDictionaryEntries,
  lookupOrSynthesizeWord,
  tokenizeMandarinSentence,
} from '../../services/dictionaryService';
import {
  playCorrectSound,
  playLessonCompleteSound,
  playMistakeSound,
  playTapSound,
} from '../../services/soundService';
import {
  isSpeechRecognitionSupported,
  matchMandarinReply,
  startMandarinSpeechCheck,
  type SpeechSessionHandle,
} from '../../services/speechService';
import { speakChinese, stopSpeaking } from '../../services/ttsService';
import type { DictionaryEntry } from '../../types/app';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { Mascot } from '../common/Mascot';

// ============================================================================
// ILLUSTRATED CHINESE FRIEND AVATAR
// ============================================================================
export const FriendAvatar: React.FC<{
  friend: FriendPersona;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isOnline?: boolean;
  isSpeaking?: boolean;
}> = ({ friend, size = 'md', isOnline = true, isSpeaking = false }) => {
  const sizeClass =
    size === 'xs'
      ? 'h-8 w-8'
      : size === 'sm'
        ? 'h-10 w-10'
        : size === 'lg'
          ? 'h-16 w-16'
          : 'h-12 w-12';

  const dotSize =
    size === 'xs'
      ? 'h-2 w-2'
      : size === 'sm'
        ? 'h-2.5 w-2.5'
        : 'h-3 w-3';

  return (
    <div className={`relative shrink-0 ${sizeClass}`}>
      <div
        className={`h-full w-full overflow-hidden rounded-2xl bg-gradient-to-br ${friend.avatarBg} p-0.5 shadow-sm transition ${
          isSpeaking ? 'ring-2 ring-emerald-400 ring-offset-2 dark:ring-offset-slate-900 scale-105' : ''
        }`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full rounded-[14px]">
          {/* Soft backdrop highlight */}
          <circle cx="32" cy="32" r="30" fill="rgba(255,255,255,0.16)" />

          {/* Back hair for long/bob hairstyles */}
          {friend.id === 'wang-fei' && (
            <path
              d="M14 28 C14 14 50 14 50 28 L52 46 C46 50 18 50 12 46 Z"
              fill={friend.hairColor}
            />
          )}
          {friend.id === 'su-yan' && (
            <path
              d="M15 27 C15 13 49 13 49 27 L49 48 C43 51 21 51 15 48 Z"
              fill={friend.hairColor}
            />
          )}
          {friend.id === 'lin-mei' && (
            <>
              <circle cx="15" cy="18" r="7" fill={friend.hairColor} />
              <circle cx="49" cy="18" r="7" fill={friend.hairColor} />
              <circle cx="15" cy="18" r="2.2" fill="#fb7185" />
              <circle cx="49" cy="18" r="2.2" fill="#fb7185" />
            </>
          )}

          {/* Shoulders / outfit */}
          <path
            d="M12 64 C13 49 21 44 32 44 C43 44 51 49 52 64 Z"
            fill={friend.shirtColor}
          />
          {/* Collar */}
          <path d="M26 44 L32 51 L38 44 Z" fill="rgba(255,255,255,0.85)" />

          {/* Neck */}
          <rect x="27" y="38" width="10" height="8" rx="4" fill={friend.skinColor} />

          {/* Ears */}
          <circle cx="17" cy="31" r="3.6" fill={friend.skinColor} />
          <circle cx="47" cy="31" r="3.6" fill={friend.skinColor} />

          {/* Head */}
          <ellipse cx="32" cy="29" rx="14.5" ry="15.5" fill={friend.skinColor} />

          {/* Hair bangs / top */}
          {friend.id === 'chen-bo' ? (
            <path
              d="M17 27 C17 14 47 13 47 26 C44 20 38 19 32 21 C26 19 20 21 17 27 Z"
              fill={friend.hairColor}
            />
          ) : (
            <path
              d="M17 28 C17 14 47 14 47 28 C41 21 35 20 32 22 C28 19 22 21 17 28 Z"
              fill={friend.hairColor}
            />
          )}

          {/* Rosy cheeks */}
          <ellipse cx="23" cy="33" rx="2.6" ry="1.5" fill="#fda4af" opacity="0.7" />
          <ellipse cx="41" cy="33" rx="2.6" ry="1.5" fill="#fda4af" opacity="0.7" />

          {/* Eyes */}
          <circle cx="26" cy="29.5" r="2.1" fill="#1e293b" />
          <circle cx="38" cy="29.5" r="2.1" fill="#1e293b" />
          <circle cx="26.7" cy="28.8" r="0.7" fill="#ffffff" />
          <circle cx="38.7" cy="28.8" r="0.7" fill="#ffffff" />

          {/* Glasses for Su Yan */}
          {friend.accessory === 'glasses' && (
            <g stroke="#1e293b" strokeWidth="1.5" fill="none">
              <rect x="21" y="25.5" width="9.5" height="7.5" rx="2.5" />
              <rect x="33.5" y="25.5" width="9.5" height="7.5" rx="2.5" />
              <line x1="30.5" y1="29" x2="33.5" y2="29" />
            </g>
          )}

          {/* Friendly warm smile */}
          <path
            d="M27.5 35.5 Q32 39.5 36.5 35.5"
            fill="none"
            stroke="#9f1239"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {isOnline && (
        <span
          title={friend.onlineStatus}
          className={`absolute -bottom-0.5 -right-0.5 ${dotSize} rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900`}
        />
      )}
    </div>
  );
};

// ============================================================================
// CHAT MESSAGE DATA MODEL
// ============================================================================
interface ChatBubbleMessage {
  id: string;
  sender: 'friend' | 'user';
  hanzi: string;
  pinyin: string;
  english: string;
  emotionBadge?: string;
  cultureTip?: string;
  spokenByMic?: boolean;
  xpBonus?: number;
  reactionNote?: string;
  isStreaming?: boolean;
}

interface FriendChatSessionProps {
  scenario: ChatScenario;
  onBack: () => void;
  onProgressUpdated?: () => void;
}

export const FriendChatSession: React.FC<FriendChatSessionProps> = ({
  scenario,
  onBack,
  onProgressUpdated,
}) => {
  const { aiConfig, settings, isOnline, addXP, refreshData, setActiveTab, showToast } =
    useApp();

  const friend = FRIEND_PERSONAS[scenario.friendId];
  const aiReady = isAIConfigured(aiConfig);
  const micSupported = isSpeechRecognitionSupported();

  // Offline dictionary hydration for interactive clickable Chinese words
  const [dictEntries, setDictEntries] = useState<DictionaryEntry[]>(() =>
    getOfflineDictionaryEntries()
  );
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    loadFullDictionaryEntries()
      .then(({ entries }) => {
        if (!cancelled) setDictEntries(entries);
      })
      .catch(() => {});
    void db.srsCards.toArray().then((cards) => {
      if (!cancelled) setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
    });
    return () => {
      cancelled = true;
      micHandleRef.current?.stop();
    };
  }, []);

  const lookupMap = useMemo(() => buildHanziLookupMap(dictEntries), [dictEntries]);

  // Global display & voice preferences inside messenger
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [globalShowPinyin, setGlobalShowPinyin] = useState(
    settings.pinyinMode === 'both'
  );
  const [globalShowEnglish, setGlobalShowEnglish] = useState(true);
  const [pinyinOverrides, setPinyinOverrides] = useState<Record<string, boolean>>({});
  const [englishOverrides, setEnglishOverrides] = useState<Record<string, boolean>>({});

  // Conversation progression state
  const [currentNodeId, setCurrentNodeId] = useState(scenario.startNodeId);
  const [messages, setMessages] = useState<ChatBubbleMessage[]>(() => {
    const startNode = scenario.nodes[scenario.startNodeId];
    return [
      {
        id: `msg-start-${Date.now()}`,
        sender: 'friend',
        hanzi: startNode.hanzi,
        pinyin: startNode.pinyin,
        english: startNode.english,
        emotionBadge: startNode.emotionBadge,
        cultureTip: startNode.cultureTip,
      },
    ];
  });

  const [earnedXp, setEarnedXp] = useState(0);
  const [spokenTurns, setSpokenTurns] = useState(0);
  const [completionRecorded, setCompletionRecorded] = useState(false);

  // Voice & typing states
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [speakingSpeed, setSpeakingSpeed] = useState<'normal' | 'slow'>('normal');
  const [friendTyping, setFriendTyping] = useState(false);

  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micBanner, setMicBanner] = useState<{
    kind: 'success' | 'retry' | 'error';
    transcript?: string;
    message: string;
  } | null>(null);
  const micHandleRef = useRef<SpeechSessionHandle | null>(null);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [typedInput, setTypedInput] = useState('');

  // Optional Free-Chat AI mode inside friend's thread
  const [isFreeChatAI, setIsFreeChatAI] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<FriendAISuggestedReply[]>([]);

  // Word Peek Dictionary Popover & Hanzi Writer Modal
  const [peekEntry, setPeekEntry] = useState<DictionaryEntry | null>(null);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  const scrollBottomRef = useRef<HTMLDivElement | null>(null);
  const lastAutoPlayedIdRef = useRef<string | null>(null);

  const currentNode = scenario.nodes[currentNodeId];
  const isScenarioComplete = Boolean(currentNode?.isEnd) && !isFreeChatAI;

  // Scroll to bottom smoothly when messages / composer drawers change
  useEffect(() => {
    scrollBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, friendTyping, isScenarioComplete, showSuggestions, aiLoading]);

  // Play TTS voice message with animated wave indicator
  const playMessageAudio = useCallback(
    (msgId: string, text: string, speedOverride?: 'normal' | 'slow') => {
      if (!text.trim()) return;
      if (speakingMessageId === msgId && !speedOverride) {
        stopSpeaking();
        setSpeakingMessageId(null);
        return;
      }
      const chosenSpeed = speedOverride ?? settings.ttsSpeed;
      setSpeakingSpeed(chosenSpeed);
      speakChinese(text, {
        speed: chosenSpeed,
        voiceURI: settings.ttsVoiceURI,
        onStart: () => setSpeakingMessageId(msgId),
        onEnd: () => setSpeakingMessageId(null),
        onError: () => setSpeakingMessageId(null),
      });
    },
    [speakingMessageId, settings.ttsSpeed, settings.ttsVoiceURI]
  );

  // Auto-play newly arrived friend voice messages
  useEffect(() => {
    if (!autoPlayAudio) return;
    const last = messages[messages.length - 1];
    if (
      last &&
      last.sender === 'friend' &&
      !last.isStreaming &&
      last.id !== lastAutoPlayedIdRef.current
    ) {
      lastAutoPlayedIdRef.current = last.id;
      const timer = window.setTimeout(() => {
        playMessageAudio(last.id, last.hanzi);
      }, 140);
      return () => window.clearTimeout(timer);
    }
  }, [messages, autoPlayAudio, playMessageAudio]);

  // Clean up audio & mic on unmount
  useEffect(() => {
    return () => {
      micHandleRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  // Persist scenario completion + stars once end node is reached
  useEffect(() => {
    if (!currentNode?.isEnd || isFreeChatAI || completionRecorded) return;
    setCompletionRecorded(true);

    const stars = spokenTurns >= 2 ? 3 : spokenTurns >= 1 ? 2 : 1;
    const totalXp = scenario.baseXp + earnedXp + spokenTurns * 3;
    saveFriendChatProgress(
      scenario.id,
      stars,
      totalXp,
      spokenTurns,
      currentNode.hanzi
    );
    addXP(scenario.baseXp + spokenTurns * 3);
    playLessonCompleteSound();
    onProgressUpdated?.();
  }, [
    currentNode,
    isFreeChatAI,
    completionRecorded,
    spokenTurns,
    scenario.id,
    scenario.baseXp,
    earnedXp,
    addXP,
    onProgressUpdated,
  ]);

  const handleSaveWordToSRS = async (entry: DictionaryEntry) => {
    const firstEx = entry.examples[0];
    const res = await addWordToSRS({
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      english: entry.english,
      source: 'story',
      hskLevel: entry.hskLevel ?? scenario.hskLevel,
      exampleHanzi: firstEx?.hanzi,
      examplePinyin: firstEx?.pinyin,
      exampleEnglish: firstEx?.english,
      usageNote: entry.usageNote,
    });
    setSavedHanzi((prev) => new Set(prev).add(entry.hanzi.trim()));
    playCorrectSound(1);
    await refreshData();
    showToast(
      res === 'added'
        ? `Saved "${entry.hanzi}" to SRS Review`
        : `"${entry.hanzi}" synced in SRS Review`
    );
  };

  // Handle scripted scenario branch choice (either spoken via mic or tapped/typed)
  const submitScriptedReply = (reply: ChatReplyOption, spokenByMic: boolean) => {
    if (friendTyping) return;

    const voiceBonus = spokenByMic ? 5 : 0;
    const turnXp = reply.xpBonus + voiceBonus;

    const userMsg: ChatBubbleMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      hanzi: reply.hanzi,
      pinyin: reply.pinyin,
      english: reply.english,
      spokenByMic,
      xpBonus: turnXp,
    };

    setMessages((prev) => [...prev, userMsg]);
    setEarnedXp((prev) => prev + turnXp);
    if (spokenByMic) setSpokenTurns((prev) => prev + 1);
    addXP(turnXp);

    setShowSuggestions(false);
    setTypedInput('');
    setMicBanner(null);

    const nextNode = scenario.nodes[reply.nextNodeId];
    if (!nextNode) return;

    setFriendTyping(true);
    window.setTimeout(() => {
      setFriendTyping(false);
      setCurrentNodeId(nextNode.id);
      const friendMsg: ChatBubbleMessage = {
        id: `friend-${Date.now()}-${nextNode.id}`,
        sender: 'friend',
        hanzi: nextNode.hanzi,
        pinyin: nextNode.pinyin,
        english: nextNode.english,
        emotionBadge: nextNode.emotionBadge,
        cultureTip: nextNode.cultureTip,
        reactionNote: reply.friendReactionNote,
      };
      setMessages((prev) => [...prev, friendMsg]);
    }, 450);
  };

  // Handle AI Free-Chat user message
  const submitAIFreeChatMessage = async (
    text: string,
    spokenByMic: boolean,
    suggestionMeta?: { pinyin?: string; english?: string }
  ) => {
    const clean = text.trim();
    if (!clean || aiLoading) return;

    if (!isOnline || !aiReady) {
      showToast('Connect online and configure an AI API key in Profile to use Free Chat AI.');
      return;
    }

    const voiceBonus = spokenByMic ? 5 : 0;
    const userXp = 6 + voiceBonus;
    const userMsg: ChatBubbleMessage = {
      id: `user-ai-${Date.now()}`,
      sender: 'user',
      hanzi: clean,
      pinyin: suggestionMeta?.pinyin ?? '',
      english: suggestionMeta?.english ?? '',
      spokenByMic,
      xpBonus: userXp,
    };

    const placeholderId = `friend-ai-${Date.now() + 1}`;
    const historyForAI = messages
      .filter((m) => !m.isStreaming)
      .map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.hanzi,
      }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: placeholderId,
        sender: 'friend',
        hanzi: '...',
        pinyin: '',
        english: '',
        isStreaming: true,
      },
    ]);

    setEarnedXp((prev) => prev + userXp);
    if (spokenByMic) setSpokenTurns((prev) => prev + 1);
    addXP(userXp);

    setShowSuggestions(false);
    setTypedInput('');
    setMicBanner(null);
    setAiLoading(true);

    try {
      const reply = await sendFriendChatTurnAI({
        config: aiConfig,
        friendName: friend.name,
        friendHanziName: friend.hanziName,
        personalityPrompt: friend.personalityPrompt,
        scenarioContext: `${scenario.title} (${scenario.hanziTitle})`,
        hskLevel: scenario.hskLevel,
        history: historyForAI,
        userMessage: clean,
        onStreamPreview: (preview) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === placeholderId
                ? {
                    ...m,
                    hanzi: preview.hanzi || m.hanzi,
                    pinyin: preview.pinyin ?? m.pinyin,
                    english: preview.english ?? m.english,
                  }
                : m
            )
          );
        },
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholderId
            ? {
                ...m,
                hanzi: reply.hanzi,
                pinyin: reply.pinyin,
                english: reply.english,
                emotionBadge: reply.emotionBadge,
                reactionNote: reply.tipForUser,
                isStreaming: false,
              }
            : m
        )
      );
      setAiSuggestions(reply.suggestedReplies);
      playCorrectSound(1);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== placeholderId));
      showToast(err instanceof Error ? err.message : 'AI reply failed.');
    } finally {
      setAiLoading(false);
    }
  };

  // Handle "TAP TO SPEAK" Microphone action
  const handleMicToggle = () => {
    if (isListeningMic) {
      micHandleRef.current?.stop();
      setIsListeningMic(false);
      return;
    }

    if (!micSupported) {
      setShowSuggestions(true);
      setShowKeyboard(true);
      showToast('Speech recognition is unavailable here—use 💡 suggestions or type below!');
      return;
    }

    stopSpeaking();
    setSpeakingMessageId(null);
    setMicBanner(null);
    setIsListeningMic(true);
    playTapSound();

    micHandleRef.current = startMandarinSpeechCheck({
      onResult: (transcript) => {
        setIsListeningMic(false);
        if (isFreeChatAI) {
          setMicBanner({
            kind: 'success',
            transcript,
            message: `Heard "${transcript}" (+5 Voice Bonus XP!)`,
          });
          void submitAIFreeChatMessage(transcript, true);
          return;
        }

        const replies = currentNode?.replies ?? [];
        const match = matchMandarinReply(transcript, replies);
        if (match) {
          playCorrectSound(2);
          setMicBanner({
            kind: 'success',
            transcript,
            message: `Matched "${transcript}" (+5 Voice Bonus XP!)`,
          });
          submitScriptedReply(match.option, true);
        } else {
          playMistakeSound();
          setShowSuggestions(true);
          setMicBanner({
            kind: 'retry',
            transcript,
            message: `Heard "${transcript}" — try saying one of the 💡 replies clearly, or tap Send on any hint.`,
          });
        }
      },
      onError: (message) => {
        setIsListeningMic(false);
        setMicBanner({ kind: 'error', message });
      },
      onEnd: () => {
        setIsListeningMic(false);
      },
    });
  };

  // Handle Keyboard submit (supports Hanzi or Pinyin)
  const handleKeyboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = typedInput.trim();
    if (!raw) return;

    if (isFreeChatAI) {
      void submitAIFreeChatMessage(raw, false);
      return;
    }

    const replies = currentNode?.replies ?? [];
    const match = matchMandarinReply(raw, replies);
    if (match) {
      submitScriptedReply(match.option, false);
    } else {
      playMistakeSound();
      setShowSuggestions(true);
      setMicBanner({
        kind: 'retry',
        transcript: raw,
        message: `Couldn't match "${raw}" yet—pick a 💡 reply or type matching Hanzi/Pinyin.`,
      });
    }
  };

  const handleToggleFreeChat = () => {
    if (!isFreeChatAI) {
      if (!isOnline) {
        showToast('Connect to the internet to switch to Free Chat AI.');
        return;
      }
      if (!aiReady) {
        setActiveTab('profile');
        showToast('Set up a free AI key in Profile to chat endlessly with ' + friend.hanziName + '!');
        return;
      }
      playCorrectSound(1);
      setIsFreeChatAI(true);
      setMicBanner(null);
      if (aiSuggestions.length === 0) {
        // Seed starter suggestions if switching mid/end chat
        setAiSuggestions([
          {
            id: 'seed-1',
            hanzi: '对了，你平时周末喜欢做什么？',
            pinyin: 'Duìle, nǐ píngshí zhōumò xǐhuan zuò shénme?',
            english: 'By the way, what do you usually like doing on weekends?',
            toneLabel: 'Continue Chat',
          },
          {
            id: 'seed-2',
            hanzi: '你可以再教我一个地道词吗？',
            pinyin: 'Nǐ kěyǐ zài jiāo wǒ yí gè dìdào cí ma?',
            english: 'Could you teach me another authentic local expression?',
            toneLabel: 'Learn Slang',
          },
        ]);
      }
      showToast(`Free Chat AI active with ${friend.hanziName}! Speak or type anything.`);
    } else {
      setIsFreeChatAI(false);
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    micHandleRef.current?.stop();
    setIsListeningMic(false);
    setIsFreeChatAI(false);
    setAiSuggestions([]);
    setCurrentNodeId(scenario.startNodeId);
    setEarnedXp(0);
    setSpokenTurns(0);
    setCompletionRecorded(false);
    setMicBanner(null);
    setShowSuggestions(false);
    const startNode = scenario.nodes[scenario.startNodeId];
    setMessages([
      {
        id: `msg-restart-${Date.now()}`,
        sender: 'friend',
        hanzi: startNode.hanzi,
        pinyin: startNode.pinyin,
        english: startNode.english,
        emotionBadge: startNode.emotionBadge,
        cultureTip: startNode.cultureTip,
      },
    ]);
  };

  const activeSuggestions: {
    id: string;
    hanzi: string;
    pinyin: string;
    english: string;
    toneLabel: string;
    rawOption?: ChatReplyOption;
  }[] = useMemo(() => {
    if (isFreeChatAI) {
      return aiSuggestions;
    }
    return (currentNode?.replies ?? []).map((r) => ({
      id: r.id,
      hanzi: r.hanzi,
      pinyin: r.pinyin,
      english: r.english,
      toneLabel: r.toneLabel,
      rawOption: r,
    }));
  }, [isFreeChatAI, aiSuggestions, currentNode]);

  const progressPct = isFreeChatAI
    ? 100
    : Math.min(
        100,
        Math.round(((currentNode?.turnNumber ?? 1) / scenario.totalTurns) * 100)
      );

  const earnedStars = spokenTurns >= 2 ? 3 : spokenTurns >= 1 ? 2 : 1;

  return (
    <div className="flex flex-col rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 shadow-sm overflow-hidden min-h-[76vh] max-h-[82vh]">
      {/* Authentic Messenger Top Header */}
      <div className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3.5 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                micHandleRef.current?.stop();
                onBack();
              }}
              aria-label="Back to Friends Inbox"
              className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <FriendAvatar
              friend={friend}
              size="sm"
              isSpeaking={speakingMessageId !== null}
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {friend.hanziName} · {friend.name}
                </span>
                <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                  {scenario.hskLabel}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {friendTyping
                  ? 'Recording voice message...'
                  : isFreeChatAI
                    ? 'Free Chat AI Mode • Stay in character'
                    : `${scenario.title} • Turn ${currentNode?.turnNumber ?? 1}/${scenario.totalTurns}`}
              </p>
            </div>
          </div>

          {/* Header Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlayAudio((v) => !v)}
              title={autoPlayAudio ? 'Auto-play voice ON' : 'Auto-play voice OFF'}
              className={`rounded-xl px-2 py-1.5 text-[11px] font-bold border transition ${
                autoPlayAudio
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {autoPlayAudio ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setGlobalShowPinyin((v) => !v)}
              title="Toggle Pinyin across chat"
              className={`rounded-xl px-2 py-1 text-xs font-extrabold border transition ${
                globalShowPinyin
                  ? 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
              }`}
            >
              拼
            </button>

            <button
              type="button"
              onClick={() => setGlobalShowEnglish((v) => !v)}
              title="Toggle English translation across chat"
              className={`rounded-xl px-2 py-1 text-xs font-extrabold border transition ${
                globalShowEnglish
                  ? 'border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
              }`}
            >
              译
            </button>

            <button
              type="button"
              onClick={handleToggleFreeChat}
              title="Switch to unlimited Free Chat AI"
              className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-extrabold border transition ${
                isFreeChatAI
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden sm:inline">AI Chat</span>
            </button>
          </div>
        </div>

        {/* Turn Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Scrollable Chat Conversation Thread */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
        {/* Session Intro Pill */}
        <div className="flex justify-center">
          <span className="rounded-full bg-slate-200/80 dark:bg-slate-800/80 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 text-center">
            {scenario.hanziTitle} • Tap any Chinese word in a bubble for instant Dictionary & SRS
          </span>
        </div>

        {messages.map((msg) => {
          const isFriend = msg.sender === 'friend';
          const isPlayingThis = speakingMessageId === msg.id;
          const showPinyin = pinyinOverrides[msg.id] ?? globalShowPinyin;
          const showEnglish = englishOverrides[msg.id] ?? globalShowEnglish;
          const segmentedTokens = tokenizeMandarinSentence(msg.hanzi, lookupMap);

          if (!isFriend) {
            return (
              <div key={msg.id} className="flex flex-col items-end space-y-1">
                <div className="max-w-[84%] rounded-3xl rounded-br-md bg-emerald-600 text-white px-4 py-3 shadow-sm space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-emerald-100">
                    <span>
                      {msg.spokenByMic ? '🎙️ Spoken Mandarin' : '💬 Reply Sent'}
                    </span>
                    {msg.xpBonus && (
                      <span className="rounded-full bg-white/20 px-1.5 py-0.5">
                        +{msg.xpBonus} XP
                      </span>
                    )}
                  </div>

                  <p className="text-base sm:text-[17px] font-bold font-hanzi leading-relaxed">
                    {msg.hanzi}
                  </p>

                  {showPinyin && msg.pinyin && (
                    <p className="text-xs font-medium text-emerald-100 leading-snug">
                      {msg.pinyin}
                    </p>
                  )}

                  {showEnglish && msg.english && (
                    <p className="text-xs text-emerald-50/90 border-t border-white/15 pt-1">
                      {msg.english}
                    </p>
                  )}
                </div>

                {/* Compact user bubble helper controls */}
                <div className="flex items-center gap-1 pr-1">
                  <button
                    type="button"
                    onClick={() => playMessageAudio(msg.id, msg.hanzi, 'normal')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/80 dark:bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{isPlayingThis ? 'Playing' : '1.0x'}</span>
                  </button>
                  {msg.pinyin && (
                    <button
                      type="button"
                      onClick={() =>
                        setPinyinOverrides((prev) => ({
                          ...prev,
                          [msg.id]: !(prev[msg.id] ?? globalShowPinyin),
                        }))
                      }
                      className={`rounded-lg px-1.5 py-0.5 text-[10px] font-bold border ${
                        showPinyin
                          ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                          : 'bg-white/80 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      拼
                    </button>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="space-y-1.5">
              {/* Friend coaching / reaction feedback from user's reply */}
              {msg.reactionNote && (
                <div className="ml-11 inline-flex items-center gap-1 rounded-full bg-emerald-100/90 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>{msg.reactionNote}</span>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <FriendAvatar
                  friend={friend}
                  size="xs"
                  isOnline={false}
                  isSpeaking={isPlayingThis}
                />

                <div className="max-w-[85%] space-y-1.5">
                  <div className="rounded-3xl rounded-tl-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 shadow-xs space-y-2">
                    {/* Voice Wave Bar + Replay Controls + Emotion Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playMessageAudio(msg.id, msg.hanzi, 'normal')}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                            isPlayingThis && speakingSpeed === 'normal'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          {isPlayingThis && speakingSpeed === 'normal' ? (
                            <Square className="h-3 w-3 fill-current" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                          {/* 5 Animated Voice Wave Bars */}
                          <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                            {[0, 1, 2, 3, 4].map((idx) => (
                              <span
                                key={idx}
                                className={`w-0.5 rounded-full bg-current ${
                                  isPlayingThis ? 'animate-voice-eq' : 'opacity-65'
                                }`}
                                style={{
                                  height: `${idx === 2 ? 12 : idx === 1 || idx === 3 ? 9 : 6}px`,
                                  animationDelay: `${idx * 0.11}s`,
                                }}
                              />
                            ))}
                          </span>
                          <span>1.0x</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => playMessageAudio(msg.id, msg.hanzi, 'slow')}
                          title="Replay slowly (0.65x)"
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold transition ${
                            isPlayingThis && speakingSpeed === 'slow'
                              ? 'bg-amber-500 text-white'
                              : 'bg-amber-50 dark:bg-slate-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                          }`}
                        >
                          <span aria-hidden="true">🐢</span>
                          <span>0.65x</span>
                        </button>
                      </div>

                      {msg.emotionBadge && (
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {msg.emotionBadge}
                        </span>
                      )}
                    </div>

                    {/* Interactive Tappable Hanzi Text */}
                    <div className="text-base sm:text-[17px] font-bold font-hanzi leading-relaxed text-slate-900 dark:text-white flex flex-wrap items-baseline">
                      {msg.isStreaming && msg.hanzi === '...' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>{friend.hanziName} is replying...</span>
                        </span>
                      ) : (
                        segmentedTokens.map((tok, tIdx) =>
                          tok.isChinese ? (
                            <button
                              key={`${msg.id}-tok-${tIdx}`}
                              type="button"
                              onClick={() => {
                                playTapSound();
                                const entry = lookupOrSynthesizeWord(tok.text, lookupMap);
                                setPeekEntry(entry);
                              }}
                              className={`rounded px-0.5 transition hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 hover:text-emerald-700 dark:hover:text-emerald-300 underline decoration-dotted decoration-slate-300 dark:decoration-slate-600 underline-offset-4 ${
                                peekEntry?.hanzi === tok.text
                                  ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                                  : ''
                              }`}
                            >
                              {tok.text}
                            </button>
                          ) : (
                            <span key={`${msg.id}-tok-${tIdx}`}>{tok.text}</span>
                          )
                        )
                      )}
                    </div>

                    {showPinyin && msg.pinyin && (
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 leading-relaxed">
                        {msg.pinyin}
                      </p>
                    )}

                    {showEnglish && msg.english && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-1.5 leading-relaxed">
                        {msg.english}
                      </p>
                    )}

                    {msg.cultureTip && (
                      <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/40 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                        <span>{msg.cultureTip}</span>
                      </div>
                    )}
                  </div>

                  {/* Per-Message Helper Controls (Pinyin 拼, Translation 译) */}
                  {!msg.isStreaming && (
                    <div className="flex flex-wrap items-center gap-1.5 pl-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPinyinOverrides((prev) => ({
                            ...prev,
                            [msg.id]: !showPinyin,
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition ${
                          showPinyin
                            ? 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                        }`}
                      >
                        <span>拼</span>
                        <span>{showPinyin ? 'Hide' : 'Pinyin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEnglishOverrides((prev) => ({
                            ...prev,
                            [msg.id]: !showEnglish,
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition ${
                          showEnglish
                            ? 'border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                        }`}
                      >
                        <span>译</span>
                        <span>{showEnglish ? 'Hide' : 'English'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing / Recording Voice Indicator */}
        {friendTyping && (
          <div className="flex items-center gap-2.5">
            <FriendAvatar friend={friend} size="xs" isOnline />
            <div className="rounded-2xl rounded-tl-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
              <span>{friend.hanziName} is recording a voice message...</span>
            </div>
          </div>
        )}

        {/* Scenario Completion Summary Card with Bao Celebrating */}
        {isScenarioComplete && !friendTyping && (
          <div className="rounded-3xl border-2 border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 p-5 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Mascot
                mood="celebrating"
                size="md"
                speechBubble="太棒了! Chat Complete!"
                speechSubtext={currentNode.closingPraise}
              />
            </div>

            {/* Stars + Stats Summary */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3 text-center">
              <div>
                <div className="flex items-center justify-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= earnedStars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Rating
                </div>
              </div>
              <div>
                <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                  +{scenario.baseXp + earnedXp + spokenTurns * 3} XP
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Earned
                </div>
              </div>
              <div>
                <div className="text-base font-black text-sky-600 dark:text-sky-400">
                  {spokenTurns}
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Spoken Aloud
                </div>
              </div>
            </div>

            {spokenTurns === 0 && (
              <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                Tip: Speak aloud at least 2 turns using <strong>TAP TO SPEAK</strong> next time to unlock 3 stars!
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleFreeChat}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 px-4 py-2.5 text-xs font-extrabold text-white transition"
              >
                <Bot className="h-4 w-4" />
                <span>
                  {aiReady
                    ? `Continue Free Chat with ${friend.hanziName} (AI)`
                    : 'Set Up AI for Endless Free Chat'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onBack();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition"
              >
                <span>Inbox</span>
              </button>
            </div>
          </div>
        )}

        <div ref={scrollBottomRef} />
      </div>

      {/* Inline Dictionary Word Peek Drawer */}
      {peekEntry && (
        <div className="shrink-0 border-t border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/95 dark:bg-slate-900 px-4 py-3 space-y-2 animate-sheet-slide-up">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-black font-hanzi text-slate-900 dark:text-white">
                  {peekEntry.hanzi}
                </span>
                {peekEntry.pinyin && (
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {peekEntry.pinyin}
                  </span>
                )}
                {peekEntry.hskLevel && (
                  <span className="rounded bg-indigo-100 dark:bg-indigo-950/60 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                    HSK {peekEntry.hskLevel}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                {peekEntry.english}
              </p>
              {peekEntry.usageNote && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {peekEntry.usageNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPeekEntry(null)}
              aria-label="Close word dictionary peek"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <AudioButtons text={peekEntry.hanzi} compact />
            <button
              type="button"
              onClick={() =>
                setWriteTarget({
                  hanzi: peekEntry.hanzi,
                  pinyin: peekEntry.pinyin,
                  english: peekEntry.english,
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400"
            >
              <PenTool className="h-3 w-3" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSaveWordToSRS(peekEntry)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                savedHanzi.has(peekEntry.hanzi.trim())
                  ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {savedHanzi.has(peekEntry.hanzi.trim()) ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Saved in SRS</span>
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" />
                  <span>+ Add to SRS</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 💡 Reply Suggestions Drawer */}
      {showSuggestions && !isScenarioComplete && activeSuggestions.length > 0 && (
        <div className="shrink-0 border-t border-amber-200 dark:border-amber-800/50 bg-amber-50/90 dark:bg-slate-900 px-3.5 py-3 space-y-2 max-h-60 overflow-y-auto animate-sheet-slide-up">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-300">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <span>Reply Ideas — Listen, Speak Aloud, or Tap Send</span>
            </span>
            <button
              type="button"
              onClick={() => setShowSuggestions(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2">
            {activeSuggestions.map((sug) => (
              <div
                key={sug.id}
                className="rounded-2xl border border-amber-200/80 dark:border-slate-700 bg-white dark:bg-slate-800/90 p-3 flex flex-wrap items-center justify-between gap-2 shadow-xs"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      {sug.toneLabel}
                    </span>
                  </div>
                  <p className="text-sm font-bold font-hanzi text-slate-900 dark:text-white">
                    {sug.hanzi}
                  </p>
                  {sug.pinyin && (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {sug.pinyin}
                    </p>
                  )}
                  {sug.english && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sug.english}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <AudioButtons text={sug.hanzi} compact />
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      if (isFreeChatAI) {
                        void submitAIFreeChatMessage(sug.hanzi, false, {
                          pinyin: sug.pinyin,
                          english: sug.english,
                        });
                      } else if (sug.rawOption) {
                        submitScriptedReply(sug.rawOption, false);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border-b-2 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-white transition"
                  >
                    <Send className="h-3 w-3" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Composer Bar (TAP TO SPEAK + 💡 Suggestions + Keyboard Fallback) */}
      {!isScenarioComplete && (
        <div className="shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-3.5 py-3 space-y-2.5">
          {/* Mic Match / Hint Feedback Banner */}
          {micBanner && (
            <div
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold flex items-center justify-between gap-2 ${
                micBanner.kind === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : micBanner.kind === 'retry'
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
              }`}
            >
              <span>{micBanner.message}</span>
              <button
                type="button"
                onClick={() => setMicBanner(null)}
                className="shrink-0 opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Optional Keyboard Input Row */}
          {showKeyboard && (
            <form onSubmit={handleKeyboardSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder={
                  isFreeChatAI
                    ? `Message ${friend.hanziName} in Chinese or Pinyin...`
                    : 'Type Chinese or Pinyin keywords (e.g. nihao, kafei)...'
                }
                disabled={aiLoading || friendTyping}
                className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!typedInput.trim() || aiLoading || friendTyping}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 p-2.5 text-white transition"
                aria-label="Send message"
              >
                {aiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          )}

          {/* Main WeChat/HelloChinese Voice Composer Row */}
          <div className="flex items-center gap-2">
            {/* 💡 Reply Suggestions Button */}
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setShowSuggestions((v) => !v);
              }}
              disabled={friendTyping || activeSuggestions.length === 0}
              title="Reply Suggestions (Listen or Send)"
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 transition active:translate-y-0.5 ${
                showSuggestions
                  ? 'border-amber-600 bg-amber-400 text-amber-950'
                  : 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100'
              } disabled:opacity-40`}
            >
              <Lightbulb className="h-5 w-5" />
              {activeSuggestions.length > 0 && !showSuggestions && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-black text-white">
                  {activeSuggestions.length}
                </span>
              )}
            </button>

            {/* Central Big "TAP TO SPEAK" Mic Button */}
            <button
              type="button"
              onClick={handleMicToggle}
              disabled={friendTyping || aiLoading}
              className={`flex-1 flex h-12 items-center justify-center gap-2.5 rounded-2xl border-b-4 font-extrabold text-sm transition active:border-b-0 active:translate-y-0.5 disabled:opacity-50 ${
                isListeningMic
                  ? 'border-rose-700 bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                  : 'border-emerald-700 bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
              }`}
            >
              {isListeningMic ? (
                <>
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
                  </span>
                  <div className="flex items-end gap-0.5 h-4" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <span
                        key={idx}
                        className="w-1 rounded-full bg-white animate-voice-eq"
                        style={{
                          height: `${idx === 2 ? 16 : idx === 1 || idx === 3 ? 12 : 8}px`,
                          animationDelay: `${idx * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                  <span>Listening... Tap to Finish</span>
                </>
              ) : micSupported ? (
                <>
                  <Mic className="h-5 w-5" />
                  <span>TAP TO SPEAK</span>
                  <span className="hidden sm:inline rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                    +5 XP
                  </span>
                </>
              ) : (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>Tap for 💡 Hints & Type</span>
                </>
              )}
            </button>

            {/* Keyboard Toggle Button */}
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setShowKeyboard((v) => !v);
              }}
              title="Toggle Hanzi/Pinyin Keyboard"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 transition active:translate-y-0.5 ${
                showKeyboard
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <Keyboard className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Stroke-order Writing Modal for tapped words */}
      <HanziWriteModal
        target={writeTarget}
        onClose={() => setWriteTarget(null)}
      />
    </div>
  );
};
