import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike extends Event {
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
  onResult: (transcript: string, confidence: number) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

function pickBestMandarinTranscript(matches: string[]): string {
  const cleaned = matches.map((m) => m.trim()).filter(Boolean);
  if (cleaned.length === 0) return '';
  return cleaned.find((m) => /[\u4e00-\u9fff]/.test(m)) ?? cleaned[0];
}

function mapNativeSpeechError(rawError: unknown): string {
  const msg = rawError instanceof Error ? rawError.message : String(rawError ?? '');
  const low = msg.toLowerCase();
  if (low.includes('permission')) {
    return 'Microphone permission denied. Please allow Microphone access for HanziPath in Android Settings.';
  }
  if (low.includes('not available') || low.includes('unavailable')) {
    return 'Native speech recognition is unavailable on this device. Please install or enable Google Speech Services.';
  }
  if (low.includes('network')) {
    return 'Speech recognition requires internet connectivity or an offline Mandarin (zh-CN) voice pack.';
  }
  if (low.includes('no match') || low.includes('no speech') || low.includes("didn't understand")) {
    return 'No Mandarin speech detected. Tap the mic and speak clearly.';
  }
  if (low.includes('busy')) {
    return 'Microphone speech service is busy. Wait a moment and try again.';
  }
  return msg ? `Speech recognition error: ${msg}` : 'Could not start microphone recognition.';
}

function startNativeMandarinSpeechCheck(callbacks: SpeechCheckCallbacks): SpeechSessionHandle {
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
    const transcript = pickBestMandarinTranscript(latestMatches);
    if (transcript) {
      callbacks.onResult(transcript, 0.9);
    } else if (!stoppedByUser) {
      callbacks.onError('No Mandarin speech detected. Tap the mic and speak clearly.');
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
          'Microphone permission denied. Please allow Microphone access for HanziPath in Android Settings.'
        );
        return;
      }

      const { available } = await SpeechRecognition.available();
      if (!available) {
        finishWithError(
          'Native speech recognition is unavailable on this device. Please install or enable Google Speech Services.'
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
          }, 650);
        }
      });

      await SpeechRecognition.start({
        language: 'zh-CN',
        maxResults: 5,
        partialResults: true,
        popup: false,
      });

      const startedAt = Date.now();
      pollTimer = setInterval(() => {
        if (finished || speechEnded) return;
        if (Date.now() - startedAt < 1200) return;
        void SpeechRecognition.isListening()
          .then(({ listening }) => {
            if (!listening && !finished && !speechEnded) {
              speechEnded = true;
              if (finalizeTimer) clearTimeout(finalizeTimer);
              finalizeTimer = setTimeout(() => {
                deliverFinal();
              }, 350);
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
      finishWithError(mapNativeSpeechError(err));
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

function startWebMandarinSpeechCheck(callbacks: SpeechCheckCallbacks): SpeechSessionHandle | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Speech recognition is not supported in this browser.');
    callbacks.onEnd();
    return null;
  }

  let finished = false;
  let stoppedByUser = false;
  let recognition: SpeechRecognitionInstanceLike | null = null;

  const finish = () => {
    if (!finished) {
      finished = true;
      callbacks.onEnd();
    }
  };

  void (async () => {
    const perm = await ensureWebMicrophonePermission();
    if (stoppedByUser || finished) {
      finish();
      return;
    }
    if (perm === 'denied') {
      callbacks.onError('Microphone permission denied.');
      finish();
      return;
    }
    if (perm === 'not-found') {
      callbacks.onError('No microphone detected on this device.');
      finish();
      return;
    }

    const rec = new Ctor();
    recognition = rec;
    rec.lang = 'zh-CN';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    rec.onresult = (event) => {
      const firstResult = event.results?.[0]?.[0];
      if (firstResult?.transcript) {
        callbacks.onResult(firstResult.transcript.trim(), firstResult.confidence ?? 0);
      } else {
        callbacks.onError('No Mandarin speech detected. Try speaking closer to the microphone.');
      }
    };

    rec.onerror = (event) => {
      const code = event.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        callbacks.onError('Microphone permission denied.');
      } else if (code === 'no-speech') {
        callbacks.onError('No speech detected. Tap the mic and speak clearly.');
      } else if (code === 'network') {
        callbacks.onError('Browser speech recognition requires internet connectivity on this device.');
      } else {
        callbacks.onError(`Speech recognition error: ${code}`);
      }
      finish();
    };

    rec.onend = () => {
      finish();
    };

    try {
      rec.start();
    } catch {
      callbacks.onError('Could not start microphone recognition.');
      finish();
    }
  })();

  return {
    stop: () => {
      stoppedByUser = true;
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

export function startMandarinSpeechCheck(callbacks: SpeechCheckCallbacks): SpeechSessionHandle | null {
  if (Capacitor.isNativePlatform()) {
    return startNativeMandarinSpeechCheck(callbacks);
  }
  return startWebMandarinSpeechCheck(callbacks);
}

export function compareMandarinTranscript(transcript: string, expectedHanzi: string): boolean {
  const normalize = (s: string) =>
    s.replace(/[\s，。！？、,.!?；;：“”"'‘’（）()]/g, '').trim();
  const got = normalize(transcript);
  const exp = normalize(expectedHanzi);
  if (!got || !exp) return false;
  return got === exp || got.includes(exp) || exp.includes(got);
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
