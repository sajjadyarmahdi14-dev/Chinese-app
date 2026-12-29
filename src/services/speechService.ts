import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { stopSpeaking } from './ttsService';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstanceLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Capacitor.isNativePlatform() || getSpeechRecognitionCtor() !== null;
}

export interface SpeechSessionHandle {
  stop: () => void;
}

export interface SpeechCheckCallbacks {
  onInterim?: (transcript: string) => void;
  onResult: (transcript: string, confidence: number) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface SpeechLanguageMeta {
  locale: string;
  label: string;
  isZh: boolean;
  packHint: string;
  typeFallback: string;
}

function getSpeechLanguageMeta(lang?: string): SpeechLanguageMeta {
  const clean = (lang || 'zh-CN').toLowerCase();
  if (clean.startsWith('fr')) {
    return {
      locale: 'fr-FR',
      label: 'French',
      isZh: false,
      packHint: 'French (France)',
      typeFallback: 'type your French reply below',
    };
  }
  if (clean.startsWith('de')) {
    return {
      locale: 'de-DE',
      label: 'German',
      isZh: false,
      packHint: 'German (Germany)',
      typeFallback: 'type your German reply below',
    };
  }
  if (clean.startsWith('fa') || clean.startsWith('prs')) {
    return {
      locale: 'fa-IR',
      label: 'Persian',
      isZh: false,
      packHint: 'Persian (Iran)',
      typeFallback: 'type your Persian reply below',
    };
  }
  if (clean.startsWith('en')) {
    return {
      locale: 'en-US',
      label: 'English',
      isZh: false,
      packHint: 'English (US)',
      typeFallback: 'type your English reply below',
    };
  }
  return {
    locale: 'zh-CN',
    label: 'Mandarin',
    isZh: true,
    packHint: 'Chinese (China)',
    typeFallback: 'type Pinyin/Hanzi below',
  };
}

function pickBestTranscriptForLang(matches: string[], language = 'zh-CN'): string {
  const cleaned = matches.map((m) => m.trim()).filter(Boolean);
  if (cleaned.length === 0) return '';
  if (getSpeechLanguageMeta(language).isZh) {
    return cleaned.find((m) => /[\u4e00-\u9fff]/.test(m)) ?? cleaned[0];
  }
  return cleaned[0];
}

function pickBestFromWebResults(
  results: ArrayLike<SpeechRecognitionResultLike>,
  language = 'zh-CN'
): { transcript: string; confidence: number; isFinal: boolean } {
  const isZh = getSpeechLanguageMeta(language).isZh;
  if (!results || results.length === 0) {
    return { transcript: '', confidence: 0, isFinal: false };
  }

  let anyFinal = false;
  const cjkSegments: string[] = [];
  const fallbackSegments: string[] = [];
  let confSum = 0;
  let confCount = 0;

  for (let i = 0; i < results.length; i += 1) {
    const res = results[i];
    if (!res || res.length === 0) continue;
    if (res.isFinal) anyFinal = true;

    let bestAlt = res[0];
    let bestHasCjk = Boolean(bestAlt?.transcript && /[\u4e00-\u9fff]/.test(bestAlt.transcript));

    for (let j = 1; j < res.length; j += 1) {
      const alt = res[j];
      if (!alt?.transcript) continue;
      const altHasCjk = isZh && /[\u4e00-\u9fff]/.test(alt.transcript);
      if (isZh && altHasCjk && !bestHasCjk) {
        bestAlt = alt;
        bestHasCjk = true;
      } else if (altHasCjk === bestHasCjk && (alt.confidence ?? 0) > (bestAlt?.confidence ?? 0)) {
        bestAlt = alt;
      }
    }

    const txt = bestAlt?.transcript?.trim() ?? '';
    if (!txt) continue;
    if (bestHasCjk) {
      cjkSegments.push(txt);
    }
    fallbackSegments.push(txt);
    if (typeof bestAlt.confidence === 'number' && bestAlt.confidence > 0) {
      confSum += bestAlt.confidence;
      confCount += 1;
    }
  }

  const chosen = isZh && cjkSegments.length > 0 ? cjkSegments.join('') : fallbackSegments.join(' ');
  const avgConfidence = confCount > 0 ? confSum / confCount : 0;
  return { transcript: chosen.trim(), confidence: avgConfidence, isFinal: anyFinal };
}

function mapNativeSpeechError(rawError: unknown, language = 'zh-CN'): string {
  const meta = getSpeechLanguageMeta(language);
  const msg = rawError instanceof Error ? rawError.message : String(rawError ?? '');
  const low = msg.toLowerCase();
  if (low.includes('permission')) {
    return 'Microphone permission denied. Please allow Microphone access for jellyling in Android Settings.';
  }
  if (low.includes('not available') || low.includes('unavailable')) {
    return 'Native speech recognition is unavailable on this device. Install or enable Google Speech Services.';
  }
  if (low.includes('network')) {
    return `Speech recognition needs internet or an offline ${meta.packHint} pack in Google Speech Services. You can also ${meta.typeFallback}.`;
  }
  if (low.includes('no match') || low.includes('no speech') || low.includes("didn't understand")) {
    return `No ${meta.label} speech detected. Wait a beat after tapping, speak clearly, or ${meta.typeFallback}.`;
  }
  if (low.includes('busy')) {
    return 'Microphone speech service is busy. Wait a moment and try again.';
  }
  if (low.includes('language')) {
    return `${meta.label} (${meta.locale}) speech pack is missing on this device. Add ${meta.packHint} in Google Speech Services settings.`;
  }
  return msg ? `Speech recognition error: ${msg}` : 'Could not start microphone recognition.';
}

function startNativeMandarinSpeechCheck(callbacks: SpeechCheckCallbacks, language = 'zh-CN'): SpeechSessionHandle {
  // Always stop active TTS first so Android audio focus does not block or echo into the mic.
  stopSpeaking();

  let finished = false;
  let stoppedByUser = false;
  let speechEnded = false;
  let latestMatches: string[] = [];
  let partialListener: PluginListenerHandle | null = null;
  let stateListener: PluginListenerHandle | null = null;
  let finalizeTimer: ReturnType<typeof setTimeout> | null = null;
  let maxListenTimer: ReturnType<typeof setTimeout> | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;

  const cleanup = () => {
    if (finalizeTimer) {
      clearTimeout(finalizeTimer);
      finalizeTimer = null;
    }
    if (maxListenTimer) {
      clearTimeout(maxListenTimer);
      maxListenTimer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (partialListener) {
      void partialListener.remove().catch(() => {});
      partialListener = null;
    }
    if (stateListener) {
      void stateListener.remove().catch(() => {});
      stateListener = null;
    }
  };

  const finishWithError = (message: string) => {
    if (finished) return;
    finished = true;
    cleanup();
    callbacks.onError(message);
    callbacks.onEnd();
  };

  const deliverFinal = () => {
    if (finished) return;
    finished = true;
    cleanup();
    const transcript = pickBestTranscriptForLang(latestMatches, language);
    if (transcript) {
      callbacks.onResult(transcript, 0.9);
    } else if (!stoppedByUser) {
      callbacks.onError(
        `No ${getSpeechLanguageMeta(language).label} speech detected. Speak clearly after tapping, or use the Type / Self-Check fallback.`
      );
    }
    callbacks.onEnd();
  };

  void (async () => {
    try {
      let permStatus = await SpeechRecognition.checkPermissions();
      if (permStatus.speechRecognition !== 'granted') {
        permStatus = await SpeechRecognition.requestPermissions();
      }
      if (stoppedByUser || finished) {
        if (!finished) {
          finished = true;
          cleanup();
          callbacks.onEnd();
        }
        return;
      }
      if (permStatus.speechRecognition !== 'granted') {
        finishWithError(
          'Microphone permission denied. Please allow Microphone access for jellyling in Android Settings.'
        );
        return;
      }

      const { available } = await SpeechRecognition.available();
      if (!available) {
        finishWithError(
          'Native speech recognition is unavailable on this device. Install or enable Google Speech Services.'
        );
        return;
      }
      if (stoppedByUser || finished) {
        if (!finished) {
          finished = true;
          cleanup();
          callbacks.onEnd();
        }
        return;
      }

      partialListener = await SpeechRecognition.addListener('partialResults', (data) => {
        if (finished) return;
        const matches = (data.matches ?? []).map((m) => m.trim()).filter(Boolean);
        if (matches.length > 0) {
          latestMatches = matches;
          const live = pickBestTranscriptForLang(matches, language);
          if (live) {
            callbacks.onInterim?.(live);
          }
          if (speechEnded) {
            deliverFinal();
          }
        }
      });

      stateListener = await SpeechRecognition.addListener('listeningState', (data) => {
        if (finished) return;
        if (data.status === 'stopped') {
          speechEnded = true;
          if (finalizeTimer) clearTimeout(finalizeTimer);
          finalizeTimer = setTimeout(() => {
            deliverFinal();
          }, 700);
        }
      });

      // Give Android AudioManager a brief moment after cancelling TTS
      await sleep(120);
      if (stoppedByUser || finished) {
        if (!finished) {
          finished = true;
          cleanup();
          callbacks.onEnd();
        }
        return;
      }

      await SpeechRecognition.start({
        language,
        maxResults: 5,
        partialResults: true,
        popup: false,
      });

      const startedAt = Date.now();
      pollTimer = setInterval(() => {
        if (finished || speechEnded) return;
        if (Date.now() - startedAt < 1400) return;
        void SpeechRecognition.isListening()
          .then(({ listening }) => {
            if (!listening && !finished && !speechEnded) {
              speechEnded = true;
              if (finalizeTimer) clearTimeout(finalizeTimer);
              finalizeTimer = setTimeout(() => {
                deliverFinal();
              }, 450);
            }
          })
          .catch(() => {});
      }, 500);

      maxListenTimer = setTimeout(() => {
        if (!finished) {
          speechEnded = true;
          void SpeechRecognition.stop().catch(() => {});
          deliverFinal();
        }
      }, 15000);
    } catch (err) {
      finishWithError(mapNativeSpeechError(err, language));
    }
  })();

  return {
    stop: () => {
      if (finished) return;
      stoppedByUser = true;
      speechEnded = true;
      void SpeechRecognition.stop().catch(() => {});
      if (finalizeTimer) clearTimeout(finalizeTimer);
      finalizeTimer = setTimeout(() => {
        deliverFinal();
      }, 650);
    },
  };
}

async function ensureWebMicrophonePermission(): Promise<'granted' | 'denied' | 'not-found' | 'unknown'> {
  if (typeof navigator === 'undefined') return 'unknown';

  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      if (status.state === 'granted') return 'granted';
      if (status.state === 'denied') return 'denied';
    }
  } catch {
    // Some browsers do not support querying 'microphone'; fall through to getUserMedia.
  }

