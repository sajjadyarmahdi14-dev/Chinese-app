import { ALL_STICKER_KEYS, matchVocabStickerKey, type VocabStickerKey } from '../components/common/VocabSticker';

export interface LessonSceneTheme {
  id: 'cafe' | 'food' | 'travel' | 'work' | 'everyday' | 'culture' | 'grammar';
  label: string;
  gradient: string;
  border: string;
  emoji: string;
  sticker: VocabStickerKey;
}

const SCENE_THEMES: Record<LessonSceneTheme['id'], LessonSceneTheme> = {
  cafe: {
    id: 'cafe',
    label: 'Café & Drinks',
    gradient: 'from-amber-500/20 via-orange-500/10 to-transparent',
    border: 'border-amber-400/40',
    emoji: '☕',
    sticker: 'coffee',
  },
  food: {
    id: 'food',
    label: 'Food & Bazaar',
    gradient: 'from-rose-500/20 via-amber-500/10 to-transparent',
    border: 'border-rose-400/40',
    emoji: '🍲',
    sticker: 'soup',
  },
  travel: {
    id: 'travel',
    label: 'Travel & City',
    gradient: 'from-sky-500/20 via-cyan-500/10 to-transparent',
    border: 'border-sky-400/40',
    emoji: '✈️',
    sticker: 'plane',
  },
  work: {
    id: 'work',
    label: 'Work & Study',
    gradient: 'from-indigo-500/20 via-blue-500/10 to-transparent',
    border: 'border-indigo-400/40',
    emoji: '💼',
    sticker: 'school',
  },
  culture: {
    id: 'culture',
    label: 'Culture & Idioms',
    gradient: 'from-fuchsia-500/20 via-purple-500/10 to-transparent',
    border: 'border-fuchsia-400/40',
    emoji: '🎭',
    sticker: 'music',
  },
  grammar: {
    id: 'grammar',
    label: 'Mastery & Grammar',
    gradient: 'from-violet-500/20 via-emerald-500/10 to-transparent',
    border: 'border-violet-400/40',
    emoji: '🧠',
    sticker: 'trophy',
  },
  everyday: {
    id: 'everyday',
    label: 'Everyday Life',
    gradient: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    border: 'border-emerald-400/40',
    emoji: '🌟',
    sticker: 'wave',
  },
};

export function pickLessonSceneTheme(title: string, id = ''): LessonSceneTheme {
  const hay = `${title} ${id}`.toLowerCase();
  if (/coffee|tea|cafe|drink|café|قهوه|چای|کافه|kaffee|tee|茶/.test(hay)) return SCENE_THEMES.cafe;
  if (/food|bazaar|market|shop|eat|buy|bread|soup|restaurant|بازار|خرید|غذا|essen|marché|吃|饭|买/.test(hay)) return SCENE_THEMES.food;
  if (/travel|airport|train|city|way|direction|flight|سفر|فرودگاه|شهر|reise|bahnhof|voyage|gare|飞机|去/.test(hay)) return SCENE_THEMES.travel;
  if (/work|job|school|study|interview|office|کار|مدرسه|دانشگاه|beruf|schule|travail|école|工作|学/.test(hay)) return SCENE_THEMES.work;
  if (/culture|idiom|music|story|literature|art|فرهنگ|داستان|kultur|histoire|文化/.test(hay)) return SCENE_THEMES.culture;
  if (/grammar|tense|article|case|subjunctive|mastery|c1|c2|گرامر|زمان|grammatik|grammaire|语法/.test(hay)) return SCENE_THEMES.grammar;
  return SCENE_THEMES.everyday;
}

/**
 * Picks 4 distinct illustrated VocabSticker keys for a 2x2 option drill.
 * Prefers semantic keyword matches first, then fills any remaining slots with distinct stickers.
 */
export function pickDistinctStickersForOptions(options: string[]): VocabStickerKey[] {
  const used = new Set<VocabStickerKey>();
  const result: VocabStickerKey[] = [];

  for (let i = 0; i < options.length; i++) {
    const matched = matchVocabStickerKey(options[i]);
    if (matched && !used.has(matched)) {
      used.add(matched);
      result.push(matched);
      continue;
    }
    const seed = options[i].split('').reduce((acc, ch) => acc + ch.charCodeAt(0), i * 17);
    let candidate = ALL_STICKER_KEYS[Math.abs(seed) % ALL_STICKER_KEYS.length];
    let step = 0;
    while (used.has(candidate) && step < ALL_STICKER_KEYS.length) {
      step += 1;
      candidate = ALL_STICKER_KEYS[(Math.abs(seed) + step) % ALL_STICKER_KEYS.length];
    }
    used.add(candidate);
    result.push(candidate);
  }
  return result;
}
