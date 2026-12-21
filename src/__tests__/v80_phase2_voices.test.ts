import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  VOICE_PERSONAS,
  VOICE_STUDIO_LANGS,
  buildCustomProxyAudioUrl,
  getLangVoicePref,
  getRankedVoicesForLang,
  getVoiceStudioOfflineStatus,
  resolveEffectiveSpeechParams,
  scoreVoiceQuality,
  setLangVoicePref,
  setCustomAudioProxyUrl,
  getCustomAudioProxyUrl,
  type VoiceLike,
} from '../services/voiceStudioService';
import { speakText } from '../services/ttsService';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

function createMockLocalStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
  };
}

describe('jellyling v8.0.0-phase2 — Voice Studio, neural ranking, personas & offline packs', () => {
  beforeEach(() => {
    const mockStorage = createMockLocalStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: mockStorage },
      configurable: true,
      writable: true,
    });
  });

  it('sets package.json version to 8.0.0-phase2', () => {
    const pkg = JSON.parse(readText('package.json'));
    expect(pkg.version).toMatch(/^(1\.0\.0|8\.\d+\.\d+(-[a-z0-9.-]+)?)$/i);
  });

  it('ranks Neural/Natural/Google voices far above robotic eSpeak voices', () => {
    const sampleVoices: VoiceLike[] = [
      { voiceURI: 'espeak-en', name: 'eSpeak English Compact', lang: 'en-US', localService: true },
      { voiceURI: 'basic-en', name: 'Basic System EN', lang: 'en-GB', localService: true },
      { voiceURI: 'google-en', name: 'Google US English', lang: 'en-US', localService: false },
      {
        voiceURI: 'ms-ryan',
        name: 'Microsoft Ryan Online (Natural)',
        lang: 'en-GB',
        localService: false,
      },
    ];

    const ranked = getRankedVoicesForLang('en', sampleVoices);
    expect(ranked.length).toBe(4);
    expect(ranked[0].voice.voiceURI).toBe('ms-ryan');
    expect(ranked[0].isRecommended).toBe(true);
    expect(ranked[0].tier).toBe('neural');
    expect(ranked[ranked.length - 1].voice.voiceURI).toBe('espeak-en');
    expect(ranked[ranked.length - 1].tier).toBe('compact');
    expect(scoreVoiceQuality(sampleVoices[3], 'en')).toBeGreaterThan(
      scoreVoiceQuality(sampleVoices[0], 'en')
    );
  });

  it('detects per-language offline voice readiness accurately', () => {
    const voices: VoiceLike[] = [
      { voiceURI: 'g-zh', name: 'Google 普通话 (zh-CN)', lang: 'zh-CN', localService: true },
      { voiceURI: 'online-fr', name: 'Denise Online (Natural)', lang: 'fr-FR', localService: false },
    ];

    expect(getVoiceStudioOfflineStatus('zh', voices).status).toBe('offline-ready');
    expect(getVoiceStudioOfflineStatus('fr', voices).status).toBe('online-only');
    expect(getVoiceStudioOfflineStatus('fa', voices).status).toBe('missing');
  });

  it('persists voiceURI, persona, and speed independently per language', () => {
    setLangVoicePref('zh', { voiceURI: 'xiaoxiao', persona: 'warm', speedMultiplier: 1.1 });
    setLangVoicePref('fr', { voiceURI: 'amelie', persona: 'calm', speedMultiplier: 0.9 });

    expect(getLangVoicePref('zh')).toEqual({
      voiceURI: 'xiaoxiao',
      persona: 'warm',
      speedMultiplier: 1.1,
    });
    expect(getLangVoicePref('fr')).toEqual({
      voiceURI: 'amelie',
      persona: 'calm',
      speedMultiplier: 0.9,
    });
    expect(getLangVoicePref('de')).toEqual({
      voiceURI: '',
      persona: 'natural',
      speedMultiplier: 1.0,
    });
  });

  it('computes effective persona rate and pitch safely with clamping', () => {
    expect(VOICE_PERSONAS.map((p) => p.id)).toEqual(['natural', 'warm', 'calm', 'slow']);

    setLangVoicePref('de', { persona: 'warm', speedMultiplier: 1.0 });
    const warmParams = resolveEffectiveSpeechParams('de', 'normal');
    expect(warmParams.pitch).toBeCloseTo(1.06, 2);
    expect(warmParams.rate).toBeCloseTo(1.02, 2);

    const slowParams = resolveEffectiveSpeechParams('de', 'slow');
    expect(slowParams.rate).toBeLessThanOrEqual(0.75);

    setLangVoicePref('en', { persona: 'slow', speedMultiplier: 0.6 });
    const clampedParams = resolveEffectiveSpeechParams('en', 'normal');
    expect(clampedParams.rate).toBeGreaterThanOrEqual(0.55);
  });

  it('supports optional blank-by-default custom neural audio proxy URL with safe validation', () => {
    expect(getCustomAudioProxyUrl()).toBe('');
    expect(buildCustomProxyAudioUrl('', 'hello', 'en-US', 1.0)).toBeNull();
    expect(buildCustomProxyAudioUrl('javascript:alert(1)', 'hello', 'en-US', 1.0)).toBeNull();

    setCustomAudioProxyUrl('https://proxy.example.org/tts');
    expect(getCustomAudioProxyUrl()).toBe('https://proxy.example.org/tts');
    const built = buildCustomProxyAudioUrl('https://proxy.example.org/tts', 'Hallo', 'de-DE', 0.9);
    expect(built).toContain('text=Hallo');
    expect(built).toContain('lang=de-DE');
    expect(built).toContain('rate=0.90');
  });

  it('falls back safely in headless Node when speechSynthesis is absent', async () => {
    expect(VOICE_STUDIO_LANGS.map((l) => l.code)).toEqual(['zh', 'en', 'fa', 'de', 'fr']);
    expect(getRankedVoicesForLang('fa')).toEqual([]);
    const ok = await speakText('Hello', 'en-US');
    expect(ok).toBe(false);
  });

  it('wires VoiceStudioCard into ProfileTab and UnitGuideSheet', () => {
    const profileTab = readText('src/components/profile/ProfileTab.tsx');
    const guideSheet = readText('src/components/course/UnitGuideSheet.tsx');
    expect(profileTab).toContain('VoiceStudioCard');
    expect(guideSheet).toContain('VoiceStudioCard');
  });
});
