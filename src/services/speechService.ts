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
  return getSpeechRecognitionCtor() !== null;
}

export interface SpeechSessionHandle {
  stop: () => void;
}

export function startMandarinSpeechCheck(callbacks: {
  onResult: (transcript: string, confidence: number) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): SpeechSessionHandle | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Speech recognition is not supported in this browser.');
    callbacks.onEnd();
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = 'zh-CN';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      callbacks.onEnd();
    }
  };

  recognition.onresult = (event) => {
    const firstResult = event.results?.[0]?.[0];
    if (firstResult?.transcript) {
      callbacks.onResult(firstResult.transcript.trim(), firstResult.confidence ?? 0);
    } else {
      callbacks.onError('No Mandarin speech detected. Try speaking closer to the microphone.');
    }
  };

  recognition.onerror = (event) => {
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

  recognition.onend = () => {
    finish();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start microphone recognition.');
    finish();
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        finish();
      }
    },
  };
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
