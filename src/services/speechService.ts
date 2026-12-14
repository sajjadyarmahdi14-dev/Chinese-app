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
