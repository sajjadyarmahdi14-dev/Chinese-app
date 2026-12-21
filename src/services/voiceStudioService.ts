export type VoiceStudioLang = 'zh' | 'en' | 'fa' | 'de' | 'fr';

export type VoicePersonaId = 'natural' | 'warm' | 'calm' | 'slow';

export interface VoicePersonaSpec {
  id: VoicePersonaId;
  rate: number;
  pitch: number;
  emoji: string;
  label: {
    en: string;
    fa: string;
    zh: string;
  };
  desc: {
    en: string;
    fa: string;
    zh: string;
  };
}

export interface LangVoicePref {
  voiceURI: string;
  persona: VoicePersonaId;
  speedMultiplier: number; // 0.6 – 1.25
}

export interface VoiceStudioStore {
  voices: Partial<Record<VoiceStudioLang, LangVoicePref>>;
  /** Optional custom neural TTS proxy endpoint (must accept ?text=...&lang=...&rate=...). Blank = 100% local. */
  customProxyUrl: string;
}

export interface VoiceLike {
  voiceURI: string;
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export interface RankedVoiceInfo<V extends VoiceLike = VoiceLike> {
  voice: V;
  score: number;
  tier: 'neural' | 'standard' | 'compact';
  isNatural: boolean;
  isOffline: boolean;
  isRecommended: boolean;
}

export interface VoiceOfflineStatus {
  lang: VoiceStudioLang;
  locale: string;
  totalCount: number;
  offlineCount: number;
  neuralCount: number;
  status: 'offline-ready' | 'online-only' | 'missing';
  bestVoiceName: string | null;
}

export const VOICE_STUDIO_STORAGE_KEY = 'hanzipath_voice_studio_v1';

export const VOICE_STUDIO_LANGS: {
  code: VoiceStudioLang;
  locale: string;
  flag: string;
  name: string;
  sampleText: string;
}[] = [
  {
    code: 'zh',
    locale: 'zh-CN',
    flag: '🇨🇳',
    name: '中文 · Mandarin',
    sampleText: '你好！欢迎来到 jellyling，今天我们一起快乐学中文吧！',
  },
  {
    code: 'en',
    locale: 'en-US',
    flag: '🇺🇸',
    name: 'English',
    sampleText: "Hello! Welcome to jellyling. Let's practice natural speaking together today!",
  },
  {
    code: 'fa',
    locale: 'fa-IR',
    flag: '🇮🇷',
    name: 'فارسی · Persian',
    sampleText: 'سلام! به جلی‌لینگ خوش آمدی. بیا امروز با هم فارسی را روان و طبیعی تمرین کنیم!',
  },
  {
    code: 'de',
    locale: 'de-DE',
    flag: '🇩🇪',
    name: 'Deutsch · German',
    sampleText: 'Hallo! Willkommen bei jellyling. Lass uns heute zusammen Deutsch üben!',
  },
  {
    code: 'fr',
    locale: 'fr-FR',
    flag: '🇫🇷',
    name: 'Français · French',
    sampleText: "Bonjour ! Bienvenue sur jellyling. Pratiquons le français ensemble aujourd'hui !",
  },
];

export const VOICE_PERSONAS: VoicePersonaSpec[] = [
  {
    id: 'natural',
    rate: 1.0,
    pitch: 1.0,
    emoji: '✨',
    label: { en: 'Natural', fa: 'طبیعی', zh: '自然' },
    desc: {
      en: 'Best-ranked voice, balanced speed & pitch',
      fa: 'بهترین صدای موجود با سرعت و لحن متعادل',
      zh: '优选自然音色，语速音调均衡',
    },
  },
  {
    id: 'warm',
    rate: 1.02,
    pitch: 1.06,
    emoji: '😊',
    label: { en: 'Warm / Cheerful', fa: 'شاد و گرم', zh: '温暖活力' },
    desc: {
      en: 'Brighter, livelier friend-like tone',
      fa: 'لحن پرانرژی، دوستانه و شادتر',
      zh: '更明亮友好的交流语气',
    },
  },
  {
    id: 'calm',
    rate: 0.9,
    pitch: 0.98,
    emoji: '🎧',
    label: { en: 'Calm / Tutor', fa: 'آرام و معلم‌وار', zh: '温柔导师' },
    desc: {
      en: 'Clear, steady teacher cadence',
      fa: 'آهنگ شمرده و شفاف مثل معلم خصوصی',
      zh: '清晰稳重的导师节奏',
    },
  },
  {
    id: 'slow',
    rate: 0.72,
    pitch: 1.0,
    emoji: '🐢',
    label: { en: 'Slow Practice', fa: 'تمرین آهسته', zh: '慢速跟读' },
    desc: {
      en: 'Easy shadowing speed for learners',
      fa: 'سرعت آهسته برای تکرار و سایه‌زنی',
      zh: '适合初学者跟读模仿',
    },
  },
];

const DEFAULT_LANG_PREF: LangVoicePref = {
  voiceURI: '',
  persona: 'natural',
  speedMultiplier: 1.0,
};

const DEFAULT_STORE: VoiceStudioStore = {
  voices: {},
  customProxyUrl: '',
};

const PREMIUM_KEYWORDS = [
  'natural',
  'neural',
  'enhanced',
  'premium',
  'wavenet',
  'studio',
  'multilingual',
  'online',
  'google',
];

const PREMIUM_NAMES = [
  'ryan',
  'sonia',
  'libby',
  'aria',
  'jenny',
  'guy',
  'ava',
  'andrew',
  'amélie',
  'amelie',
  'denise',
  'henri',
  'katja',
  'conrad',
  'killian',
  'xiaoxiao',
  'yunxi',
  'yunjian',
  'xiaoyi',
  'farid',
  'dilara',
];

const ROBOTIC_KEYWORDS = [
  'espeak',
  'compact',
  'festival',
  'pico',
  'flite',
  'eloquence',
  'mbrola',
  'old',
  'robot',
];

export function normalizeVoiceLang(lang?: string): VoiceStudioLang {
  const lower = (lang || 'en').toLowerCase();
  if (/^(zh|cmn)/.test(lower)) return 'zh';
  if (/^fa/.test(lower) || lower.includes('persian') || lower.includes('farsi')) return 'fa';
  if (/^de/.test(lower)) return 'de';
  if (/^fr/.test(lower)) return 'fr';
  return 'en';
}

export function getLocaleForVoiceLang(lang: VoiceStudioLang): string {
  return VOICE_STUDIO_LANGS.find((l) => l.code === lang)?.locale ?? 'en-US';
}

export function matchesVoiceLang(voiceLang: string, target: VoiceStudioLang): boolean {
  const l = (voiceLang || '').toLowerCase();
  if (target === 'zh') return /^(zh|cmn)([-_]|$)/.test(l);
  if (target === 'en') return /^en([-_]|$)/.test(l);
  if (target === 'fa') return /^(fa|prs)([-_]|$)/.test(l);
  if (target === 'de') return /^de([-_]|$)/.test(l);
  if (target === 'fr') return /^fr([-_]|$)/.test(l);
  return false;
}

export function scoreVoiceQuality(voice: VoiceLike, preferredLang?: VoiceStudioLang): number {
  const name = (voice.name || '').toLowerCase();
  const uri = (voice.voiceURI || '').toLowerCase();
  const lang = (voice.lang || '').toLowerCase();
  const combined = `${name} ${uri}`;

  let score = 0;

  if (PREMIUM_KEYWORDS.some((kw) => combined.includes(kw))) {
    score += 40;
  }
  if (combined.includes('neural') || combined.includes('natural') || combined.includes('wavenet')) {
    score += 35;
  }
  if (combined.includes('google')) {
    score += 20;
  }
  if (combined.includes('enhanced') || combined.includes('premium')) {
    score += 25;
  }
  if (PREMIUM_NAMES.some((n) => new RegExp(`\\b${n}\\b`, 'i').test(name))) {
    score += 30;
  }

  if (ROBOTIC_KEYWORDS.some((kw) => combined.includes(kw))) {
    score -= 60;
  }

  // Exact locale boost
  if (preferredLang) {
    const exact = getLocaleForVoiceLang(preferredLang).toLowerCase();
    const exactAlt = exact.replace('-', '_');
    if (lang === exact || lang === exactAlt) {
      score += 18;
    } else if (preferredLang === 'zh' && (lang.includes('hans') || lang === 'cmn')) {
      score += 12;
    }
  }

  // Mild tie-breaker for offline availability
  if (voice.localService) {
    score += 4;
  }

  return score;
}

export function classifyVoiceTier(voice: VoiceLike, score: number): 'neural' | 'standard' | 'compact' {
  const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  if (ROBOTIC_KEYWORDS.some((kw) => combined.includes(kw)) || score <= -20) {
    return 'compact';
  }
  if (
    score >= 45 ||
    combined.includes('neural') ||
    combined.includes('natural') ||
    combined.includes('enhanced') ||
    combined.includes('premium') ||
    combined.includes('wavenet')
  ) {
    return 'neural';
  }
  return 'standard';
}

export function getRankedVoicesForLang<V extends VoiceLike>(
  lang: VoiceStudioLang | string,
  voicesInput?: V[]
): RankedVoiceInfo<V>[] {
  const normalized = normalizeVoiceLang(lang);
  const rawVoices: V[] =
    voicesInput ??
    (typeof window !== 'undefined' && 'speechSynthesis' in window
      ? (window.speechSynthesis.getVoices() as unknown as V[])
      : []);

  const filtered = rawVoices.filter((v) => matchesVoiceLang(v.lang, normalized));
  const scored = filtered
    .map((voice) => {
      const score = scoreVoiceQuality(voice, normalized);
      const tier = classifyVoiceTier(voice, score);
      return {
        voice,
        score,
        tier,
        isNatural: tier === 'neural',
        isOffline: Boolean(voice.localService),
        isRecommended: false,
      };
    })
    .sort((a, b) => b.score - a.score || (b.isOffline ? 1 : 0) - (a.isOffline ? 1 : 0));

  if (scored.length > 0 && scored[0].tier !== 'compact') {
    scored[0].isRecommended = true;
  }

  return scored;
}

export function getVoiceStudioOfflineStatus<V extends VoiceLike>(
  lang: VoiceStudioLang | string,
  voicesInput?: V[]
): VoiceOfflineStatus {
  const normalized = normalizeVoiceLang(lang);
  const ranked = getRankedVoicesForLang(normalized, voicesInput);
  const offlineCount = ranked.filter((r) => r.isOffline).length;
  const neuralCount = ranked.filter((r) => r.isNatural).length;
  const status: VoiceOfflineStatus['status'] =
    offlineCount > 0 ? 'offline-ready' : ranked.length > 0 ? 'online-only' : 'missing';

  return {
    lang: normalized,
    locale: getLocaleForVoiceLang(normalized),
    totalCount: ranked.length,
    offlineCount,
    neuralCount,
    status,
    bestVoiceName: ranked[0]?.voice.name ?? null,
  };
}

export function getPersonaSpec(personaId?: VoicePersonaId): VoicePersonaSpec {
  return VOICE_PERSONAS.find((p) => p.id === personaId) ?? VOICE_PERSONAS[0];
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function loadVoiceStudioPrefs(): VoiceStudioStore {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return { ...DEFAULT_STORE, voices: {} };
  }
  try {
    const raw = window.localStorage.getItem(VOICE_STUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE, voices: {} };
    const parsed = JSON.parse(raw) as Partial<VoiceStudioStore>;
    return {
      voices: parsed && typeof parsed.voices === 'object' && parsed.voices ? parsed.voices : {},
      customProxyUrl: typeof parsed?.customProxyUrl === 'string' ? parsed.customProxyUrl.trim() : '',
    };
  } catch {
    return { ...DEFAULT_STORE, voices: {} };
  }
}

export function saveVoiceStudioPrefs(store: VoiceStudioStore): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_STUDIO_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function getLangVoicePref(lang: VoiceStudioLang | string): LangVoicePref {
  const normalized = normalizeVoiceLang(lang);
  const store = loadVoiceStudioPrefs();
  const saved = store.voices[normalized];
  if (!saved) return { ...DEFAULT_LANG_PREF };
  return {
    voiceURI: typeof saved.voiceURI === 'string' ? saved.voiceURI : '',
    persona: VOICE_PERSONAS.some((p) => p.id === saved.persona) ? saved.persona : 'natural',
    speedMultiplier: clamp(
      typeof saved.speedMultiplier === 'number' ? saved.speedMultiplier : 1.0,
      0.6,
      1.25
    ),
  };
}

export function setLangVoicePref(
  lang: VoiceStudioLang | string,
  patch: Partial<LangVoicePref>
): LangVoicePref {
  const normalized = normalizeVoiceLang(lang);
  const store = loadVoiceStudioPrefs();
  const current = getLangVoicePref(normalized);
  const updated: LangVoicePref = {
    voiceURI: patch.voiceURI !== undefined ? patch.voiceURI : current.voiceURI,
    persona: patch.persona !== undefined ? patch.persona : current.persona,
    speedMultiplier: clamp(
      patch.speedMultiplier !== undefined ? patch.speedMultiplier : current.speedMultiplier,
      0.6,
      1.25
    ),
  };
  store.voices[normalized] = updated;
  saveVoiceStudioPrefs(store);
  return updated;
}

export function getCustomAudioProxyUrl(): string {
  return loadVoiceStudioPrefs().customProxyUrl || '';
}

export function setCustomAudioProxyUrl(url: string): string {
  const clean = url.trim();
  const store = loadVoiceStudioPrefs();
  store.customProxyUrl = clean;
  saveVoiceStudioPrefs(store);
  return clean;
}

export function buildCustomProxyAudioUrl(
  baseUrl: string,
  text: string,
  lang: string,
  rate: number
): string | null {
  const clean = baseUrl.trim();
  if (!clean) return null;
  if (!/^https?:\/\//i.test(clean)) return null;
  try {
    const u = new URL(clean);
    u.searchParams.set('text', text);
    u.searchParams.set('lang', lang);
    u.searchParams.set('rate', rate.toFixed(2));
    return u.toString();
  } catch {
    return null;
  }
}

export function resolveEffectiveSpeechParams(
  lang: VoiceStudioLang | string,
  requestedSpeed: 'normal' | 'slow' = 'normal',
  override?: { voiceURI?: string; persona?: VoicePersonaId; speedMultiplier?: number }
): {
  lang: VoiceStudioLang;
  rate: number;
  pitch: number;
  voiceURI: string;
  persona: VoicePersonaId;
  customProxyUrl: string;
} {
  const normalized = normalizeVoiceLang(lang);
  const pref = getLangVoicePref(normalized);
  const personaId = override?.persona ?? pref.persona;
  const persona = getPersonaSpec(personaId);
  const multiplier = clamp(override?.speedMultiplier ?? pref.speedMultiplier, 0.6, 1.25);

  const baseRate = requestedSpeed === 'slow' ? Math.min(persona.rate, 0.75) : persona.rate;
  const rate = clamp(Number((baseRate * multiplier).toFixed(2)), 0.55, 1.45);
  const pitch = clamp(persona.pitch, 0.8, 1.25);

  return {
    lang: normalized,
    rate,
    pitch,
    voiceURI: override?.voiceURI !== undefined ? override.voiceURI : pref.voiceURI,
    persona: personaId,
    customProxyUrl: getCustomAudioProxyUrl(),
  };
}
