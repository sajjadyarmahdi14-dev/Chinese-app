import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { loadSettings } from '../db/storage';
import type { TTSEnginePreference } from '../types/app';
import {
  buildCustomProxyAudioUrl,
  getRankedVoicesForLang,
  resolveEffectiveSpeechParams,
  type VoicePersonaId,
} from './voiceStudioService';

export interface TTSDiagnostic {
  supported: boolean;
  isNativeCapacitor: boolean;
  hasChineseVoice: boolean;
  hasZhCNVoice: boolean;
  chineseVoices: SpeechSynthesisVoice[];
  allVoicesCount: number;
  statusMessage: string;
  recommendation: string;
}

export interface SpeakOptions {
  speed?: 'normal' | 'slow';
  voiceURI?: string;
  persona?: VoicePersonaId;
  pitch?: number;
  speedMultiplier?: number;
  engine?: TTSEnginePreference;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

let activePlaybackToken = 0;
let activeAudioEl: HTMLAudioElement | null = null;
let voicesLoadPromise: Promise<SpeechSynthesisVoice[]> | null = null;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isTTSSupported(): boolean {
  return (
    Capacitor.isNativePlatform() ||
    (typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined') ||
    typeof Audio !== 'undefined'
  );
}

export function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getAllVoices(): SpeechSynthesisVoice[] {
  if (!isWebSpeechSupported()) return [];
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

export function getMandarinVoices(voicesInput?: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const voices = voicesInput ?? getAllVoices();
  return getRankedVoicesForLang('zh', voices).map((entry) => entry.voice);
}

/**
 * Waits for browser voices to finish initializing (important on Chrome/Android where
 * window.speechSynthesis.getVoices() initially returns [] until `voiceschanged`).
 */
export function waitForVoicesReady(timeoutMs = 500): Promise<SpeechSynthesisVoice[]> {
  if (!isWebSpeechSupported()) return Promise.resolve([]);
  const existing = getAllVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  if (voicesLoadPromise) return voicesLoadPromise;

  voicesLoadPromise = new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let settled = false;
    const synth = window.speechSynthesis;

    const finish = () => {
      if (settled) return;
      settled = true;
      voicesLoadPromise = null;
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', onVoicesChanged);
      }
      resolve(getAllVoices());
    };

    const onVoicesChanged = () => {
      if (getAllVoices().length > 0) {
        finish();
      }
    };

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onVoicesChanged);
    }

    setTimeout(finish, timeoutMs);
  });

  return voicesLoadPromise;
}

export function diagnoseTTS(): TTSDiagnostic {
  const isNative = Capacitor.isNativePlatform();
  const webSupported = isWebSpeechSupported();
  const allVoices = getAllVoices();
  const chineseVoices = getMandarinVoices(allVoices);
  const hasZhCN = chineseVoices.some((v) => /^zh[-_]cn/i.test(v.lang));

  if (isNative) {
    return {
      supported: true,
      isNativeCapacitor: true,
      hasChineseVoice: true,
      hasZhCNVoice: true,
      chineseVoices,
      allVoicesCount: allVoices.length,
      statusMessage: 'Android Native TTS Engine Active (Capacitor) + Online Audio Fallback.',
      recommendation:
        'Mandarin pronunciation uses Android system TTS automatically and silently switches to online audio if a local zh-CN voice pack is missing.',
    };
  }

  if (!webSupported) {
    return {
      supported: typeof Audio !== 'undefined',
      isNativeCapacitor: false,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: 0,
      statusMessage: 'Web Speech API unavailable — Online Natural Audio fallback active.',
      recommendation:
        'Keep Audio Engine on "Auto (Recommended)" so Mandarin audio streams reliably.',
    };
  }

  if (allVoices.length === 0) {
    return {
      supported: true,
      isNativeCapacitor: false,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: 0,
      statusMessage: 'System voices still loading (Auto mode uses Online Fallback when needed).',
      recommendation:
        'Tap "Refresh" or test audio directly. For 100% offline speech, install Google TTS Chinese (China) voice in Android Settings.',
    };
  }

  if (chineseVoices.length === 0) {
    return {
      supported: true,
      isNativeCapacitor: false,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: allVoices.length,
      statusMessage: `No offline zh-CN voice detected (${allVoices.length} other voices) — Online Fallback ready.`,
      recommendation:
        'In "Auto" mode, Mandarin plays seamlessly online. To unlock 100% offline TTS on Android/desktop, install Chinese (China) in Google Speech Services.',
    };
  }

  return {
    supported: true,
    isNativeCapacitor: false,
    hasChineseVoice: true,
    hasZhCNVoice: hasZhCN,
    chineseVoices,
    allVoicesCount: allVoices.length,
    statusMessage: hasZhCN
      ? `Mandarin (zh-CN) ready — ${chineseVoices.length} offline Chinese voice(s) + Auto fallback.`
      : `Chinese voice found (${chineseVoices[0].lang}) + Auto online fallback ready.`,
    recommendation:
      'Works 100% offline with your selected voice, with silent online fallback if synthesis fails.',
  };
}

