import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JELLYBEAN_DEDICATION } from '../components/onboarding/IntroScreen';
import { ALL_STICKER_KEYS, matchVocabStickerKey } from '../components/common/VocabSticker';

describe('jellyling v4.0.0 Phase 1 — Branding, Icons, Mascot, Stickers & Next Lesson', () => {
  it('removes HanziPath and 汉 from visible header, manifest, and index.html', () => {
    const header = readFileSync('src/components/layout/TopHeader.tsx', 'utf8');
    const html = readFileSync('index.html', 'utf8');
    const viteCfg = readFileSync('vite.config.ts', 'utf8');
    const favicon = readFileSync('public/favicon.svg', 'utf8');

    expect(header).not.toContain('font-hanzi');
    expect(header).not.toContain('HanziPath');
    expect(header).toContain('JellyMascot');
    expect(html).not.toContain('HanziPath');
    expect(html).toContain('jellyling');
    expect(html).toContain('Nunito');
    expect(html).toContain('apple-touch-icon.png');
    expect(viteCfg).not.toContain('HanziPath');
    expect(viteCfg).toContain("name: 'jellyling'");
    expect(viteCfg).toContain('maskable-icon-512.png');
    expect(favicon).not.toContain('汉');
  });

  it('includes regenerated Jellybean PNG icons in public/', () => {
    expect(existsSync('public/pwa-192x192.png')).toBe(true);
    expect(existsSync('public/pwa-512x512.png')).toBe(true);
    expect(existsSync('public/maskable-icon-512.png')).toBe(true);
    expect(existsSync('public/apple-touch-icon.png')).toBe(true);
  });

  it('keeps verbatim Made with love jellybean dedication', () => {
    expect(JELLYBEAN_DEDICATION).toBe('Made with love jellybean');
  });

  it('provides 25+ Duolingo-style SVG vocab stickers with smart multi-language matching', () => {
    expect(ALL_STICKER_KEYS.length).toBeGreaterThanOrEqual(25);
    expect(matchVocabStickerKey('茶')).toBe('tea');
    expect(matchVocabStickerKey('چای')).toBe('tea');
    expect(matchVocabStickerKey('der Kaffee')).toBe('coffee');
    expect(matchVocabStickerKey('la baguette')).toBe('bread');
    expect(matchVocabStickerKey('airport')).toBe('plane');
  });

  it('wires primary Next Lesson button inside GamifiedLessonPlayer and App.tsx', () => {
    const player = readFileSync('src/components/course/GamifiedLessonPlayer.tsx', 'utf8');
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(player).toContain('onNextLesson');
    expect(player).toContain('Next Lesson');
    expect(player).toContain('JellyMascot');
    expect(player).toContain('VocabSticker');
    expect(app).toContain('onNextLesson=');
  });
});
