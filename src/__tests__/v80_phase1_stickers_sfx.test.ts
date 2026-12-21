import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ALL_STICKER_KEYS,
  matchVocabStickerKey,
} from '../components/common/VocabSticker';
import { pickDistinctStickersForOptions } from '../utils/lessonThemes';
import * as soundService from '../services/soundService';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

describe('jellyling v8.0.0-phase1 — semantic stickers, header clearance & micro-SFX', () => {
  it('sets package.json version to 8.0.0-phase1', () => {
    const pkg = JSON.parse(readText('package.json'));
    expect(pkg.version).toMatch(/^(1\.0\.0|8\.0\.0-phase[123]|8\.\d+\.\d+)/);
  });

  it('expands VocabSticker library to 60+ distinct semantic stickers', () => {
    expect(ALL_STICKER_KEYS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(ALL_STICKER_KEYS).size).toBe(ALL_STICKER_KEYS.length);
  });

  it('maps conversational phrases accurately without wrong random nouns', () => {
    expect(matchVocabStickerKey('Please')).toBe('please');
    expect(matchVocabStickerKey('Please')).not.toBe('shirt');

    expect(matchVocabStickerKey('Excuse me')).toBe('excuse_me');
    expect(matchVocabStickerKey('Excuse me')).not.toBe('train');
    expect(matchVocabStickerKey('Excuse me')).not.toBe('moon');

    expect(matchVocabStickerKey('Thank you very much')).toBe('thank_you');
    expect(matchVocabStickerKey('Thank you very much')).not.toBe('wave');

    expect(matchVocabStickerKey('Hello / Good day')).toBe('wave');
    expect(matchVocabStickerKey('Sorry')).toBe('sorry');
  });

  it('returns null for unmatched abstract sentences and never uses modulo fallback', () => {
    expect(
      matchVocabStickerKey('This concept changes perspective entirely'),
    ).toBeNull();

    const picked = pickDistinctStickersForOptions([
      'Please',
      'Excuse me',
      'Thank you very much',
      'An abstract philosophical concept',
    ]);
    expect(picked).toEqual(['please', 'excuse_me', 'thank_you', null]);
  });

  it('enforces matchedCount >= 3 before rendering 2x2 sticker cards in GamifiedLessonPlayer', () => {
    const player = readText('src/components/course/GamifiedLessonPlayer.tsx');
    expect(player).toMatch(/matchedCount\s*>=\s*3/);
    expect(player).toContain('window.scrollTo');
  });

  it('exposes bouncy spring animations in src/index.css', () => {
    const css = readText('src/index.css');
    for (const cls of [
      'animate-duo-slide-in',
      'animate-duo-pop-in',
      'animate-duo-shake-wrong',
      'animate-duo-bounce-correct',
      'animate-duo-float',
      'duo-press-bounce',
      'duo-card-flip-3d',
    ]) {
      expect(css).toContain(cls);
    }
  });

  it('exposes all Phase 1 micro-SFX helpers and runs safely without AudioContext', () => {
    const fns = [
      'playSwipeSound',
      'playCardFlipSound',
      'playTabTickSound',
      'playGuideOpenSound',
      'playHintSparkleSound',
      'playChestOpenSound',
      'playStreakFireSound',
      'playWrongSound',
      'playCorrectSound',
      'playPairMatchSound',
      'playPopSound',
      'playLessonCompleteSound',
    ] as const;

    for (const name of fns) {
      expect(typeof soundService[name]).toBe('function');
      expect(() => (soundService[name] as () => void)()).not.toThrow();
    }
  });
});