export async function diagnoseNativeCapacitorTTS(): Promise<{
  nativeSupported: boolean;
  zhSupported: boolean;
}> {
  if (!Capacitor.isNativePlatform()) {
    return { nativeSupported: false, zhSupported: false };
  }
  try {
    const res = await TextToSpeech.isLanguageSupported({ lang: 'zh-CN' });
    return { nativeSupported: true, zhSupported: Boolean(res.supported) };
  } catch {
    return { nativeSupported: true, zhSupported: false };
  }
}

export function stopSpeaking(): void {
  activePlaybackToken += 1;

  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.onplaying = null;
      activeAudioEl.pause();
      activeAudioEl.removeAttribute('src');
      activeAudioEl.load();
    } catch {
      // ignore media cleanup error
    }
    activeAudioEl = null;
  }

  if (Capacitor.isNativePlatform()) {
    void TextToSpeech.stop().catch(() => {});
  }

  if (isWebSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synth cancel error
    }
  }
}

/**
 * Layer 1: Native Android/iOS TTS via Capacitor plugin
 */
async function tryCapacitorTTS(
  text: string,
  rate: number,
  token: number,
  onStarted: () => void
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    await TextToSpeech.stop().catch(() => {});
    if (token !== activePlaybackToken) return true;

    const support = await TextToSpeech.isLanguageSupported({ lang: 'zh-CN' }).catch(() => ({
      supported: true,
    }));
    if (token !== activePlaybackToken) return true;
    if (!support.supported) {
      return false;
    }

    onStarted();
    await TextToSpeech.speak({
      text,
      lang: 'zh-CN',
      rate,
      pitch: 1.0,
      volume: 1.0,
      category: 'ambient',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Layer 2: Fixed Web Speech API
 * - Waits for `voiceschanged`
 * - Skips cleanly if zero Mandarin voices exist (prevents Android synthesis-failed loops)
 * - Cancels prior utterance and applies a 50ms debounce before calling `speak()`
 */
async function tryWebSpeechTTS(
  text: string,
  rate: number,
  voiceURI: string | undefined,
  token: number,
  onStarted: () => void,
  pitch = 1.0
): Promise<boolean> {
  if (!isWebSpeechSupported()) return false;

  const allVoices = await waitForVoicesReady(500);
  if (token !== activePlaybackToken) return true;

  const chineseVoices = getMandarinVoices(allVoices);
  const selectedVoice = voiceURI
    ? allVoices.find((v) => v.voiceURI === voiceURI)
    : undefined;
  const targetVoice = selectedVoice ?? chineseVoices[0];

  if (!targetVoice && chineseVoices.length === 0) {
    return false;
  }

  const synth = window.speechSynthesis;
  try {
    synth.cancel();
  } catch {
    // ignore cancel failure
  }

  // Mandatory 50ms debounce after synth.cancel() to bypass Chrome Android synthesis race condition
  await sleep(50);
  if (token !== activePlaybackToken) return true;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let started = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(startWatchdog);
      resolve(ok);
    };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetVoice?.lang || 'zh-CN';
    utterance.rate = rate;
    utterance.pitch = pitch;
    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    // Watchdog if Android Chromium quietly drops onstart without firing onerror
    const startWatchdog = setTimeout(() => {
      if (!started) {
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        finish(false);
      }
    }, 1800);

    utterance.onstart = () => {
      started = true;
      clearTimeout(startWatchdog);
      if (token === activePlaybackToken) {
        onStarted();
      }
    };

    utterance.onend = () => {
      finish(true);
    };

    utterance.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') {
        finish(true);
      } else {
        finish(false);
      }
    };

    try {
      synth.speak(utterance);
    } catch {
      finish(false);
    }
  });
}

