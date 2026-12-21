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
import { PRACTICE_PACKS } from '../../data/languages/practiceContent';
import { FriendChatHub } from './FriendChatHub';
import { NovelsHub } from './NovelsHub';
import { GrammarNotebook } from './GrammarNotebook';
import { PhrasebookTab } from './PhrasebookTab';
import { GamesHub } from './GamesHub';
import { StoriesTab } from './StoriesTab';
import { CharactersTab } from '../hanzi/CharactersTab';
import { RadicalLab } from '../hanzi/RadicalLab';
import {
  MultiLangFriendsView,
  MultiLangGrammarView,
  MultiLangLabView,
  MultiLangStoriesView,
} from './MultiLangPracticeViews';

const ZH_SECTIONS: {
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

const NON_ZH_TAB_LABELS: Record<'fa' | 'en' | 'zh', { chat: string; novels: string; grammar: string }> = {
  fa: { chat: 'مکالمه صوتی', novels: 'داستان‌ها', grammar: 'گرامر' },
  en: { chat: 'Voice Chat', novels: 'Stories', grammar: 'Grammar' },
  zh: { chat: '语音聊天', novels: '分级阅读', grammar: '语法指南' },
};

export const PracticeHub: React.FC = () => {
  const {
    practiceSection,
    setPracticeSection,
    focusedGrammarId,
    clearFocusedGrammar,
    targetLang,
    nativeLang,
    addXP,
  } = useApp();
  const [inChatSession, setInChatSession] = useState(false);
  const [inNovelReader, setInNovelReader] = useState(false);
  const [inGrammarDetail, setInGrammarDetail] = useState(false);

  const isZh = targetLang === 'zh';
  const pack = !isZh ? PRACTICE_PACKS[targetLang] : null;
  const tabLabels = NON_ZH_TAB_LABELS[nativeLang];

  const activeSections: {
    id: PracticeSection;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = isZh
    ? ZH_SECTIONS
    : [
        { id: 'chat', label: tabLabels.chat, icon: MessageCircle },
        { id: 'novels', label: tabLabels.novels, icon: BookMarked },
        { id: 'grammar', label: tabLabels.grammar, icon: NotebookPen },
        {
          id: 'radicals',
          label: pack ? pack.labTabLabel[nativeLang] : 'Lab',
          icon: Shapes,
        },
      ];

  const normalizedSection: PracticeSection = isZh
    ? practiceSection
    : activeSections.some((s) => s.id === practiceSection)
      ? practiceSection
      : 'chat';

  const hideSubNav =
    (normalizedSection === 'chat' && inChatSession) ||
    (normalizedSection === 'novels' && inNovelReader) ||
    (isZh && normalizedSection === 'grammar' && inGrammarDetail);

  return (
    <div className="space-y-4">
      {/* Sub-navigation Bar (hidden inside immersive Chat, Story Reader, or Grammar Guide view) */}
      {!hideSubNav && (
        <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-slate-50/90 dark:bg-[#131f24]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-[#37464f]/70">
          <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-slate-200/70 dark:bg-[#202f36] p-1">
            {activeSections.map((sec) => {
              const Icon = sec.icon;
              const active = normalizedSection === sec.id;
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
                      ? 'bg-white dark:bg-[#131f24] text-emerald-600 dark:text-emerald-400 shadow-xs'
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

      {isZh ? (
        <>
          {normalizedSection === 'chat' && (
            <FriendChatHub onSessionActiveChange={setInChatSession} />
          )}
          {normalizedSection === 'novels' && (
            <NovelsHub onReaderActiveChange={setInNovelReader} />
          )}
          {normalizedSection === 'grammar' && (
            <GrammarNotebook
              initialGuideId={focusedGrammarId}
              onConsumeInitialGuide={clearFocusedGrammar}
              onDetailActiveChange={setInGrammarDetail}
            />
          )}
          {normalizedSection === 'radicals' && <RadicalLab />}
          {normalizedSection === 'games' && <GamesHub />}
          {normalizedSection === 'phrasebook' && <PhrasebookTab />}
          {normalizedSection === 'stories' && <StoriesTab />}
          {normalizedSection === 'hanzi' && <CharactersTab />}
        </>
      ) : (
        <>
          {normalizedSection === 'chat' && (
            <MultiLangFriendsView
              targetLang={targetLang}
              nativeLang={nativeLang}
              onAddXP={addXP}
              onSessionActiveChange={setInChatSession}
            />
          )}
          {normalizedSection === 'novels' && (
            <MultiLangStoriesView
              targetLang={targetLang}
              nativeLang={nativeLang}
              onAddXP={addXP}
              onReaderActiveChange={setInNovelReader}
            />
          )}
          {normalizedSection === 'grammar' && (
            <MultiLangGrammarView targetLang={targetLang} nativeLang={nativeLang} />
          )}
          {normalizedSection === 'radicals' && (
            <MultiLangLabView
              targetLang={targetLang}
              nativeLang={nativeLang}
              onAddXP={addXP}
            />
          )}
        </>
      )}
    </div>
  );
};
