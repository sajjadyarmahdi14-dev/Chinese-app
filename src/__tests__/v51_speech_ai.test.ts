import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { evaluateSpeech, resolveSpeechLocale } from '../services/speechService';
import { buildMultiLangTutorSystemPrompt } from '../services/aiService';
import { JELLYBEAN_DEDICATION } from '../components/onboarding/IntroScreen';

const ROOT = resolve(__dirname, '../..');

describe('jellyling v5.1.0 — Dynamic Multi-Language Speech Recognition & Live AI Tutor', () => {
  it('resolves all 5 active speech locales dynamically', () => {
    expect(resolveSpeechLocale('zh')).toBe('zh-CN');
    expect(resolveSpeechLocale('zh-CN')).toBe('zh-CN');
    expect(resolveSpeechLocale('en')).toBe('en-US');
    expect(resolveSpeechLocale('en-GB')).toBe('en-US');
    expect(resolveSpeechLocale('de')).toBe('de-DE');
    expect(resolveSpeechLocale('fr')).toBe('fr-FR');
    expect(resolveSpeechLocale('fa')).toBe('fa-IR');
    expect(resolveSpeechLocale('fa-IR')).toBe('fa-IR');
    expect(resolveSpeechLocale('')).toBe('en-US');
  });

  it('normalizes and evaluates spoken/typed transcripts accurately for fa, de, fr, en, and zh', () => {
    // Persian: Arabic ي/ك -> ی/ک, diacritics, and ZWNJ
    const faRes = evaluateSpeech({
      spokenText: 'خوش‌آمديد، يك كتابِ خوب',
      expectedText: 'خوش آمدید یک کتاب خوب',
      lang: 'fa-IR',
    });
    expect(faRes.matched).toBe(true);
    expect(faRes.matchedBy).toBe('exact');

    // German: ß <-> ss equivalence
    const deRes = evaluateSpeech({
      spokenText: 'Die Strasse ist gross!',
      expectedText: 'die Straße ist groß',
      lang: 'de-DE',
    });
    expect(deRes.matched).toBe(true);
    expect(deRes.matchedBy).toBe('exact');

    // French: forgiving accents & apostrophes
    const frRes = evaluateSpeech({
      spokenText: "Cafe a cote de l'ecole",
      expectedText: "Café à côté de l’école",
      lang: 'fr-FR',
    });
    expect(frRes.matched).toBe(true);
    expect(frRes.matchedBy).toBe('exact');

    // English: case-insensitive & punctuation/contraction-safe
    const enRes = evaluateSpeech({
      spokenText: "Don't worry, it's great!",
      expectedText: 'dont worry its great',
      lang: 'en-US',
    });
    expect(enRes.matched).toBe(true);

    // Chinese: delegates cleanly to evaluateMandarinSpeech
    const zhRes = evaluateSpeech({
      spokenText: '你好',
      expectedText: '你好',
      lang: 'zh-CN',
    });
    expect(zhRes.matched).toBe(true);
  });

  it('builds dynamic AI tutor system prompts for all targetLang x nativeLang x mode combinations', () => {
    const deFa = buildMultiLangTutorSystemPrompt('de', 'fa', 'grammar');
    expect(deFa).toContain('German');
    expect(deFa).toContain('Persian');
    expect(deFa).toContain('RTL');
    expect(deFa).toContain('grammar');
    expect(deFa).not.toContain('Mandarin');

    const frEn = buildMultiLangTutorSystemPrompt('fr', 'en', 'roleplay', 'Ordering at a bakery');
    expect(frEn).toContain('French');
    expect(frEn).toContain('English');
    expect(frEn).toContain('Ordering at a bakery');

    const enZh = buildMultiLangTutorSystemPrompt('en', 'zh', 'chat');
    expect(enZh).toContain('English');
    expect(enZh).toContain('Simplified Chinese');

    const faEn = buildMultiLangTutorSystemPrompt('fa', 'en', 'chat');
    expect(faEn).toContain('Persian (Farsi)');
    expect(faEn).toContain('English');
  });

  it('wires dynamic speech and live AI across GamifiedLessonPlayer, MultiLangPracticeViews, and AITutorTab', () => {
    const glp = readFileSync(
      resolve(ROOT, 'src/components/course/GamifiedLessonPlayer.tsx'),
      'utf-8'
    );
    expect(glp).toContain('startSpeechCheck');
    expect(glp).toContain('evaluateSpeech');
    expect(glp).not.toContain('startMandarinSpeechCheck');

    const ml = readFileSync(
      resolve(ROOT, 'src/components/practice/MultiLangPracticeViews.tsx'),
      'utf-8'
    );
    expect(ml).toContain('startSpeechCheck');
    expect(ml).toContain('sendMultiLangTutorTurn');
    expect(ml).toContain('isAIConfigured');

    const tutor = readFileSync(resolve(ROOT, 'src/components/ai/AITutorTab.tsx'), 'utf-8');
    expect(tutor).toContain('aiConfig={aiConfig}');
    expect(tutor).toContain('onOpenSettings=');

    expect(JELLYBEAN_DEDICATION).toBe('Made with love jellybean');
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf-8'));
    expect(pkg.version).toMatch(/^(1\.0\.0|5\.1\.|6\.|7\.|8\.)/);
  });
});
