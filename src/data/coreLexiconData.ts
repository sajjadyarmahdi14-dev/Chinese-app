import type { DictionaryEntry } from '../types/app';
import { stripPinyinTones, toNumberedPinyin } from '../utils/pinyinUtils';
import { CORE_LEXICON_PART1 } from './coreLexiconPart1';
import { CORE_LEXICON_PART2 } from './coreLexiconPart2';
import { CORE_LEXICON_PART3 } from './coreLexiconPart3';

export const CORE_LEXICON_ENTRIES: DictionaryEntry[] = [
  ...CORE_LEXICON_PART1,
  ...CORE_LEXICON_PART2,
  ...CORE_LEXICON_PART3,
].map(([hanzi, pinyin, english, pos, register, usageNote, exHanzi, exPinyin, exEnglish], i) => ({
  id: `core:${hanzi}:${i}`,
  hanzi,
  pinyin,
  pinyinNormalized: stripPinyinTones(pinyin),
  pinyinNumbered: toNumberedPinyin(pinyin),
  english,
  partOfSpeech: pos,
  register,
  usageNote,
  source: 'core',
  examples: [
    {
      hanzi: exHanzi,
      pinyin: exPinyin,
      english: exEnglish,
    },
  ],
}));
