import React, { useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  Grid2x2,
  MessageCircle,
  MessageSquareHeart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playTapSound } from '../../services/soundService';
import type { PracticeSection } from '../../types/app';
import { FriendChatHub } from './FriendChatHub';
import { PhrasebookTab } from './PhrasebookTab';
import { ArcadeTab } from './ArcadeTab';
import { StoriesTab } from './StoriesTab';
import { CharactersTab } from '../hanzi/CharactersTab';

const SECTIONS: {
  id: PracticeSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'chat', label: 'Voice Chat', icon: MessageCircle },
  { id: 'phrasebook', label: 'Phrasebook', icon: MessageSquareHeart },
  { id: 'games', label: 'Arcade', icon: Gamepad2 },
  { id: 'stories', label: 'Stories', icon: BookOpen },
  { id: 'hanzi', label: 'Hanzi Lab', icon: Grid2x2 },
];

export const PracticeHub: React.FC = () => {
  const { practiceSection, setPracticeSection } = useApp();
  const [inChatSession, setInChatSession] = useState(false);

  const hideSubNav = practiceSection === 'chat' && inChatSession;

  return (
    <div className="space-y-4">
      {/* Sub-navigation Bar (hidden inside full messenger view for focused mobile UX) */}
      {!hideSubNav && (
        <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-slate-200/70 dark:bg-slate-900 p-1">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const active = practiceSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setPracticeSection(sec.id);
                  }}
                  className={`flex-1 min-w-[74px] flex items-center justify-center gap-1 rounded-xl py-2 px-2 text-[11px] sm:text-xs font-extrabold transition ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {practiceSection === 'chat' && (
        <FriendChatHub onSessionActiveChange={setInChatSession} />
      )}
      {practiceSection === 'phrasebook' && <PhrasebookTab />}
      {practiceSection === 'games' && <ArcadeTab />}
      {practiceSection === 'stories' && <StoriesTab />}
      {practiceSection === 'hanzi' && <CharactersTab />}
    </div>
  );
};