function splitSpeechChunks(text: string, maxLen = 140): string[] {
  const clean = text.trim();
  if (clean.length <= maxLen) return [clean];
  const rawParts = clean
    .split(/([。！？；.!?\n]+)/)
    .reduce<string[]>((acc, part) => {
      if (!part) return acc;
      if (/^[。！？；.!?\n]+$/.test(part) && acc.length > 0) {
        acc[acc.length - 1] += part;
      } else {
        acc.push(part.trim());
      }
      return acc;
    }, [])
    .filter(Boolean);

  return rawParts.length > 0 ? rawParts : [clean];
}

function playSingleAudioUrl(
  url: string,
  playbackRate: number,
  token: number,
  onStarted: () => void
): Promise<boolean> {
  if (typeof Audio === 'undefined') return Promise.resolve(false);

  return new Promise<boolean>((resolve) => {
    if (token !== activePlaybackToken) {
      resolve(true);
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    activeAudioEl = audio;

    let settled = false;
    let started = false;

    const cleanup = () => {
      clearTimeout(timeoutId);
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
    };

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };

    const timeoutId = setTimeout(() => {
      if (!started) {
        try {
          audio.pause();
        } catch {
          // ignore
        }
        finish(false);
      }
    }, 6500);

    audio.onplaying = () => {
      started = true;
      try {
        audio.playbackRate = playbackRate;
      } catch {
        // ignore unsupported playbackRate
      }
      if (token === activePlaybackToken) {
        onStarted();
      }
    };

    audio.onended = () => {
      finish(true);
    };

    audio.onerror = () => {
      finish(false);
    };

    try {
      audio.src = url;
      audio.playbackRate = playbackRate;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          finish(false);
        });
      }
    } catch {
      finish(false);
    }
  });
}

/**
 * Layer 3: Automatic Free Online Audio Fallback (Youdao + Google Translate TTS)
 */
async function tryOnlineAudioTTS(
  text: string,
  playbackRate: number,
  token: number,
  onStarted: () => void
): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }

  const chunks = splitSpeechChunks(text);
  let signaledStart = false;
  const triggerStartOnce = () => {
    if (!signaledStart) {
      signaledStart = true;
      onStarted();
    }
  };

  for (const chunk of chunks) {
    if (token !== activePlaybackToken) return true;

    const encoded = encodeURIComponent(chunk);
    const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encoded}&le=zh`;
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=${encoded}`;

    const okPrimary = await playSingleAudioUrl(
      youdaoUrl,
      playbackRate,
      token,
      triggerStartOnce
    );
    if (okPrimary) continue;
    if (token !== activePlaybackToken) return true;

    const okSecondary = await playSingleAudioUrl(
      googleUrl,
      playbackRate,
      token,
      triggerStartOnce
    );
    if (!okSecondary) {
      return false;
    }
  }

  return true;
}

