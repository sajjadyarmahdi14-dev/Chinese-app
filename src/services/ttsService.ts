export interface TTSDiagnostic {
  supported: boolean;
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
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function getAllVoices(): SpeechSynthesisVoice[] {
  if (!isTTSSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function getMandarinVoices(): SpeechSynthesisVoice[] {
  const voices = getAllVoices();
  const zhVoices = voices.filter((v) => /^zh([-_]|$)/i.test(v.lang));
  return zhVoices.sort((a, b) => {
    const score = (v: SpeechSynthesisVoice) => {
      const lang = v.lang.toLowerCase();
      if (lang === 'zh-cn' || lang === 'zh_cn') return 0;
      if (lang.includes('hans') || lang.includes('cmn')) return 1;
      if (lang.startsWith('zh')) return 2;
      return 3;
    };
    return score(a) - score(b);
  });
}

export function diagnoseTTS(): TTSDiagnostic {
  if (!isTTSSupported()) {
    return {
      supported: false,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: 0,
      statusMessage: 'Web Speech Synthesis API is not supported in this browser.',
      recommendation:
        'Try opening HanziPath in Chrome, Edge, or Safari to enable native Mandarin audio playback.',
    };
  }

  const allVoices = getAllVoices();
  const chineseVoices = getMandarinVoices();
  const hasZhCN = chineseVoices.some((v) => /^zh[-_]cn/i.test(v.lang));

  if (allVoices.length === 0) {
    return {
      supported: true,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: 0,
      statusMessage: 'No system TTS voices loaded yet (browser may still be initializing voices).',
      recommendation:
        'Tap "Refresh Voices" below. If none appear, install Google Speech Services or a Chinese TTS voice in your device settings.',
    };
  }

  if (chineseVoices.length === 0) {
    return {
      supported: true,
      hasChineseVoice: false,
      hasZhCNVoice: false,
      chineseVoices: [],
      allVoicesCount: allVoices.length,
      statusMessage: `Found ${allVoices.length} voice(s), but none are Mandarin/Chinese (zh-CN).`,
      recommendation:
        'Install Chinese (Simplified, China) voice data in your OS/Android Text-to-Speech settings so Mandarin audio plays accurately.',
    };
  }

  return {
    supported: true,
    hasChineseVoice: true,
    hasZhCNVoice: hasZhCN,
    chineseVoices,
    allVoicesCount: allVoices.length,
    statusMessage: hasZhCN
      ? `Mandarin (zh-CN) ready — ${chineseVoices.length} Chinese voice(s) available.`
      : `Chinese voice found (${chineseVoices[0].lang}), though exact zh-CN was not listed.`,
    recommendation: 'Audio playback works 100% offline using your selected device voice.',
  };
}

export function stopSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakChinese(text: string, options: SpeakOptions = {}): boolean {
  if (!isTTSSupported() || !text.trim()) {
    options.onError?.('Speech synthesis unavailable');
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = options.speed === 'slow' ? 0.6 : 1.0;
  utterance.pitch = 1.0;

  const chineseVoices = getMandarinVoices();
  if (options.voiceURI) {
    const chosen = getAllVoices().find((v) => v.voiceURI === options.voiceURI);
    if (chosen) {
      utterance.voice = chosen;
    } else if (chineseVoices[0]) {
      utterance.voice = chineseVoices[0];
    }
  } else if (chineseVoices[0]) {
    utterance.voice = chineseVoices[0];
  }

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (e) => {
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      options.onError?.(e.error || 'TTS playback failed');
    }
  };

  try {
    synth.speak(utterance);
    return true;
  } catch {
    options.onError?.('Failed to trigger speech synthesis');
    return false;
  }
}