  if (!navigator.mediaDevices?.getUserMedia) return 'unknown';

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    // Brief pause so Android Chromium releases the microphone hardware before SpeechRecognition starts
    await sleep(120);
    return 'granted';
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
      return 'denied';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'not-found';
    }
    return 'unknown';
  }
}

function mapWebSpeechError(code: string, language = 'zh-CN'): string {
  const meta = getSpeechLanguageMeta(language);
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission denied. Allow microphone access in your browser site settings and try again.';
    case 'audio-capture':
      return 'No microphone could be captured. Check that no other app is using your mic.';
    case 'no-speech':
      return `No ${meta.label} speech detected. Tap the mic, speak clearly right away, or use the Type / Self-Check fallback.`;
    case 'network':
      return `Browser speech recognition needs internet access (Google/Apple cloud engine). You can ${meta.typeFallback} offline.`;
    case 'language-not-supported':
      return `${meta.label} (${meta.locale}) recognition is not supported by this browser. Try Chrome or use the Type / Self-Check fallback.`;
    case 'aborted':
      return 'Listening stopped before speech finished. Tap the mic to try again.';
    default:
      return `Speech recognition error (${code}). Try again or use the Type / Self-Check fallback.`;
  }
}

function startWebMandarinSpeechCheck(callbacks: SpeechCheckCallbacks, initialLang = 'zh-CN'): SpeechSessionHandle | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      'Speech recognition is not supported in this browser. Try Chrome/Edge or use the Type / Self-Check fallback.'
    );
    callbacks.onEnd();
    return null;
  }

  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    callbacks.onError(
      'Microphone access requires HTTPS (secure context). Open jellyling over https:// or localhost.'
    );
    callbacks.onEnd();
    return null;
  }

  // Stop any playing TTS so the mic never hears Bao instead of the learner
  stopSpeaking();

  let finished = false;
  let stoppedByUser = false;
  let deliveredResult = false;
  let lastInterim = '';
  let lastConfidence = 0;
  let langFallbackUsed = false;
  let recognition: SpeechRecognitionInstanceLike | null = null;
  let safetyTimer: ReturnType<typeof setTimeout> | null = null;

  const clearSafety = () => {
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
  };

  const finish = () => {
    if (!finished) {
      finished = true;
      clearSafety();
      callbacks.onEnd();
    }
  };

  const startSession = (lang: string) => {
    if (stoppedByUser || finished) {
      finish();
      return;
    }

    const rec = new Ctor();
    recognition = rec;
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 5;

    rec.onresult = (event) => {
      if (finished) return;
      const best = pickBestFromWebResults(event.results, lang);
      if (!best.transcript) return;

      lastInterim = best.transcript;
      if (best.confidence > 0) {
        lastConfidence = best.confidence;
      }

      if (best.isFinal) {
        deliveredResult = true;
        callbacks.onResult(best.transcript, lastConfidence);
      } else {
        callbacks.onInterim?.(best.transcript);
      }
    };

    rec.onerror = (event) => {
      if (finished) return;
      const code = event.error;

      // Retry once with cmn-Hans-CN if zh-CN is rejected
      if (code === 'language-not-supported' && !langFallbackUsed && /^(zh|cmn)/i.test(lang)) {
        langFallbackUsed = true;
        try {
          rec.abort();
        } catch {
          // ignore
        }
        startSession('cmn-Hans-CN');
        return;
      }

      // If the user stopped manually after speaking interim text, deliver it instead of an error
      if (stoppedByUser && code === 'aborted' && lastInterim) {
        if (!deliveredResult) {
          deliveredResult = true;
          callbacks.onResult(lastInterim, lastConfidence);
        }
        finish();
        return;
      }

      callbacks.onError(mapWebSpeechError(code, lang));
      finish();
    };

    rec.onend = () => {
      if (finished) return;
      // Some mobile browsers emit interim results then end without setting isFinal=true
      if (!deliveredResult && lastInterim) {
        deliveredResult = true;
        callbacks.onResult(lastInterim, lastConfidence);
      }
      finish();
    };

    safetyTimer = setTimeout(() => {
      if (!finished) {
        try {
          rec.stop();
        } catch {
          finish();
        }
      }
    }, 15000);

    try {
      rec.start();
    } catch {
      callbacks.onError('Could not start microphone recognition. Tap the mic to try again.');
      finish();
    }
  };

  void (async () => {
    const perm = await ensureWebMicrophonePermission();
    if (stoppedByUser || finished) {
      finish();
      return;
    }
    if (perm === 'denied') {
      callbacks.onError(
        'Microphone permission denied. Allow microphone access in your browser site settings and try again.'
      );
      finish();
      return;
    }
    if (perm === 'not-found') {
      callbacks.onError('No microphone detected on this device.');
      finish();
      return;
    }

    startSession(initialLang);
  })();

  return {
    stop: () => {
      stoppedByUser = true;
      clearSafety();
      try {
        if (recognition) {
          recognition.stop();
        } else {
          finish();
        }
      } catch {
        finish();
      }
    },
  };
}

