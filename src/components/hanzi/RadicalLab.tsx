import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  PenTool,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  RADICAL_ETYMOLOGY,
  generateRadicalHuntRound,
  type RadicalCategory,
  type RadicalEtymologyItem,
  type RadicalHuntRound,
} from '../../data/radicalEtymology';
import {
  playComboSound,
  playCorrectSound,
  playMistakeSound,
  playTapSound,
} from '../../services/soundService';
import { AudioButtons } from '../common/AudioButtons';
import { HanziWriteModal, type HanziWriteTarget } from '../common/HanziWriteModal';
import { Mascot, type MascotMood } from '../common/Mascot';

const CATEGORIES: ('All' | RadicalCategory)[] = [
  'All',
  'Nature & Elements',
  'People & Body',
  'Objects & Daily Life',
  'Animals & Food',
];

// ============================================================================
// BESPOKE INLINE PICTOGRAPHIC SVG ARTWORK FOR ALL 32 CORE RADICALS
// ============================================================================
export const RadicalPictographSVG: React.FC<{
  radicalId: string;
  sizeClass?: string;
}> = ({ radicalId, sizeClass = 'h-12 w-12' }) => {
  const renderArt = () => {
    switch (radicalId) {
      case 'door':
        return (
          <g>
            <rect x="14" y="12" width="16" height="40" rx="2" fill="#f59e0b" opacity="0.25" stroke="#d97706" strokeWidth="3" />
            <rect x="34" y="12" width="16" height="40" rx="2" fill="#f59e0b" opacity="0.25" stroke="#d97706" strokeWidth="3" />
            <circle cx="26" cy="33" r="2.2" fill="#b45309" />
            <circle cx="38" cy="33" r="2.2" fill="#b45309" />
            <path d="M12 10 H52" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'water':
        return (
          <g>
            <path d="M22 14 C16 24 28 24 22 14 Z" fill="#0ea5e9" />
            <path d="M22 14 C17 20 17 26 22 26 C27 26 27 20 22 14 Z" fill="#38bdf8" />
            <path d="M40 20 C34 28 34 36 40 36 C46 36 46 28 40 20 Z" fill="#0284c7" />
            <path d="M16 42 Q24 37 32 42 T48 42" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M14 50 Q24 45 34 50 T50 50" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'fire':
        return (
          <g>
            <path d="M32 10 C42 22 48 30 44 42 C41 49 23 49 20 42 C16 32 23 22 32 10 Z" fill="#f97316" />
            <path d="M32 22 C37 29 40 35 37 42 C35 46 29 46 27 42 C24 36 28 29 32 22 Z" fill="#fde047" />
            <line x1="16" y1="51" x2="48" y2="46" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <line x1="16" y1="46" x2="48" y2="51" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'tree':
        return (
          <g>
            <line x1="32" y1="16" x2="32" y2="52" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M32 52 L20 58 M32 52 L44 58" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="22" r="13" fill="#22c55e" />
            <circle cx="22" cy="27" r="9" fill="#16a34a" />
            <circle cx="42" cy="27" r="9" fill="#4ade80" />
          </g>
        );
      case 'sun':
        return (
          <g>
            <circle cx="32" cy="32" r="13" fill="#facc15" stroke="#eab308" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="3" fill="#b45309" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="10"
                x2="32"
                y2="15"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
          </g>
        );
      case 'moon':
        return (
          <g>
            <path
              d="M38 14 A18 18 0 1 0 48 44 A14 14 0 1 1 38 14 Z"
              fill="#fde047"
              stroke="#eab308"
              strokeWidth="2"
            />
            <circle cx="45" cy="22" r="2" fill="#facc15" />
            <circle cx="50" cy="30" r="1.5" fill="#fde047" />
          </g>
        );
      case 'mouth':
        return (
          <g>
            <path d="M16 26 Q32 16 48 26 Q46 46 32 46 Q18 46 16 26 Z" fill="#fb7185" stroke="#be123c" strokeWidth="3" />
            <path d="M22 26 Q32 21 42 26 L40 31 H24 Z" fill="#ffffff" />
          </g>
        );
      case 'heart':
        return (
          <path
            d="M32 50 C16 39 11 28 16 19 C20 13 28 14 32 21 C36 14 44 13 48 19 C53 28 48 39 32 50 Z"
            fill="#f43f5e"
            stroke="#be123c"
            strokeWidth="2.5"
          />
        );
      case 'woman':
        return (
          <g>
            <circle cx="32" cy="17" r="6" fill="#fbcfe8" stroke="#be185d" strokeWidth="2.5" />
            <path d="M22 30 Q32 23 42 30 L48 49 H16 Z" fill="#ec4899" opacity="0.85" />
            <path d="M18 33 Q32 39 46 33" fill="none" stroke="#9d174d" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'person':
        return (
          <g>
            <circle cx="32" cy="15" r="6.5" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M32 22 L20 50 M32 22 L44 50 M21 32 H43" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'mountain':
        return (
          <g>
            <path d="M8 50 L22 26 L32 42 L44 20 L56 50 Z" fill="#10b981" opacity="0.35" />
            <path d="M16 50 L32 14 L48 50 Z" fill="#059669" />
            <path d="M26 27 L32 14 L38 27 L32 24 Z" fill="#ffffff" opacity="0.85" />
            <path d="M8 50 L20 26 L30 50 Z" fill="#10b981" />
            <path d="M36 50 L46 28 L56 50 Z" fill="#10b981" />
          </g>
        );
      case 'rain':
        return (
          <g>
            <path d="M18 30 H46 A9 9 0 0 0 44 13 A11 11 0 0 0 22 15 A8 8 0 0 0 18 30 Z" fill="#60a5fa" />
            <line x1="22" y1="36" x2="19" y2="46" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="36" x2="29" y2="48" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
            <line x1="42" y1="36" x2="39" y2="46" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'speech':
        return (
          <g>
            <rect x="16" y="34" width="32" height="16" rx="5" fill="#a78bfa" opacity="0.3" stroke="#7c3aed" strokeWidth="3" />
            <path d="M22 14 H42 M20 21 H44 M24 28 H40" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'hand':
        return (
          <g>
            <path
              d="M22 48 V32 M27 46 V20 M32 46 V16 M37 46 V20 M42 46 V27"
              stroke="#ea580c"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect x="20" y="33" width="24" height="17" rx="7" fill="#fb923c" />
          </g>
        );
      case 'foot':
        return (
          <g>
            <path d="M24 14 L24 38 L16 48 H44 C48 48 48 41 42 40 L34 38 V14 Z" fill="#0d9488" opacity="0.85" />
            <circle cx="29" cy="18" r="4.5" fill="#99f6e4" />
          </g>
        );
      case 'eye':
        return (
          <g>
            <path d="M10 32 Q32 14 54 32 Q32 50 10 32 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
            <circle cx="32" cy="32" r="8" fill="#0284c7" />
            <circle cx="34" cy="30" r="2.5" fill="#ffffff" />
          </g>
        );
      case 'ear':
        return (
          <g>
            <path d="M26 14 C40 12 46 22 43 32 C41 38 36 40 34 46 C32 51 24 51 24 44" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
            <path d="M28 24 C34 23 36 28 33 33" fill="none" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'earth':
        return (
          <g>
            <path d="M12 46 Q32 30 52 46 Z" fill="#b45309" />
            <line x1="10" y1="48" x2="54" y2="48" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M32 36 V20 M32 24 L25 19 M32 26 L39 21" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'field':
        return (
          <g>
            <rect x="14" y="14" width="36" height="36" rx="4" fill="#84cc16" opacity="0.3" stroke="#65a30d" strokeWidth="3.5" />
            <line x1="32" y1="14" x2="32" y2="50" stroke="#65a30d" strokeWidth="3" />
            <line x1="14" y1="32" x2="50" y2="32" stroke="#65a30d" strokeWidth="3" />
          </g>
        );
      case 'stone':
        return (
          <g>
            <path d="M14 16 H50 M16 16 V48" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <polygon points="24,46 28,28 42,26 50,38 44,48 28,49" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
          </g>
        );
      case 'grass':
        return (
          <g>
            <line x1="12" y1="34" x2="52" y2="34" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M22 46 V18 M42 46 V18" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 26 Q16 18 14 20 M42 26 Q48 18 50 20" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'bamboo':
        return (
          <g>
            <line x1="22" y1="14" x2="22" y2="50" stroke="#16a34a" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="42" y1="14" x2="42" y2="50" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M22 22 L13 28 M42 24 L51 30 M18 32 H26 M38 32 H46" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'horse':
        return (
          <g>
            <path d="M20 44 L24 22 L38 14 L46 22 L38 28 V44 M24 32 H40 M20 44 L18 52 M40 44 L44 52" fill="none" stroke="#9a3412" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="38" cy="19" r="2" fill="#9a3412" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <path d="M16 32 C22 18 40 18 46 32 C40 46 22 46 16 32 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
            <polygon points="46,32 54,23 54,41" fill="#0ea5e9" />
            <circle cx="24" cy="29" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'bird':
        return (
          <g>
            <circle cx="34" cy="22" r="9" fill="#f59e0b" />
            <path d="M20 42 C22 28 38 26 42 38 C34 45 24 46 20 42 Z" fill="#fbbf24" />
            <polygon points="43,21 51,24 43,27" fill="#ea580c" />
            <circle cx="37" cy="20" r="1.8" fill="#0f172a" />
          </g>
        );
      case 'food':
        return (
          <g>
            <path d="M16 32 H48 C48 44 40 49 32 49 C24 49 16 44 16 32 Z" fill="#f97316" />
            <path d="M20 30 Q32 16 44 30 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M26 14 L26 20 M38 14 L38 20" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'gold':
        return (
          <g>
            <path d="M14 48 L22 36 H42 L50 48 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
            <path d="M22 36 L27 25 H37 L42 36 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
            <path d="M32 11 L34 17 L40 19 L34 21 L32 27 L30 21 L24 19 L30 17 Z" fill="#eab308" />
          </g>
        );
      case 'shell':
        return (
          <g>
            <ellipse cx="32" cy="32" rx="14" ry="18" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <line x1="32" y1="16" x2="32" y2="48" stroke="#b45309" strokeWidth="2.5" />
            <path d="M24 24 H40 M23 32 H41 M24 40 H40" stroke="#d97706" strokeWidth="2" />
          </g>
        );
      case 'vehicle':
        return (
          <g>
            <line x1="18" y1="32" x2="46" y2="32" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="32" y1="14" x2="32" y2="50" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="16" cy="32" r="7" fill="none" stroke="#0284c7" strokeWidth="3.5" />
            <circle cx="48" cy="32" r="7" fill="none" stroke="#0284c7" strokeWidth="3.5" />
          </g>
        );
      case 'knife':
        return (
          <g>
            <path d="M16 42 L38 14 C44 19 42 29 30 39 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
            <line x1="12" y1="47" x2="22" y2="37" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'clothes':
        return (
          <g>
            <path d="M18 20 L32 14 L46 20 L52 34 L42 36 V50 H22 V36 L12 34 Z" fill="#8b5cf6" opacity="0.85" />
            <path d="M26 16 L32 28 L38 16" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'jade':
      default:
        return (
          <g>
            <line x1="32" y1="12" x2="32" y2="52" stroke="#10b981" strokeWidth="3.5" />
            <ellipse cx="32" cy="18" rx="13" ry="4" fill="#34d399" stroke="#059669" strokeWidth="2" />
            <ellipse cx="32" cy="32" rx="11" ry="4" fill="#10b981" stroke="#047857" strokeWidth="2" />
            <ellipse cx="32" cy="46" rx="15" ry="4.5" fill="#6ee7b7" stroke="#059669" strokeWidth="2" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-slate-100/80 dark:fill-slate-800/80" />
      {renderArt()}
    </svg>
  );
};

// ============================================================================
// MAIN RADICAL LAB COMPONENT
// ============================================================================
export const RadicalLab: React.FC<{ initialMode?: 'explorer' | 'drill' }> = ({
  initialMode = 'explorer',
}) => {
  const { addXP, showToast } = useApp();

  const [subMode, setSubMode] = useState<'explorer' | 'drill'>(initialMode);
  const [category, setCategory] = useState<'All' | RadicalCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(RADICAL_ETYMOLOGY[0].id);
  const [writeTarget, setWriteTarget] = useState<HanziWriteTarget | null>(null);

  // Drill state ("Select ALL characters containing [radical]")
  const [round, setRound] = useState<RadicalHuntRound>(() =>
    generateRadicalHuntRound()
  );
  const [chosenChars, setChosenChars] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [drillScore, setDrillScore] = useState(0);
  const [drillStreak, setDrillStreak] = useState(0);

  const filteredRadicals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RADICAL_ETYMOLOGY.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.radical.includes(q) ||
        (r.sideForm && r.sideForm.includes(q)) ||
        r.meaning.toLowerCase().includes(q) ||
        r.pinyin.toLowerCase().includes(q) ||
        r.compounds.some((c) => c.result.includes(q) || c.english.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const selectedRadical: RadicalEtymologyItem = useMemo(
    () =>
      RADICAL_ETYMOLOGY.find((r) => r.id === selectedId) ?? RADICAL_ETYMOLOGY[0],
    [selectedId]
  );

  const startDrillForRadical = (radicalId?: string) => {
    playTapSound();
    setRound(generateRadicalHuntRound(radicalId));
    setChosenChars(new Set());
    setChecked(false);
    setSubMode('drill');
  };

  const toggleTile = (char: string) => {
    if (checked) return;
    playTapSound();
    setChosenChars((prev) => {
      const next = new Set(prev);
      if (next.has(char)) next.delete(char);
      else next.add(char);
      return next;
    });
  };

  const handleCheckDrill = () => {
    if (checked || chosenChars.size === 0) return;
    setChecked(true);

    let hits = 0;
    let falsePicks = 0;
    for (const tile of round.tiles) {
      const picked = chosenChars.has(tile.char);
      if (tile.isTarget && picked) hits += 1;
      if (!tile.isTarget && picked) falsePicks += 1;
    }

    const perfect = hits === round.targetCount && falsePicks === 0;
    if (perfect) {
      const nextStreak = drillStreak + 1;
      setDrillStreak(nextStreak);
      const pts = 25 * Math.min(4, Math.max(1, nextStreak >= 3 ? 2 : 1));
      setDrillScore((s) => s + pts);
      if (nextStreak >= 3) playComboSound(nextStreak);
      else playCorrectSound(nextStreak);
      addXP(8);
      showToast(`Perfect Radical Hunt! +8 XP`);
    } else {
      setDrillStreak(0);
      playMistakeSound();
      if (hits > 0) addXP(3);
    }
  };

  const drillResultPerfect = useMemo(() => {
    if (!checked) return false;
    return round.tiles.every(
      (t) => chosenChars.has(t.char) === t.isTarget
    );
  }, [checked, round, chosenChars]);

  const drillMood: MascotMood = !checked
    ? 'thinking'
    : drillResultPerfect
      ? drillStreak >= 3
        ? 'celebrating'
        : 'happy'
      : 'encouraging';

  const drillBubble = !checked
    ? `Find all ${round.targetCount} Hanzi hiding ${round.target.radical}${
        round.target.sideForm ? ` / ${round.target.sideForm}` : ''
      } (${round.target.meaning})!`
    : drillResultPerfect
      ? `Sharp eyes! All ${round.targetCount} spotted cleanly!`
      : `Good try! Check the green highlights to spot every ${round.target.radical}.`;

  return (
    <div className="space-y-4">
      {/* Studio Header & Mode Switch */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Visual Pictographs • {RADICAL_ETYMOLOGY.length} Core Radicals</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Radical Etymology Studio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              See real-world pictures behind Hanzi building blocks & train radical recognition.
            </p>
          </div>

          <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setSubMode('explorer');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                subMode === 'explorer'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Visual Explorer</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                setSubMode('drill');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                subMode === 'drill'
                  ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>Radical Hunt</span>
            </button>
          </div>
        </div>

        {subMode === 'explorer' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search radical or compound ('door', '水', '问', 'forest')..."
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setCategory(cat);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                    category === cat
                      ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODE 1: VISUAL EXPLORER */}
      {subMode === 'explorer' ? (
        <div className="space-y-4">
          {/* Featured Visual Etymology Breakdown Card */}
          <div className="rounded-3xl border-2 border-emerald-300/80 dark:border-emerald-800/60 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <RadicalPictographSVG
                  radicalId={selectedRadical.id}
                  sizeClass="h-16 w-16"
                />
                <ArrowRight className="h-5 w-5 text-emerald-500 shrink-0" />
                <div className="flex items-center gap-2">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-4xl font-black font-hanzi text-slate-900 dark:text-white">
                    {selectedRadical.radical}
                  </div>
                  {selectedRadical.sideForm && (
                    <div className="flex h-14 w-12 flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                      <span className="text-2xl font-extrabold font-hanzi text-slate-800 dark:text-slate-100 leading-none">
                        {selectedRadical.sideForm}
                      </span>
                      <span className="text-[9px] font-bold text-slate-400">Alt</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                      {selectedRadical.pinyin}
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {selectedRadical.meaning}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
                    Origin: {selectedRadical.originObject}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <AudioButtons
                  text={selectedRadical.radical}
                  compact
                />
                <button
                  type="button"
                  onClick={() =>
                    setWriteTarget({
                      hanzi: selectedRadical.radical,
                      pinyin: selectedRadical.pinyin,
                      english: selectedRadical.meaning,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Write</span>
                </button>
              </div>
            </div>

            <p className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {selectedRadical.evolutionStory}
            </p>

            {/* Compound Character Stories */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Compound Character Stories
                </h3>
                <button
                  type="button"
                  onClick={() => startDrillForRadical(selectedRadical.id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-white shadow-xs transition"
                >
                  <Target className="h-3 w-3" />
                  <span>Hunt "{selectedRadical.radical}" Characters →</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedRadical.compounds.map((c) => (
                  <div
                    key={c.result}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {c.parts.map((part, pIdx) => (
                          <React.Fragment key={pIdx}>
                            {pIdx > 0 && (
                              <span className="text-xs font-extrabold text-slate-400">+</span>
                            )}
                            <span className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-sm font-extrabold font-hanzi text-slate-800 dark:text-slate-100">
                              {part}
                            </span>
                          </React.Fragment>
                        ))}
                        <span className="text-xs font-extrabold text-slate-400">=</span>
                        <span className="text-xl font-black font-hanzi text-emerald-700 dark:text-emerald-300">
                          {c.result}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-300">
                          ({c.pinyin} • {c.english})
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                      {c.story}
                    </p>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <AudioButtons text={c.result} compact />
                      <button
                        type="button"
                        onClick={() =>
                          setWriteTarget({
                            hanzi: c.result,
                            pinyin: c.pinyin,
                            english: c.english,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-400"
                      >
                        <PenTool className="h-3 w-3" />
                        <span>Trace</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Gallery Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {filteredRadicals.map((item) => {
              const active = item.id === selectedRadical.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setSelectedId(item.id);
                  }}
                  className={`rounded-2xl border-2 p-3 text-left transition flex items-center gap-2.5 ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400'
                  }`}
                >
                  <RadicalPictographSVG radicalId={item.id} sizeClass="h-11 w-11" />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-black font-hanzi text-slate-900 dark:text-white">
                        {item.radical}
                      </span>
                      {item.sideForm && (
                        <span className="text-xs font-bold font-hanzi text-slate-400">
                          ({item.sideForm})
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 leading-tight">
                      {item.pinyin}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.meaning}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* MODE 2: HELLOCHINESE-STYLE "SELECT ALL CHARACTERS THAT CONTAIN [RADICAL]" DRILL */
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Mascot
              mood={drillMood}
              size="sm"
              speechBubble={drillBubble}
              speechSubtext={`Streak: ${drillStreak} • Score: ${drillScore}`}
            />
            <button
              type="button"
              onClick={() => startDrillForRadical()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Radical</span>
            </button>
          </div>

          {/* Target Radical Hero */}
          <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <RadicalPictographSVG radicalId={round.target.id} sizeClass="h-14 w-14" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700 text-3xl font-black font-hanzi text-slate-900 dark:text-white">
                {round.target.radical}
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Select ALL {round.targetCount} Characters Containing{' '}
                  {round.target.radical}
                  {round.target.sideForm ? ` / ${round.target.sideForm}` : ''}
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {round.target.meaning} ({round.target.pinyin})
                </p>
              </div>
            </div>
            <AudioButtons text={round.target.radical} compact />
          </div>

          {/* 3x3 Character Selection Grid */}
          <div className="grid grid-cols-3 gap-3">
            {round.tiles.map((tile) => {
              const selected = chosenChars.has(tile.char);
              let cardClass =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-amber-400';

              if (!checked && selected) {
                cardClass =
                  'border-amber-500 bg-amber-50 dark:bg-amber-950/60 ring-2 ring-amber-400/50 scale-[1.02]';
              } else if (checked) {
                if (tile.isTarget && selected) {
                  cardClass =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200';
                } else if (tile.isTarget && !selected) {
                  cardClass =
                    'border-amber-400 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-400/40';
                } else if (!tile.isTarget && selected) {
                  cardClass =
                    'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300';
                } else {
                  cardClass =
                    'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 opacity-60';
                }
              }

              return (
                <button
                  key={tile.char}
                  type="button"
                  onClick={() =>
                    checked
                      ? setWriteTarget({
                          hanzi: tile.char,
                          pinyin: tile.pinyin,
                          english: tile.english,
                        })
                      : toggleTile(tile.char)
                  }
                  className={`relative rounded-2xl border-2 border-b-4 p-3.5 text-center transition ${cardClass}`}
                >
                  {checked && (
                    <span className="absolute right-1.5 top-1.5">
                      {tile.isTarget ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : selected ? (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      ) : null}
                    </span>
                  )}
                  <div className="text-3xl font-black font-hanzi text-slate-900 dark:text-white">
                    {tile.char}
                  </div>
                  {checked && (
                    <div className="mt-1 space-y-0.5">
                      <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        {tile.pinyin}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {tile.english}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Drill Check / Next Action */}
          {!checked ? (
            <button
              type="button"
              disabled={chosenChars.size === 0}
              onClick={handleCheckDrill}
              className="w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 active:border-b-0 active:translate-y-0.5 disabled:opacity-40 py-3.5 text-sm font-extrabold text-white transition"
            >
              Check Selections ({chosenChars.size} tapped)
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startDrillForRadical()}
                className="flex-1 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 hover:bg-emerald-500 py-3.5 text-sm font-extrabold text-white transition"
              >
                Next Radical Round →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stroke-Order Practice Modal */}
      <HanziWriteModal
        target={writeTarget}
        onClose={() => setWriteTarget(null)}
      />
    </div>
  );
};
