import { describe, expect, it } from 'vitest';
import { computeNextSM2State } from '../services/srsService';
import {
  extractUniqueHanzi,
  normalizeNumberedQuery,
  stripPinyinTones,
  toNumberedPinyin,
} from '../utils/pinyinUtils';
import {
  compareMandarinTranscript,
  evaluateMandarinSpeech,
  matchMandarinReply,
} from '../services/speechService';

describe('pinyinUtils', () => {
  it('strips tone marks and spaces cleanly', () => {
    expect(stripPinyinTones('Nǐ hǎo!')).toBe('nihao');
    expect(stripPinyinTones('lǜ chá')).toBe('lucha');
  });

  it('converts tone-marked pinyin to numbered pinyin', () => {
    expect(toNumberedPinyin('nǐ hǎo')).toBe('ni3 hao3 ni3hao3');
    expect(toNumberedPinyin('xué')).toBe('xue2');
  });

  it('normalizes numbered and marked queries consistently', () => {
    expect(normalizeNumberedQuery('ni3 hao3')).toBe('ni3hao3');
    expect(normalizeNumberedQuery('nǐ hǎo')).toBe('ni3hao3');
  });

  it('extracts unique CJK characters preserving order', () => {
    expect(extractUniqueHanzi('你好，你！')).toEqual(['你', '好']);
  });
});

describe('computeNextSM2State', () => {
  const now = 1_700_000_000_000;

  it('resets repetitions and increments lapses on Again (1)', () => {
    const res = computeNextSM2State(
      { repetitions: 3, intervalDays: 10, easeFactor: 2.5, lapses: 1 },
      1,
      now
    );
    expect(res.repetitions).toBe(0);
    expect(res.intervalDays).toBe(0);
    expect(res.lapses).toBe(2);
    expect(res.label).toBe('10m');
  });

  it('advances intervals on Good (3) from 0 -> 1d -> 6d', () => {
    const first = computeNextSM2State(
      { repetitions: 0, intervalDays: 0, easeFactor: 2.5, lapses: 0 },
      3,
      now
    );
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    expect(first.label).toBe('1d');

    const second = computeNextSM2State(
      { repetitions: 1, intervalDays: 1, easeFactor: first.easeFactor, lapses: 0 },
      3,
      now
    );
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(6);
    expect(second.label).toBe('6d');
  });

  it('never drops easeFactor below 1.3', () => {
    const res = computeNextSM2State(
      { repetitions: 1, intervalDays: 1, easeFactor: 1.3, lapses: 4 },
      1,
      now
    );
    expect(res.easeFactor).toBe(1.3);
  });
});

describe('speechService matching', () => {
  it('matches exact Mandarin ignoring punctuation', () => {
    const res = evaluateMandarinSpeech('你好！', '你好');
    expect(res.matched).toBe(true);
    expect(res.matchedBy).toBe('exact');
    expect(compareMandarinTranscript('你好！', '你好')).toBe(true);
  });

  it('accepts common ASR homophones', () => {
    const res = evaluateMandarinSpeech('在见', '再见');
    expect(res.matched).toBe(true);
    expect(res.matchedBy).toBe('homophone');
  });

  it('accepts toneless Pinyin fallback', () => {
    const res = evaluateMandarinSpeech('ni hao', '你好', 'nǐ hǎo');
    expect(res.matched).toBe(true);
    expect(res.matchedBy).toBe('pinyin');
  });

  it('rejects completely unrelated input', () => {
    const res = evaluateMandarinSpeech('苹果', '谢谢');
    expect(res.matched).toBe(false);
    expect(res.score).toBe(0);
  });

  it('matches reply candidates via matchMandarinReply', () => {
    const candidates = [
      { id: '1', hanzi: '谢谢你', pinyin: 'xièxie nǐ', acceptedKeywords: ['xiexie'] },
      { id: '2', hanzi: '不客气', pinyin: 'bú kèqi', acceptedKeywords: ['bukeqi'] },
    ];
    const hit = matchMandarinReply('xiexie', candidates);
    expect(hit?.option.id).toBe('1');
  });
});