async function runHybridSpeech(
  text: string,
  options: SpeakOptions,
  token: number
): Promise<void> {
  const settings = loadSettings();
  const engine: TTSEnginePreference = options.engine ?? settings.ttsEngine ?? 'auto';
  const isSlow = options.speed === 'slow';
  const nativeRate = isSlow ? 0.6 : 1.0;
  const audioRate = isSlow ? 0.65 : 1.0;

  const zhStudio = resolveEffectiveSpeechParams('zh', options.speed ?? 'normal', {
    voiceURI: options.voiceURI,
    persona: options.persona,
    speedMultiplier: options.speedMultiplier,
  });
  const effectiveZhPitch = options.pitch ?? zhStudio.pitch;
  const effectiveZhVoiceURI = zhStudio.voiceURI || options.voiceURI;
  const effectiveZhRate = options.speed === 'slow' ? Math.min(nativeRate, zhStudio.rate) : zhStudio.rate;

  let started = false;
  const notifyStart = () => {
    if (!started && token === activePlaybackToken) {
      started = true;
      options.onStart?.();
    }
  };

  const notifyEndIfCurrent = () => {
    if (token === activePlaybackToken) {
      options.onEnd?.();
    }
  };

  let success = false;

  if (engine === 'online') {
    success = await tryOnlineAudioTTS(text, audioRate, token, notifyStart);
    if (!success && token === activePlaybackToken) {
      success = await tryCapacitorTTS(text, nativeRate, token, notifyStart);
    }
    if (!success && token === activePlaybackToken) {
      success = await tryWebSpeechTTS(
        text,
        effectiveZhRate,
        effectiveZhVoiceURI,
        token,
        notifyStart,
        effectiveZhPitch
      );
    }
  } else if (engine === 'offline') {
    success = await tryCapacitorTTS(text, nativeRate, token, notifyStart);
    if (!success && token === activePlaybackToken) {
      success = await tryWebSpeechTTS(
        text,
        effectiveZhRate,
        effectiveZhVoiceURI,
        token,
        notifyStart,
        effectiveZhPitch
      );
    }
  } else {
    // 'auto' (Recommended): Layer 1 Native -> Layer 2 Fixed Web Speech -> Layer 3 Free Audio Fallback
    success = await tryCapacitorTTS(text, nativeRate, token, notifyStart);
    if (!success && token === activePlaybackToken) {
      success = await tryWebSpeechTTS(
        text,
        effectiveZhRate,
        effectiveZhVoiceURI,
        token,
        notifyStart,
        effectiveZhPitch
      );
    }
    if (!success && token === activePlaybackToken) {
      success = await tryOnlineAudioTTS(text, audioRate, token, notifyStart);
    }
  }

  if (token !== activePlaybackToken) {
    return;
  }

  if (success) {
    notifyEndIfCurrent();
    return;
  }

  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (offline) {
    options.onError?.(
      'Offline & no Chinese voice found — install Google TTS Chinese (zh-CN) voice in device Settings.'
    );
  } else if (engine === 'offline') {
    options.onError?.(
      'No offline Chinese voice installed. Switch Audio Engine to Auto (Recommended) or install Google TTS Chinese voice.'
    );
  } else {
    options.onError?.(
      'Audio playback blocked or offline. Tap speaker again or install Google TTS zh-CN voice.'
    );
  }
}

export function speakChinese(text: string, options: SpeakOptions = {}): boolean {
  const clean = text.trim();
  if (!clean) {
    return false;
  }

  stopSpeaking();
  const token = activePlaybackToken;

  void runHybridSpeech(clean, options, token);
  return true;
}

async function tryEnglishSpeech(
  text: string,
  rate: number,
  token: number
): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop().catch(() => {});
      if (token !== activePlaybackToken) return true;
      await TextToSpeech.speak({
        text,
        lang: 'en-US',
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
      return true;
    } catch {
      // Fall through to Web Speech API
    }
  }

  if (!isWebSpeechSupported()) return false;

  const allVoices = await waitForVoicesReady(500);
  if (token !== activePlaybackToken) return true;

  const enVoices = allVoices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const bestVoice =
    enVoices.find((v) => v.lang.toLowerCase() === 'en-us') ?? enVoices[0];

  const synth = window.speechSynthesis;
  try {
    synth.cancel();
  } catch {
    // ignore
  }
  await sleep(50);
  if (token !== activePlaybackToken) return true;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let started = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      resolve(ok);
    };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;
    if (bestVoice) utterance.voice = bestVoice;

    const watchdog = setTimeout(() => {
      if (!started) {
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        finish(false);
      }
    }, 1800);

    utterance.onstart = () => {
      started = true;
      clearTimeout(watchdog);
    };
    utterance.onend = () => finish(true);
    utterance.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') finish(true);
      else finish(false);
    };

    try {
      synth.speak(utterance);
    } catch {
      finish(false);
    }
  });
}

/**
 * Awaits speaking either an English teacher explanation segment ('en-US') or a Mandarin example
 * ('zh-CN') at a custom playback rate (0.75x - 1.5x) for the Grammar Podcast Player.
 */
export async function speakPodcastSegment(
  text: string,
  lang: 'en-US' | 'zh-CN',
  rate = 1.0
): Promise<{ cancelled: boolean; ok: boolean }> {
  const clean = text.trim();
  if (!clean) return { cancelled: false, ok: true };

  stopSpeaking();
  const token = activePlaybackToken;

  let ok = false;
  if (lang === 'en-US') {
    ok = await tryEnglishSpeech(clean, rate, token);
  } else {
    const settings = loadSettings();
    const engine: TTSEnginePreference = settings.ttsEngine ?? 'auto';
    const noop = () => {};

    if (engine === 'online') {
      ok = await tryOnlineAudioTTS(clean, rate, token, noop);
      if (!ok && token === activePlaybackToken) {
        ok = await tryCapacitorTTS(clean, rate, token, noop);
      }
      if (!ok && token === activePlaybackToken) {
        ok = await tryWebSpeechTTS(clean, rate, settings.ttsVoiceURI, token, noop);
      }
    } else if (engine === 'offline') {
      ok = await tryCapacitorTTS(clean, rate, token, noop);
      if (!ok && token === activePlaybackToken) {
        ok = await tryWebSpeechTTS(clean, rate, settings.ttsVoiceURI, token, noop);
      }
    } else {
      ok = await tryCapacitorTTS(clean, rate, token, noop);
      if (!ok && token === activePlaybackToken) {
        ok = await tryWebSpeechTTS(clean, rate, settings.ttsVoiceURI, token, noop);
      }
      if (!ok && token === activePlaybackToken) {
        ok = await tryOnlineAudioTTS(clean, rate, token, noop);
      }
    }
  }

  return {
    cancelled: token !== activePlaybackToken,
    ok,
  };
}


