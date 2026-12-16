import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Gamepad2,
  Grid2x2,
  MessageCircle,
  MessageSquareHeart,
  NotebookPen,
  Shapes,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playTapSound } from '../../services/soundService';
import type { PracticeSection } from '../../types/app';
import { FriendChatHub } from './FriendChatHub';
import { NovelsHub } from './NovelsHub';
import { GrammarNotebook } from './GrammarNotebook';
import { PhrasebookTab } from './PhrasebookTab';
import { GamesHub } from './GamesHub';
import { StoriesTab } from './StoriesTab';
import { CharactersTab } from '../hanzi/CharactersTab';
import { RadicalLab } from '../hanzi/RadicalLab';

const SECTIONS: {
  id: PracticeSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'chat', label: 'Voice Chat', icon: MessageCircle },
  { id: 'novels', label: 'Novels', icon: BookMarked },
  { id: 'grammar', label: 'Grammar', icon: NotebookPen },
  { id: 'radicals', label: 'Radicals', icon: Shapes },
  { id: 'games', label: 'Arcade', icon: Gamepad2 },
  { id: 'phrasebook', label: 'Phrasebook', icon: MessageSquareHeart },
  { id: 'stories', label: 'Stories', icon: BookOpen },
  { id: 'hanzi', label: 'Hanzi Lab', icon: Grid2x2 },
];

export const PracticeHub: React.FC = () => {
  const {
    practiceSection,
    setPracticeSection,
    focusedGrammarId,
    clearFocusedGrammar,
  } = useApp();
  const [inChatSession, setInChatSession] = useState(false);
  const [inNovelReader, setInNovelReader] = useState(false);
  const [inGrammarDetail, setInGrammarDetail] = useState(false);

  const hideSubNav =
    (practiceSection === 'chat' && inChatSession) ||
    (practiceSection === 'novels' && inNovelReader) ||
    (practiceSection === 'grammar' && inGrammarDetail);

  return (
    <div className="space-y-4">
      {/* Sub-navigation Bar (hidden inside immersive Chat, Novel Reader, or Grammar Guide view) */}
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
                  className={`shrink-0 flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {practiceSection === 'chat' && (
        <FriendChatHub onSessionActiveChange={setInChatSession} />
      )}
      {practiceSection === 'novels' && (
        <NovelsHub onReaderActiveChange={setInNovelReader} />
      )}
      {practiceSection === 'grammar' && (
        <GrammarNotebook
          initialGuideId={focusedGrammarId}
          onConsumeInitialGuide={clearFocusedGrammar}
          onDetailActiveChange={setInGrammarDetail}
        />
      )}
      {practiceSection === 'radicals' && <RadicalLab />}
      {practiceSection === 'games' && <GamesHub />}
      {practiceSection === 'phrasebook' && <PhrasebookTab />}
      {practiceSection === 'stories' && <StoriesTab />}
      {practiceSection === 'hanzi' && <CharactersTab />}
    </div>
  );
};
