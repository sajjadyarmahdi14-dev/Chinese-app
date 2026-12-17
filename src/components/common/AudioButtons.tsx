import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speakChinese } from '../../services/ttsService';
import { playTapSound } from '../../services/soundService';
import {
  compareMandarinTranscript,
  isSpeechRecognitionSupported,
  startMandarinSpeechCheck,
  type SpeechSessionHandle,
} from '../../services/speechService';

interface AudioButtonsProps {
  text: string;
  compact?: boolean;
  className?: string;
}

export const AudioButtons: React.FC<AudioButtonsProps> = ({
  text,
  compact = false,
  className = '',
}) => {
  const { settings, showToast } = useApp();
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);

  const play = (speed: 'normal' | 'slow') => {
    const ok = speakChinese(text, {
      speed,
      voiceURI: settings.ttsVoiceURI,
      onStart: () => setSpeakingMode(speed),
      onEnd: () => setSpeakingMode(null),
      onError: (err) => {
        setSpeakingMode(null);
        showToast(err);
      },
    });
    if (!ok) {
      setSpeakingMode(null);
    }
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          play('normal');
        }}
        title="Play Normal (1.0x)"
        className={`inline-flex items-center gap-1.5 rounded-xl border-b-2 font-extrabold transition active:translate-y-[1px] active:border-b ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        } ${
          speakingMode === 'normal'
            ? 'bg-emerald-600 border-emerald-800 text-white shadow-sm'
            : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
        }`}
      >
        <Volume2 className="h-3.5 w-3.5" />
        <span>{compact ? '1.0x' : 'Normal'}</span>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          playTapSound();
          play('slow');
        }}
        title="Play Slow (0.65x)"
        className={`inline-flex items-center gap-1 rounded-xl border-b-2 font-extrabold transition active:translate-y-[1px] active:border-b ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        } ${
          speakingMode === 'slow'
            ? 'bg-amber-500 border-amber-700 text-white shadow-sm'
            : 'bg-amber-50/80 border-amber-200 text-amber-800 hover:bg-amber-100 dark:bg-slate-800 dark:border-slate-700 dark:text-amber-300 dark:hover:bg-slate-700'
        }`}
      >
        <span aria-hidden="true">🐢</span>
        <span>0.65x</span>
      </button>
    </div>
  );
};

interface SpeakPracticeButtonProps {
  expectedHanzi: string;
}

export const SpeakPracticeButton: React.FC<SpeakPracticeButtonProps> = ({
  expectedHanzi,
}) => {
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<{
    transcript: string;
    matched: boolean;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const speechRef = useRef<SpeechSessionHandle | null>(null);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      speechRef.current?.stop();
    };
  }, []);

  const handleToggle = () => {
    if (listening) {
      speechRef.current?.stop();
      setListening(false);
      return;
    }
    if (!supported) return;
    setErrorMsg(null);
    setResult(null);
    setListening(true);

    speechRef.current = startMandarinSpeechCheck({
      onResult: (transcript) => {
        const matched = compareMandarinTranscript(transcript, expectedHanzi);
        setResult({ transcript, matched });
      },
      onError: (msg) => {
        setErrorMsg(msg);
      },
      onEnd: () => {
        setListening(false);
        speechRef.current = null;
      },
    });
  };

  if (!supported) {
    return (
      <span
        title="Browser SpeechRecognition (zh-CN) is unavailable here"
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-400 dark:text-slate-500"
      >
        <MicOff className="h-3.5 w-3.5" />
        <span>Mic N/A</span>
      </span>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
          listening
            ? 'bg-rose-500 text-white animate-pulse'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
        }`}
      >
        <Mic className="h-3.5 w-3.5" />
        <span>{listening ? 'Listening... Tap to Stop' : 'Speak'}</span>
      </button>

      {result && (
        <span
          className={`rounded-lg px-2 py-1 text-xs font-medium ${
            result.matched
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          Heard: “{result.transcript}” {result.matched ? '✓ Great!' : '— try again'}
        </span>
      )}

      {errorMsg && (
        <span className="text-[11px] text-rose-500 dark:text-rose-400">{errorMsg}</span>
      )}
    </div>
  );
};