export function resolveSpeechLocale(targetLang: string): string {
  const clean = (targetLang || '').trim().toLowerCase();
  if (!clean) return 'en-US';
  if (clean === 'zh' || clean.startsWith('zh-') || clean.startsWith('cmn')) return 'zh-CN';
  if (clean === 'en' || clean.startsWith('en-')) return 'en-US';
  if (clean === 'de' || clean.startsWith('de-')) return 'de-DE';
  if (clean === 'fr' || clean.startsWith('fr-')) return 'fr-FR';
  if (clean === 'fa' || clean.startsWith('fa-')) return 'fa-IR';
  if (/^[a-z]{2}-[a-z]{2}$/i.test(clean)) return targetLang;
  return 'en-US';
}

export interface MultiLangSpeechCheckOptions extends SpeechCheckCallbacks {
  lang?: string;
}

/**
 * Dynamic multi-language speech recognition starter supporting zh-CN, en-US,
 * de-DE, fr-FR, and fa-IR on both Capacitor native and Web Speech APIs.
 */
export function startSpeechCheck(
  options: MultiLangSpeechCheckOptions
): SpeechSessionHandle | null {
  const locale = resolveSpeechLocale(options.lang ?? 'zh-CN');
  if (Capacitor.isNativePlatform()) {
    return startNativeMandarinSpeechCheck(options, locale);
  }
  return startWebMandarinSpeechCheck(options, locale);
}

