import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  MessageCircle,
  Mic,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  CHAT_SCENARIOS,
  FRIEND_PERSONAS,
  type ChatBand,
  type FriendPersonaId,
} from '../../data/chatScenarios';
import { loadFriendChatProgress } from '../../db/storage';
import { playTapSound } from '../../services/soundService';
import type { FriendChatProgress } from '../../types/app';
import { Mascot } from '../common/Mascot';
import { FriendAvatar, FriendChatSession } from './FriendChatSession';

const BAND_FILTERS: ('All' | ChatBand)[] = [
  'All',
  'Beginner (HSK 1–2)',
  'Intermediate (HSK 3–4)',
  'Advanced (HSK 5+)',
];

const BAND_BADGE: Record<ChatBand, string> = {
  'Beginner (HSK 1–2)':
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'Intermediate (HSK 3–4)':
    'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  'Advanced (HSK 5+)':
    'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
};

interface FriendChatHubProps {
  onSessionActiveChange?: (active: boolean) => void;
}

export const FriendChatHub: React.FC<FriendChatHubProps> = ({
  onSessionActiveChange,
}) => {
  const [selectedBand, setSelectedBand] = useState<'All' | ChatBand>('All');
  const [selectedFriend, setSelectedFriend] = useState<'all' | FriendPersonaId>('all');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [chatProgress, setChatProgress] = useState<Record<string, FriendChatProgress>>(
    () => loadFriendChatProgress()
  );

  const refreshProgress = useCallback(() => {
    setChatProgress(loadFriendChatProgress());
  }, []);

  const activeScenario = useMemo(
    () => CHAT_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  useEffect(() => {
    onSessionActiveChange?.(Boolean(activeScenario));
  }, [activeScenario, onSessionActiveChange]);

  useEffect(() => {
    return () => {
      onSessionActiveChange?.(false);
    };
  }, [onSessionActiveChange]);

  const statsSummary = useMemo(() => {
    let completed = 0;
    let totalStars = 0;
    let totalSpoken = 0;
    for (const sc of CHAT_SCENARIOS) {
      const rec = chatProgress[sc.id];
      if (rec) {
        completed += 1;
        totalStars += rec.stars;
        totalSpoken += rec.spokenTurns;
      }
    }
    return {
      completed,
      total: CHAT_SCENARIOS.length,
      totalStars,
      maxStars: CHAT_SCENARIOS.length * 3,
      totalSpoken,
    };
  }, [chatProgress]);

  const filteredScenarios = useMemo(() => {
    return CHAT_SCENARIOS.filter((sc) => {
      if (selectedBand !== 'All' && sc.band !== selectedBand) return false;
      if (selectedFriend !== 'all' && sc.friendId !== selectedFriend) return false;
      return true;
    });
  }, [selectedBand, selectedFriend]);

  if (activeScenario) {
    return (
      <FriendChatSession
        key={activeScenario.id}
        scenario={activeScenario}
        onBack={() => {
          setActiveScenarioId(null);
          refreshProgress();
        }}
        onProgressUpdated={refreshProgress}
      />
    );
  }

  const friendList = Object.values(FRIEND_PERSONAS);

  return (
    <div className="space-y-4">
      {/* Messenger Hero Banner + Mascot */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-[230px]">
            <Mascot
              mood="happy"
              size="sm"
              speechBubble="Chat with Chinese Friends!"
              speechSubtext="Hear natural Mandarin voice messages, speak with TAP TO SPEAK, or use 💡 reply ideas anytime."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/40 px-3 py-1 text-xs font-extrabold text-amber-700 dark:text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {statsSummary.totalStars} / {statsSummary.maxStars} Stars
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/40 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <MessageCircle className="h-3.5 w-3.5" />
              <span>
                {statsSummary.completed} / {statsSummary.total} Chats
              </span>
            </span>
          </div>
        </div>

        {/* Interactive Chinese Friends Filter Strip */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Chinese Friends ({friendList.length} Online)
            </span>
            {statsSummary.totalSpoken > 0 && (
              <span className="text-emerald-600 dark:text-emerald-400 normal-case">
                🎙️ {statsSummary.totalSpoken} spoken voice turns
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setSelectedFriend('all');
              }}
              className={`shrink-0 rounded-2xl border px-3 py-2 text-xs font-extrabold transition ${
                selectedFriend === 'all'
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              All Friends
            </button>

            {friendList.map((f) => {
              const active = selectedFriend === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setSelectedFriend((prev) => (prev === f.id ? 'all' : f.id));
                  }}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-2xl border px-2.5 py-1.5 text-left transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 ring-1 ring-emerald-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 hover:border-emerald-300'
                  }`}
                >
                  <FriendAvatar friend={f} size="xs" isOnline />
                  <div>
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                      {f.hanziName} · {f.name}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {f.city} • {f.hskRange}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Band Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {BAND_FILTERS.map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => {
                playTapSound();
                setSelectedBand(band);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                selectedBand === band
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              {band}
            </button>
          ))}
        </div>
      </div>

      {/* Friend Inbox Message Threads */}
      <div className="space-y-3">
        {filteredScenarios.map((sc) => {
          const friend = FRIEND_PERSONAS[sc.friendId];
          const progress = chatProgress[sc.id];
          const stars = progress?.stars ?? 0;

          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                playTapSound();
                setActiveScenarioId(sc.id);
              }}
              className="w-full text-left group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-700 transition space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <FriendAvatar friend={friend} size="md" isOnline />

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-black text-slate-900 dark:text-white">
                        {friend.hanziName} · {friend.name}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${BAND_BADGE[sc.band]}`}
                      >
                        {sc.hskLabel}
                      </span>
                      <span className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        <Mic className="h-2.5 w-2.5 text-emerald-500" />
                        Voice
                      </span>
                    </div>

                    {/* Completion Stars */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition">
                      {sc.title}
                    </h3>
                    <span className="text-xs font-bold font-hanzi text-emerald-600 dark:text-emerald-400">
                      {sc.hanziTitle}
                    </span>
                  </div>

                  {/* Last Voice/Text Message Preview Bubble */}
                  <div className="rounded-2xl rounded-tl-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 px-3 py-2">
                    <p className="text-xs font-bold font-hanzi text-slate-800 dark:text-slate-100 truncate">
                      “{progress?.lastMessagePreview ?? sc.lastPreview}”
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {sc.previewEnglish}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span>
                        {friend.city} • {friend.role}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {sc.totalTurns} turns · ~{sc.estimatedMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                        <Sparkles className="h-3 w-3" />+{sc.baseXp} XP
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition">
                      <span>{progress ? 'Chat Again' : 'Start Voice Chat'}</span>
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
