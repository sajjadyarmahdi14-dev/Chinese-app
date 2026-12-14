import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  MessageCircle,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  GRADED_STORIES,
  type GradedStory,
  type StoryLevelBand,
  type StoryToken,
} from '../../data/storiesData';
import {
  BRANCHING_SCENARIOS,
  type BranchingScenario,
  type ScenarioChoice,
} from '../../data/scenariosData';
import { addWordToSRS, db } from '../../db/storage';
import { speakChinese, stopSpeaking } from '../../services/ttsService';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';

type SubSection = 'readers' | 'scenarios';

const BANDS: ('All' | StoryLevelBand)[] = [
  'All',
  'Beginner (HSK 1–2)',
  'Intermediate (HSK 3–4)',
  'Advanced (HSK 5+)',
];

// ============================================================================
// STORY READER VIEW
// ============================================================================
const StoryReader: React.FC<{
  story: GradedStory;
  onBack: () => void;
}> = ({ story, onBack }) => {
  const { settings, addXP, refreshData, showToast } = useApp();
  const [showPinyin, setShowPinyin] = useState(settings.pinyinMode === 'both');
  const [showTranslations, setShowTranslations] = useState(true);
  const [selectedToken, setSelectedToken] = useState<StoryToken | null>(null);
  const [savedHanzi, setSavedHanzi] = useState<Set<string>>(new Set());
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [playingSentenceIdx, setPlayingSentenceIdx] = useState<number | null>(null);
  const playbackAbortRef = useRef(false);

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizRewarded, setQuizRewarded] = useState(false);

  useEffect(() => {
    void (async () => {
      const cards = await db.srsCards.toArray();
      setSavedHanzi(new Set(cards.map((c) => c.hanzi.trim())));
    })();
    return () => {
      playbackAbortRef.current = true;
      stopSpeaking();
    };
  }, []);

  const stopStoryAudio = () => {
    playbackAbortRef.current = true;
    stopSpeaking();
    setIsPlayingAll(false);
    setPlayingSentenceIdx(null);
  };

  const playFullStory = async () => {
    if (isPlayingAll) {
      stopStoryAudio();
      return;
    }
    playbackAbortRef.current = false;
    setIsPlayingAll(true);

    for (let i = 0; i < story.sentences.length; i++) {
      if (playbackAbortRef.current) break;
      setPlayingSentenceIdx(i);
      const lineText = story.sentences[i].tokens.map((t) => t.hanzi).join('');
      await new Promise<void>((resolve) => {
        void speakChinese(lineText, {
          speed: settings.ttsSpeed,
          voiceURI: settings.ttsVoiceURI,
          onEnd: () => resolve(),
          onError: () => resolve(),
        });
      });
      if (playbackAbortRef.current) break;
      await new Promise((r) => setTimeout(r, 250));
    }

    setIsPlayingAll(false);
    setPlayingSentenceIdx(null);
  };

  const handleSaveToken = async (tok: StoryToken) => {
    const res = await addWordToSRS({
      hanzi: tok.hanzi,
      pinyin: tok.pinyin ?? '',
      english: tok.english ?? '',
      source: 'story',
    });
    setSavedHanzi((prev) => new Set(prev).add(tok.hanzi.trim()));
    await refreshData();
    showToast(
      res === 'added'
        ? `Added "${tok.hanzi}" to SRS Review Deck`
        : `"${tok.hanzi}" already synced in Review Deck`
    );
  };

  const handleSelectQuizOption = (qIdx: number, optIdx: number) => {
    const updated = { ...quizAnswers, [qIdx]: optIdx };
    setQuizAnswers(updated);
    if (
      !quizRewarded &&
      Object.keys(updated).length === story.questions.length &&
      story.questions.every((q, i) => updated[i] === q.correctIndex)
    ) {
      setQuizRewarded(true);
      addXP(15);
      showToast('Story comprehension mastered! +15 XP');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopStoryAudio();
              onBack();
            }}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ← All Stories
          </button>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {story.hskTag}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              {story.readTimeMin} min read
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
            {story.title}
          </h2>
          {showPinyin && (
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {story.titlePinyin}
            </div>
          )}
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            {story.titleEnglish}
          </div>
        </div>

        {/* Reader Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => void playFullStory()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition ${
              isPlayingAll
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop Story Audio</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Play Full Story Audio</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showPinyin ? 'Pinyin On' : 'Pinyin Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTranslations((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{showTranslations ? 'Hide English' : 'Show English'}</span>
          </button>
        </div>

        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl px-3 py-2">
          Tip: Tap any Mandarin word below for instant Pinyin, definition, audio, writing studio, or +SRS saving!
        </p>
      </div>

      {/* Selected Word Popup Card */}
      {selectedToken && (
        <div className="sticky top-16 z-20 rounded-2xl border-2 border-emerald-400 dark:border-emerald-600 bg-white dark:bg-slate-900 p-4 shadow-xl space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                  {selectedToken.hanzi}
                </span>
                {selectedToken.pinyin && (
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {selectedToken.pinyin}
                  </span>
                )}
              </div>
              {selectedToken.english && (
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                  {selectedToken.english}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <AudioButtons text={selectedToken.hanzi} compact />
              <button
                type="button"
                onClick={() => setSelectedToken(null)}
                aria-label="Close word card"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {extractUniqueHanzi(selectedToken.hanzi).length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setWriteTarget({
                    hanzi: selectedToken.hanzi,
                    pinyin: selectedToken.pinyin,
                    english: selectedToken.english,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400"
              >
                <PenTool className="h-3.5 w-3.5 text-emerald-600" />
                <span>Write Hanzi</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSaveToken(selectedToken)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                savedHanzi.has(selectedToken.hanzi.trim())
                  ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {savedHanzi.has(selectedToken.hanzi.trim()) ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>In Review Deck</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Add to SRS</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Sentence Body */}
      <div className="space-y-3">
        {story.sentences.map((sent, sIdx) => {
          const lineHanzi = sent.tokens.map((t) => t.hanzi).join('');
          const isCurrentAudio = playingSentenceIdx === sIdx;
          return (
            <div
              key={sent.id}
              className={`rounded-2xl border p-4 transition space-y-2 ${
                isCurrentAudio
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/25 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-end gap-x-1.5 gap-y-2 leading-relaxed">
                  {sent.tokens.map((tok, tIdx) =>
                    tok.isPunct ? (
                      <span
                        key={tIdx}
                        className="text-lg font-bold font-hanzi text-slate-600 dark:text-slate-300 self-end pb-0.5"
                      >
                        {tok.hanzi}
                      </span>
                    ) : (
                      <button
                        key={tIdx}
                        type="button"
                        onClick={() => setSelectedToken(tok)}
                        className={`group flex flex-col items-center rounded-lg px-1 py-0.5 transition ${
                          selectedToken?.hanzi === tok.hanzi
                            ? 'bg-emerald-100 dark:bg-emerald-900/60 ring-1 ring-emerald-400'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {showPinyin && tok.pinyin && (
                          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 leading-none mb-0.5">
                            {tok.pinyin}
                          </span>
                        )}
                        <span className="text-lg sm:text-xl font-bold font-hanzi text-slate-900 dark:text-white leading-tight">
                          {tok.hanzi}
                        </span>
                      </button>
                    )
                  )}
                </div>
                <AudioButtons text={lineHanzi} compact />
              </div>

              {showTranslations && (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                  {sent.english}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Comprehension Check */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Quick Comprehension Check
          </h3>
          {quizRewarded && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> +15 XP Earned
            </span>
          )}
        </div>

        {story.questions.map((q, qIdx) => {
          const picked = quizAnswers[qIdx];
          return (
            <div key={qIdx} className="space-y-2">
              <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                {qIdx + 1}. {q.prompt}
              </p>
              <div className="grid gap-1.5 sm:grid-cols-3">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRight = oIdx === q.correctIndex;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectQuizOption(qIdx, oIdx)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        picked !== undefined
                          ? isRight
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                            : isPicked
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200'
                              : 'border-slate-200 dark:border-slate-800 opacity-60'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked !== undefined && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{q.explanation}</p>
              )}
            </div>
          );
        })}
      </div>

      <HanziWriteModal target={writeTarget} onClose={() => setWriteTarget(null)} />
    </div>
  );
};

// ============================================================================
// BRANCHING SCENARIO RUNNER
// ============================================================================
interface TranscriptItem {
  speaker: string;
  isUser: boolean;
  hanzi: string;
  pinyin: string;
  english: string;
  note?: string;
}

const ScenarioPlayer: React.FC<{
  scenario: BranchingScenario;
  onBack: () => void;
}> = ({ scenario, onBack }) => {
  const { settings, addXP, openAITutorWithContext, showToast } = useApp();
  const showPinyin = settings.pinyinMode === 'both';

  const startNode = scenario.nodes[scenario.startNodeId];
  const [currentNodeId, setCurrentNodeId] = useState(scenario.startNodeId);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([
    {
      speaker: startNode.speakerName,
      isUser: false,
      hanzi: startNode.hanzi,
      pinyin: startNode.pinyin,
      english: startNode.english,
      note: startNode.culturalNote,
    },
  ]);

  const currentNode = scenario.nodes[currentNodeId];

  const handleRestart = () => {
    setCurrentNodeId(scenario.startNodeId);
    setTranscript([
      {
        speaker: startNode.speakerName,
        isUser: false,
        hanzi: startNode.hanzi,
        pinyin: startNode.pinyin,
        english: startNode.english,
        note: startNode.culturalNote,
      },
    ]);
  };

  const handleChoose = (choice: ScenarioChoice) => {
    const nextNode = scenario.nodes[choice.nextNodeId];
    if (!nextNode) return;

    addXP(choice.xpBonus);
    showToast(`+${choice.xpBonus} XP · ${choice.toneTag}`);

    setTranscript((prev) => [
      ...prev,
      {
        speaker: 'You',
        isUser: true,
        hanzi: choice.hanzi,
        pinyin: choice.pinyin,
        english: choice.english,
        note: choice.feedback,
      },
      {
        speaker: nextNode.speakerName,
        isUser: false,
        hanzi: nextNode.hanzi,
        pinyin: nextNode.pinyin,
        english: nextNode.english,
        note: nextNode.culturalNote,
      },
    ]);
    setCurrentNodeId(choice.nextNodeId);
  };

  const handleContinueWithAI = () => {
    const summaryLines = transcript
      .slice(-3)
      .map((t) => `${t.speaker}: ${t.hanzi}`)
      .join(' | ');
    openAITutorWithContext({
      scenarioId: scenario.aiScenarioId,
      starterNote: `Continuing offline roleplay: ${scenario.title} (${scenario.hanziTitle})`,
      initialPrompt: `Let's continue this Chinese roleplay naturally ("${scenario.title}"). Recent exchange: ${summaryLines}. Please reply in character next!`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ← All Scenarios
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restart
            </button>
            <button
              type="button"
              onClick={handleContinueWithAI}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Bot className="h-3.5 w-3.5" /> Continue with AI Tutor
            </button>
          </div>
        </div>

        <div>
          <span className="rounded-full bg-indigo-100 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
            {scenario.hskTag}
          </span>
          <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            {scenario.hanziTitle} · {scenario.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{scenario.description}</p>
        </div>
      </div>

      {/* Dialogue Thread */}
      <div className="space-y-3">
        {transcript.map((item, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${item.isUser ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] sm:max-w-[85%] rounded-2xl border p-4 space-y-1.5 ${
                item.isUser
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  {item.speaker}
                </span>
                <AudioButtons text={item.hanzi} compact />
              </div>
              <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                {item.hanzi}
              </div>
              {showPinyin && (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {item.pinyin}
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.english}</div>
              {item.note && (
                <div className="mt-1 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
                  {item.note}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Response Choices or Outcome */}
      {currentNode && !currentNode.isEnd && currentNode.choices && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Choose Your Response
          </div>
          {currentNode.choices.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleChoose(ch)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-3.5 text-left hover:border-emerald-400 transition space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {ch.toneTag} (+{ch.xpBonus} XP)
                </span>
              </div>
              <div className="text-base font-bold font-hanzi text-slate-900 dark:text-white">
                {ch.hanzi}
              </div>
              {showPinyin && (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {ch.pinyin}
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400">{ch.english}</div>
            </button>
          ))}
        </div>
      )}

      {currentNode?.isEnd && (
        <div className="rounded-3xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Scenario Complete!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {currentNode.endOutcome}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Try Another Branch
            </button>
            <button
              type="button"
              onClick={handleContinueWithAI}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Bot className="h-3.5 w-3.5" /> Continue with AI Tutor
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// MAIN STORIES & SCENARIOS HUB
// ============================================================================
export const StoriesTab: React.FC = () => {
  const [subSection, setSubSection] = useState<SubSection>('readers');
  const [selectedBand, setSelectedBand] = useState<'All' | StoryLevelBand>('All');
  const [activeStory, setActiveStory] = useState<GradedStory | null>(null);
  const [activeScenario, setActiveScenario] = useState<BranchingScenario | null>(null);

  const visibleStories = useMemo(
    () =>
      selectedBand === 'All'
        ? GRADED_STORIES
        : GRADED_STORIES.filter((s) => s.band === selectedBand),
    [selectedBand]
  );

  if (activeStory) {
    return <StoryReader story={activeStory} onBack={() => setActiveStory(null)} />;
  }

  if (activeScenario) {
    return (
      <ScenarioPlayer
        scenario={activeScenario}
        onBack={() => setActiveScenario(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Graded Stories & Roleplay Scenarios
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Read DuChinese-style tap-to-translate stories or practice branching conversations offline.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSubSection('readers')}
            className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-extrabold transition ${
              subSection === 'readers'
                ? 'border-emerald-500 bg-emerald-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Graded Stories ({GRADED_STORIES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubSection('scenarios')}
            className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-extrabold transition ${
              subSection === 'scenarios'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            <span>Branching Roleplay ({BRANCHING_SCENARIOS.length})</span>
          </button>
        </div>

        {subSection === 'readers' && (
          <div className="flex flex-wrap gap-1.5">
            {BANDS.map((band) => (
              <button
                key={band}
                type="button"
                onClick={() => setSelectedBand(band)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  selectedBand === band
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'
                }`}
              >
                {band}
              </button>
            ))}
          </div>
        )}
      </div>

      {subSection === 'readers' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleStories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveStory(story)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left shadow-xs hover:border-emerald-400 transition group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {story.hskTag} · {story.band.split(' ')[0]}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {story.readTimeMin} min
                  </span>
                </div>
                <h3 className="text-lg font-extrabold font-hanzi text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                  {story.title}
                </h3>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {story.titleEnglish}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {story.summary}
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" /> Read & Listen →
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {BRANCHING_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setActiveScenario(sc)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left shadow-xs hover:border-indigo-400 transition group"
            >
              <div className="space-y-1.5">
                <span className="inline-block rounded-md bg-indigo-100 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                  {sc.hskTag}
                </span>
                <h3 className="text-lg font-extrabold font-hanzi text-slate-900 dark:text-white group-hover:text-indigo-600 transition">
                  {sc.hanziTitle}
                </h3>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {sc.title}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{sc.description}</p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <MessageCircle className="h-3.5 w-3.5" /> Start Roleplay →
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