/**
 * Multi-language speech helper supporting Chinese (zh-CN), English (en-US),
 * Persian (fa-IR), and future packs (fr-FR, de-DE). Delegates Chinese to speakChinese().
 */
export async function speakText(
  text: string,
  lang: string = 'zh-CN',
  options: SpeakOptions = {}
): Promise<boolean> {
  const clean = text.trim();
  if (!clean) return false;

  const studio = resolveEffectiveSpeechParams(lang, options.speed ?? 'normal', {
    voiceURI: options.voiceURI,
    persona: options.persona,
    speedMultiplier: options.speedMultiplier,
  });
  const effectivePitch = options.pitch ?? studio.pitch;
  const effectiveRate = studio.rate;

  if (/^(zh|cmn)/i.test(lang)) {
    return speakChinese(clean, {
      ...options,
      voiceURI: studio.voiceURI || options.voiceURI,
      pitch: effectivePitch,
      persona: studio.persona,
      speedMultiplier: options.speedMultiplier,
    });
  }

  stopSpeaking();
  const token = activePlaybackToken;

  // Optional custom neural audio proxy (blank by default — 100% local when unset)
  if (studio.customProxyUrl && typeof Audio !== 'undefined') {
    const proxyUrl = buildCustomProxyAudioUrl(studio.customProxyUrl, clean, lang, effectiveRate);
    if (proxyUrl) {
      const proxyOk = await new Promise<boolean>((resolve) => {
        try {
          const audio = new Audio(proxyUrl);
          activeAudioEl = audio;
          let done = false;
          const finish = (ok: boolean) => {
            if (done) return;
            done = true;
            if (activeAudioEl === audio) activeAudioEl = null;
            resolve(ok);
          };
          audio.onplaying = () => {
            if (token === activePlaybackToken) options.onStart?.();
          };
          audio.onended = () => {
            if (token === activePlaybackToken) options.onEnd?.();
            finish(true);
          };
          audio.onerror = () => finish(false);
          void audio.play().catch(() => finish(false));
        } catch {
          resolve(false);
        }
      });
      if (proxyOk || token !== activePlaybackToken) return proxyOk;
    }
  }

  if (Capacitor.isNativePlatform()) {
    try {
      options.onStart?.();
      await TextToSpeech.speak({
        text: clean,
        lang,
        rate: effectiveRate,
        pitch: effectivePitch,
        volume: 1.0,
        category: 'ambient',
      });
      options.onEnd?.();
      return true;
    } catch {
      // Fallback to browser Web Speech below
    }
  }

  if (!isWebSpeechSupported()) {
    options.onError?.('Speech synthesis not supported on this device');
    return false;
  }

  const allVoices = await waitForVoicesReady(500);
  if (token !== activePlaybackToken) return true;

  const ranked = getRankedVoicesForLang(lang, allVoices);
  const selected = studio.voiceURI
    ? allVoices.find((v) => v.voiceURI === studio.voiceURI)
    : undefined;
  const matched = selected ?? ranked[0]?.voice;

  return new Promise<boolean>((resolve) => {
    try {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel race
      }
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = matched?.lang ?? lang;
      if (matched) utter.voice = matched;
      utter.rate = effectiveRate;
      utter.pitch = effectivePitch;
      utter.onstart = () => options.onStart?.();
      utter.onend = () => {
        options.onEnd?.();
        resolve(true);
      };
      utter.onerror = () => {
        options.onEnd?.();
        options.onError?.('Could not play audio for this language');
        resolve(false);
      };
      window.speechSynthesis.speak(utter);
    } catch {
      options.onError?.('Audio playback failed');
      resolve(false);
    }
  });
}