/** Backwards-compatible Mandarin wrapper. */
export function startMandarinSpeechCheck(callbacks: SpeechCheckCallbacks): SpeechSessionHandle | null {
  return startSpeechCheck({ ...callbacks, lang: 'zh-CN' });
}

function normalizeForSpeechCompare(text: string, locale: string): string {
  let out = (text || '').trim().toLowerCase();
  if (!out) return '';

  if (/^fa/i.test(locale)) {
    out = out
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[ً-ٰٟ]/g, '') // Arabic/Persian diacritics
      .replace(/‌/g, ' ') // ZWNJ to space
      .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  } else if (/^de/i.test(locale)) {
    out = out.replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}\s]/gu, ' ');
  } else if (/^fr/i.test(locale)) {
    out = out
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '') // forgiving French accent matching
      .replace(/[’']/g, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  } else {
    // English & general Latin
    out = out
      .replace(/[’']/g, '') // contraction-safe (e.g. don't == dont)
      .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  }

  return out.replace(/\s+/g, ' ').trim();
}

export interface EvaluateSpeechParams {
  spokenText: string;
  expectedText: string;
  lang: string;
  expectedPinyin?: string;
}

/**
 * Multi-language spoken/typed transcript evaluator with smart per-language
 * normalization. Delegates Chinese ('zh'/'cmn') cleanly to evaluateMandarinSpeech.
 */
export function evaluateSpeech(params: EvaluateSpeechParams): SpeechEvaluationResult {
  const locale = resolveSpeechLocale(params.lang);
  if (/^(zh|cmn)/i.test(locale)) {
    return evaluateMandarinSpeech(
      params.spokenText,
      params.expectedText,
      params.expectedPinyin
    );
  }

  const spokenNorm = normalizeForSpeechCompare(params.spokenText, locale);
  const expectedNorm = normalizeForSpeechCompare(params.expectedText, locale);
  if (!spokenNorm || !expectedNorm) {
    return {
      matched: false,
      score: 0,
      matchedBy: 'none',
      normalizedHeard: spokenNorm,
      normalizedExpected: expectedNorm,
      feedback: 'No speech detected. Try again!',
    };
  }

  if (spokenNorm === expectedNorm) {
    return {
      matched: true,
      score: 1,
      matchedBy: 'exact',
      normalizedHeard: spokenNorm,
      normalizedExpected: expectedNorm,
      feedback: 'Exact match!',
    };
  }

  const expectedTokens = expectedNorm.split(' ').filter(Boolean);
  const spokenTokens = new Set(spokenNorm.split(' ').filter(Boolean));
  const overlap = expectedTokens.filter((t) => spokenTokens.has(t)).length;
  const ratio = expectedTokens.length > 0 ? overlap / expectedTokens.length : 0;
  const matched =
    ratio >= 0.65 ||
    spokenNorm.includes(expectedNorm) ||
    (expectedNorm.length >= 4 && expectedNorm.includes(spokenNorm) && spokenNorm.length >= expectedNorm.length * 0.65);

  return {
    matched,
    score: matched ? Math.max(ratio, 0.72) : ratio,
    matchedBy: matched ? 'partial' : 'none',
    normalizedHeard: spokenNorm,
    normalizedExpected: expectedNorm,
    feedback: matched ? 'Great pronunciation!' : 'Close — try once more!',
  };
}

// Common ASR homophone equivalence groups in everyday HSK Mandarin speech recognition
const HOMOPHONE_GROUPS: string[] = [
  '他她它',
  '的得地',
  '在再',
  '那哪',
  '做作',
  '是事',
  '有友',
  '一已以',
  '不部',
  '么吗嘛',
  '呢呐',
  '和喝合',
  '你泥拟',
  '好号',
  '谢泄',
  '请清',
  '哪呐',
  '两俩',
  '五午舞',
  '九久酒',
  '十时石',
  '四是似',
  '六溜',
  '七气期',
  '八吧爸',
];

const CHAR_TO_HOMOPHONE_GROUP = new Map<string, string>();
for (const group of HOMOPHONE_GROUPS) {
  for (const ch of group) {
    CHAR_TO_HOMOPHONE_GROUP.set(ch, group);
  }
}

function areCharsHomophoneEquivalent(a: string, b: string): boolean {
  if (a === b) return true;
  const gA = CHAR_TO_HOMOPHONE_GROUP.get(a);
  return Boolean(gA && gA === CHAR_TO_HOMOPHONE_GROUP.get(b));
}

function stripPunctAndSpaces(s: string): string {
  return s
    .replace(/[\s，。！？、,.!?；;：“”"'‘’（）()·—\-]/g, '')
    .toLowerCase()
    .trim();
}

function stripToneMarksSimple(input: string): string {
  return input
    .toLowerCase()
    .replace(/[üǖǘǚǜ]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function extractCjkChars(s: string): string[] {
  return s.match(/[\u4e00-\u9fff]/g) ?? [];
}

export interface SpeechEvaluationResult {
  matched: boolean;
  score: number; // 0..1
  matchedBy: 'exact' | 'homophone' | 'pinyin' | 'partial' | 'none';
  normalizedHeard: string;
  normalizedExpected: string;
  feedback: string;
}

/**
 * Smart, forgiving Mandarin speech & typed-reply evaluator.
 * Handles punctuation, common ASR homophones (他/她/它, 在/再, 的/得/地),
 * partial recognition, and Pinyin input fallback.
 */
export function evaluateMandarinSpeech(
  transcript: string,
  expectedHanzi: string,
  expectedPinyin?: string
): SpeechEvaluationResult {
  const got = stripPunctAndSpaces(transcript);
  const exp = stripPunctAndSpaces(expectedHanzi);
  const gotPinyin = stripToneMarksSimple(transcript);
  const expPinyin = expectedPinyin ? stripToneMarksSimple(expectedPinyin) : '';

  if (!got && !gotPinyin) {
    return {
      matched: false,
      score: 0,
      matchedBy: 'none',
      normalizedHeard: got,
      normalizedExpected: exp,
      feedback: 'No Mandarin speech or Pinyin detected yet.',
    };
  }

  // 1. Exact Hanzi or direct containment
  if (exp && got && (got === exp || got.includes(exp) || (got.length >= 2 && exp.includes(got) && got.length >= Math.ceil(exp.length * 0.7)))) {
    return {
      matched: true,
      score: got === exp ? 1 : 0.92,
      matchedBy: 'exact',
      normalizedHeard: got,
      normalizedExpected: exp,
      feedback: got === exp ? 'Spot-on Mandarin! 太棒了!' : 'Great match! Clear pronunciation.',
    };
  }

  // 2. Pinyin fallback match (for typed Pinyin or Latin ASR output)
  if (expPinyin && gotPinyin) {
    if (
      gotPinyin === expPinyin ||
      (gotPinyin.length >= 3 && (gotPinyin.includes(expPinyin) || expPinyin.includes(gotPinyin) && gotPinyin.length >= Math.ceil(expPinyin.length * 0.75)))
    ) {
      return {
        matched: true,
        score: gotPinyin === expPinyin ? 1 : 0.88,
        matchedBy: 'pinyin',
        normalizedHeard: gotPinyin,
        normalizedExpected: expPinyin,
        feedback: 'Nice Pinyin match! Keep practicing the tones aloud.',
      };
    }
  }

  // 3. Homophone-tolerant character-by-character match
  const gotChars = extractCjkChars(got);
  const expChars = extractCjkChars(exp);
  if (gotChars.length > 0 && expChars.length > 0) {
    let matchedCount = 0;
    const used = new Array<boolean>(gotChars.length).fill(false);

    for (const expCh of expChars) {
      const hitIdx = gotChars.findIndex(
        (gCh, idx) => !used[idx] && areCharsHomophoneEquivalent(gCh, expCh)
      );
      if (hitIdx !== -1) {
        used[hitIdx] = true;
        matchedCount += 1;
      }
    }

    const score = Number((matchedCount / expChars.length).toFixed(2));
    if (score === 1) {
      return {
        matched: true,
        score: 0.95,
        matchedBy: 'homophone',
        normalizedHeard: got,
        normalizedExpected: exp,
        feedback: 'Sounded right! (Speech recognition picked a homophone character.)',
      };
    }
    if (score >= 0.65) {
      return {
        matched: true,
        score,
        matchedBy: 'partial',
        normalizedHeard: got,
        normalizedExpected: exp,
        feedback: `Good try (${Math.round(score * 100)}% match)! Listen once more for even clearer tones.`,
      };
    }
    return {
      matched: false,
      score,
      matchedBy: 'none',
      normalizedHeard: got,
      normalizedExpected: exp,
      feedback: `Close (${Math.round(score * 100)}% match). Tap the 🐢 turtle to hear it slowly, then try again.`,
    };
  }

  return {
    matched: false,
    score: 0,
    matchedBy: 'none',
    normalizedHeard: got || gotPinyin,
    normalizedExpected: exp,
    feedback: 'Not quite a match — tap the 🐢 turtle button and try again.',
  };
}

export function compareMandarinTranscript(transcript: string, expectedHanzi: string): boolean {
  return evaluateMandarinSpeech(transcript, expectedHanzi).matched;
}

export interface ReplyMatchCandidate {
  id: string;
  hanzi: string;
  pinyin: string;
  acceptedKeywords?: string[];
}

export interface ReplyMatchResult<T extends ReplyMatchCandidate> {
  option: T;
  score: number;
  matchedBy: 'exact' | 'keyword' | 'fuzzy';
}

/**
 * Forgiving matcher for Mandarin voice transcripts & typed Pinyin/Hanzi replies.
 * Handles SpeechRecognition homophone noise, partial answers, and toneless Pinyin input.
 */
export function matchMandarinReply<T extends ReplyMatchCandidate>(
  rawInput: string,
  candidates: T[]
): ReplyMatchResult<T> | null {
  const cleanInput = stripPunctAndSpaces(rawInput);
  const pinyinInput = stripToneMarksSimple(rawInput);
  const inputChars = extractCjkChars(cleanInput);
  const inputCharSet = new Set(inputChars);

  if (!cleanInput && !pinyinInput) return null;

  let best: ReplyMatchResult<T> | null = null;

  for (const opt of candidates) {
    const cleanOpt = stripPunctAndSpaces(opt.hanzi);
    const optPinyin = stripToneMarksSimple(opt.pinyin);

    // 1. Exact Hanzi or exact stripped Pinyin match
    if (
      (cleanOpt && cleanInput === cleanOpt) ||
      (optPinyin && pinyinInput && pinyinInput === optPinyin)
    ) {
      return { option: opt, score: 1.0, matchedBy: 'exact' };
    }

    let score = 0;
    let matchedBy: 'exact' | 'keyword' | 'fuzzy' = 'fuzzy';

    // 2. Direct substring match
    if (cleanOpt && cleanInput.length >= 2 && (cleanOpt.includes(cleanInput) || cleanInput.includes(cleanOpt))) {
      score = Math.max(score, 0.88);
      matchedBy = 'exact';
    } else if (
      optPinyin &&
      pinyinInput.length >= 4 &&
      (optPinyin.includes(pinyinInput) || pinyinInput.includes(optPinyin))
    ) {
      score = Math.max(score, 0.84);
      matchedBy = 'keyword';
    }

    // 3. Keyword overlap (both Hanzi keywords & stripped Pinyin keywords)
    const keywords = opt.acceptedKeywords ?? [];
    if (keywords.length > 0) {
      let kwHits = 0;
      for (const kw of keywords) {
        const isAscii = /^[a-z0-9\s]+$/i.test(kw);
        if (isAscii) {
          const kClean = stripToneMarksSimple(kw);
          if (kClean && pinyinInput.includes(kClean)) {
            kwHits += 1;
          }
        } else if (cleanInput.includes(stripPunctAndSpaces(kw))) {
          kwHits += 1;
        }
      }
      if (kwHits > 0) {
        const kwScore = Math.min(0.92, 0.52 + kwHits * 0.16);
        if (kwScore > score) {
          score = kwScore;
          matchedBy = 'keyword';
        }
      }
    }

    // 4. Forgiving CJK character overlap ratio
    const optChars = extractCjkChars(cleanOpt);
    if (inputCharSet.size > 0 && optChars.length > 0) {
      let overlap = 0;
      for (const ch of optChars) {
        if (inputCharSet.has(ch)) overlap += 1;
      }
      const coverageFromInput = overlap / inputChars.length;
      const coverageFromOpt = overlap / optChars.length;
      const charScore = coverageFromInput * 0.55 + coverageFromOpt * 0.45;
      if (charScore > score) {
        score = charScore;
        matchedBy = 'fuzzy';
      }
    }

    if (score >= 0.35 && (!best || score > best.score)) {
      best = { option: opt, score, matchedBy };
    }
  }

  return best;
}
