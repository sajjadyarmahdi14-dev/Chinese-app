import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  WifiOff,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageFlag } from '../common/LanguageFlag';
import { getAllVoices, speakText, stopSpeaking, waitForVoicesReady } from '../../services/ttsService';
import {
  VOICE_PERSONAS,
  VOICE_STUDIO_LANGS,
  getCustomAudioProxyUrl,
  getLangVoicePref,
  getRankedVoicesForLang,
  getVoiceStudioOfflineStatus,
  setCustomAudioProxyUrl,
  setLangVoicePref,
  type VoicePersonaId,
  type VoiceStudioLang,
} from '../../services/voiceStudioService';
import { playGuideOpenSound, playPopSound, playTabTickSound } from '../../services/soundService';

interface VoiceStudioCardProps {
  initialLang?: VoiceStudioLang;
  compact?: boolean;
}

const UI_COPY = {
  fa: {
    title: 'استودیوی صدا و لهجه',
    subtitle: 'انتخاب صدای طبیعی‌تر، شخصیت گوینده و بررسی بسته‌های صوتی آفلاین برای هر زبان',
    refresh: 'بروزرسانی صداها',
    personaLabel: 'شخصیت و حس صدا',
    speedLabel: 'سرعت گوینده',
    voicesLabel: 'صداهای نصب‌شده روی دستگاه',
    autoOption: 'انتخاب خودکار بهترین صدای طبیعی',
    autoDesc: 'پیشنهادی — اولویت با صداهای Neural / Google',
    preview: 'پخش نمونه',
    previewStop: 'توقف',
    offlineReady: 'آفلاین آماده',
    onlineOnly: 'فقط آنلاین',
    missing: 'بدون بسته صوتی',
    recommended: 'پیشنهادی',
    natural: 'طبیعی',
    offline: 'آفلاین',
    compact: 'کلاسیک/رباتیک',
    noVoicesTitle: 'هنوز صدای اختصاصی برای این زبان پیدا نشد',
    noVoicesBody: 'برای صدای طبیعی‌تر و کارکرد ۱۰۰٪ آفلاین روی اندروید، بسته صوتی گوگل را دانلود کنید.',
    guideTitle: 'راهنمای دانلود صداهای بهتر و آفلاین (اندروید)',
    guideSteps: [
      'Settings (تنظیمات گوشی) را باز کنید.',
      'به مسیر System ← Languages & Input ← Text-to-speech بروید.',
      'روی آیکون چرخ‌دنده کنار Google Speech Services بزنید.',
      'گزینه Install voice data را باز کرده و زبان مورد نظر را دانلود کنید.',
      'برگردید و روی «بروزرسانی صداها» بزنید.',
    ],
    advancedTitle: 'آدرس اختیاری پراکسی صوتی عصبی (Custom TTS URL)',
    advancedHint: 'اختیاری — اگر خالی بگذارید، ۱۰۰٪ محلی با بهترین صدای دستگاه کار می‌کند.',
    saved: 'ذخیره شد',
  },
  zh: {
    title: '语音工作室',
    subtitle: '为每种语言挑选更自然的人声、说话风格并检查离线语音包',
    refresh: '刷新语音',
    personaLabel: '语音风格',
    speedLabel: '语速调节',
    voicesLabel: '设备已安装语音',
    autoOption: '自动选择最佳自然语音',
    autoDesc: '推荐 — 优先 Neural / Google 高质量语音',
    preview: '试听',
    previewStop: '停止',
    offlineReady: '离线就绪',
    onlineOnly: '仅在线',
    missing: '缺少语音包',
    recommended: '推荐',
    natural: '自然',
    offline: '离线',
    compact: '基础/机械',
    noVoicesTitle: '未检测到该语言的本地语音包',
    noVoicesBody: '在安卓系统中下载 Google 语音数据即可获得更自然且 100% 离线的发音。',
    guideTitle: '如何在安卓下载更自然的离线语音包',
    guideSteps: [
      '打开手机 Settings（设置）。',
      '进入 System → Languages & Input → Text-to-speech。',
      '点击 Google Speech Services 旁的齿轮图标。',
      '打开 Install voice data 并下载目标语言。',
      '返回此页面点击“刷新语音”。',
    ],
    advancedTitle: '可选：自定义神经语音代理地址',
    advancedHint: '留空即可 100% 使用本地最佳语音运行。',
    saved: '已保存',
  },
  en: {
    title: 'Voice Studio & Offline Packs',
    subtitle: 'Pick warmer, less robotic voices, tutor personas, and inspect offline voice readiness per language',
    refresh: 'Refresh',
    personaLabel: 'Voice Persona',
    speedLabel: 'Speed',
    voicesLabel: 'Available Voices',
    autoOption: 'Auto-select best natural voice',
    autoDesc: 'Recommended — prioritizes Neural / Google voices over robotic engines',
    preview: 'Preview',
    previewStop: 'Stop',
    offlineReady: 'Offline Ready',
    onlineOnly: 'Online Only',
    missing: 'No Local Pack',
    recommended: 'Recommended',
    natural: 'Natural',
    offline: 'Offline',
    compact: 'Basic',
    noVoicesTitle: 'No dedicated voice detected for this language yet',
    noVoicesBody: 'Install the Google offline voice pack on Android for warmer, 100% offline speech.',
    guideTitle: 'How to download better offline voices on Android',
    guideSteps: [
      'Open device Settings.',
      'Go to System → Languages & Input → Text-to-speech.',
      'Tap the gear icon next to Google Speech Services.',
      'Open Install voice data and download your target language pack.',
      'Come back here and tap Refresh.',
    ],
    advancedTitle: 'Optional Custom Neural Audio Proxy URL',
    advancedHint: 'Optional — leave blank to run 100% locally with the best ranked device voice.',
    saved: 'Saved',
  },
};

export const VoiceStudioCard: React.FC<VoiceStudioCardProps> = ({ initialLang, compact = false }) => {
  const { nativeLang, targetLang } = useApp();
  const uiLang: 'fa' | 'zh' | 'en' = nativeLang === 'fa' ? 'fa' : nativeLang === 'zh' ? 'zh' : 'en';
  const isRtl = uiLang === 'fa';
  const copy = UI_COPY[uiLang];

  const defaultLang: VoiceStudioLang = (initialLang ?? targetLang ?? 'en') as VoiceStudioLang;
  const [selectedLang, setSelectedLang] = useState<VoiceStudioLang>(
    VOICE_STUDIO_LANGS.some((l) => l.code === defaultLang) ? defaultLang : 'en'
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAllVoices());
  const [pref, setPref] = useState(() => getLangVoicePref(selectedLang));
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [proxyUrl, setProxyUrl] = useState(() => getCustomAudioProxyUrl());
  const [savedToast, setSavedToast] = useState(false);

  const loadVoicesNow = () => {
    void waitForVoicesReady(600).then((loaded) => {
      setVoices(loaded.length > 0 ? loaded : getAllVoices());
    });
  };

  useEffect(() => {
    loadVoicesNow();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const onChanged = () => setVoices(getAllVoices());
    window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setPref(getLangVoicePref(selectedLang));
  }, [selectedLang]);

  const langStatuses = useMemo(
    () =>
      VOICE_STUDIO_LANGS.map((l) => ({
        ...l,
        status: getVoiceStudioOfflineStatus(l.code, voices),
      })),
    [voices]
  );

  const activeLangMeta = VOICE_STUDIO_LANGS.find((l) => l.code === selectedLang) ?? VOICE_STUDIO_LANGS[0];
  const rankedVoices = useMemo(
    () => getRankedVoicesForLang(selectedLang, voices),
    [selectedLang, voices]
  );
  const activeStatus = getVoiceStudioOfflineStatus(selectedLang, voices);

  const updatePref = (patch: Partial<typeof pref>) => {
    const next = setLangVoicePref(selectedLang, patch);
    setPref(next);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1200);
  };

  const handlePreview = (voiceURI: string, personaOverride?: VoicePersonaId) => {
    const id = voiceURI || '__auto__';
    if (previewingId === id) {
      stopSpeaking();
      setPreviewingId(null);
      return;
    }
    playPopSound();
    setPreviewingId(id);
    void speakText(activeLangMeta.sampleText, activeLangMeta.locale, {
      voiceURI: voiceURI || undefined,
      persona: personaOverride ?? pref.persona,
      speedMultiplier: pref.speedMultiplier,
      onEnd: () => setPreviewingId(null),
      onError: () => setPreviewingId(null),
    });
  };

  const statusBadge = (status: 'offline-ready' | 'online-only' | 'missing') => {
    if (status === 'offline-ready') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" /> {copy.offlineReady}
        </span>
      );
    }
    if (status === 'online-only') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 dark:bg-sky-900/40 px-2 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
          <Sparkles className="h-3 w-3" /> {copy.onlineOnly}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
        <WifiOff className="h-3 w-3" /> {copy.missing}
      </span>
    );
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`rounded-3xl border-2 border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-sm ${
        compact ? 'p-4' : 'p-5'
      } space-y-4`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white shadow">
              <Volume2 className="h-4 w-4" />
            </span>
            {copy.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{copy.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTabTickSound();
            loadVoicesNow();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition duo-press-bounce"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {copy.refresh}
        </button>
      </div>

      {/* Language Switcher Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {langStatuses.map((item) => {
          const active = item.code === selectedLang;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                playTabTickSound();
                setSelectedLang(item.code);
              }}
              className={`shrink-0 rounded-2xl border-b-4 px-3 py-2 text-left transition duo-press-bounce ${
                active
                  ? 'border-indigo-700 bg-indigo-500 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold">
                <LanguageFlag code={item.code} size="xs" />
                <span>{item.code.toUpperCase()}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? 'bg-white/25 text-white'
                      : item.status.offlineCount > 0
                      ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.status.totalCount}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Language Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 border border-slate-200/80 dark:border-slate-700/70">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <LanguageFlag code={activeLangMeta.code} size="sm" />
          <span>{activeLangMeta.name}</span>
          <span className="text-slate-400">({activeLangMeta.locale})</span>
        </div>
        <div className="flex items-center gap-2">
          {savedToast && (
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              ✓ {copy.saved}
            </span>
          )}
          {statusBadge(activeStatus.status)}
        </div>
      </div>

      {/* Tactile 3D Voice Personas */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" />
          {copy.personaLabel}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {VOICE_PERSONAS.map((persona) => {
            const active = pref.persona === persona.id;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => {
                  playPopSound();
                  updatePref({ persona: persona.id });
                  handlePreview(pref.voiceURI, persona.id);
                }}
                className={`rounded-2xl border-2 border-b-4 px-2.5 py-2.5 text-start transition duo-press-bounce ${
                  active
                    ? 'border-fuchsia-600 bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-800 dark:text-fuchsia-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <span>{persona.emoji}</span>
                  <span className="truncate">{persona.label[uiLang]}</span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400 line-clamp-2">
                  {persona.desc[uiLang]}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Speed Slider */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-500" />
            {copy.speedLabel}
          </span>
          <span className="rounded-lg bg-indigo-100 dark:bg-indigo-900/40 px-2 py-0.5 font-extrabold text-indigo-700 dark:text-indigo-300">
            {pref.speedMultiplier.toFixed(2)}×
          </span>
        </div>
        <input
          type="range"
          min={0.6}
          max={1.25}
          step={0.05}
          value={pref.speedMultiplier}
          onChange={(e) => updatePref({ speedMultiplier: Number(e.target.value) })}
          className="mt-2 w-full accent-indigo-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-0.5">
          <span>0.60×</span>
          <span>1.00×</span>
          <span>1.25×</span>
        </div>
      </div>

      {/* Voice List */}
      <div className="space-y-2">
        <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
          {copy.voicesLabel} ({rankedVoices.length})
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pr-0.5">
          {/* Auto-select Best */}
          <div
            className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 transition ${
              !pref.voiceURI
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                playTabTickSound();
                updatePref({ voiceURI: '' });
              }}
              className="flex-1 text-start min-w-0"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {copy.autoOption}
                </span>
                <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {copy.recommended}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeStatus.bestVoiceName ? `${activeStatus.bestVoiceName} · ` : ''}
                {copy.autoDesc}
              </p>
            </button>
            <button
              type="button"
              onClick={() => handlePreview('')}
              className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1.5 text-[11px] font-extrabold shadow-sm duo-press-bounce"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {previewingId === '__auto__' ? copy.previewStop : copy.preview}
            </button>
          </div>

          {rankedVoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/20 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold">{copy.noVoicesTitle}</div>
                <div className="mt-0.5 opacity-90">{copy.noVoicesBody}</div>
              </div>
            </div>
          ) : (
            rankedVoices.map(({ voice, tier, isOffline, isRecommended }) => {
              const selected = pref.voiceURI === voice.voiceURI;
              return (
                <div
                  key={voice.voiceURI}
                  className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      playTabTickSound();
                      updatePref({ voiceURI: voice.voiceURI });
                    }}
                    className="flex-1 text-start min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[180px]">
                        {voice.name}
                      </span>
                      {isRecommended && (
                        <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          {copy.recommended}
                        </span>
                      )}
                      {tier === 'neural' && (
                        <span className="rounded-full bg-fuchsia-100 dark:bg-fuchsia-900/50 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-700 dark:text-fuchsia-300">
                          {copy.natural}
                        </span>
                      )}
                      {isOffline && (
                        <span className="rounded-full bg-sky-100 dark:bg-sky-900/50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                          {copy.offline}
                        </span>
                      )}
                      {tier === 'compact' && (
                        <span className="rounded-full bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                          {copy.compact}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{voice.lang}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePreview(voice.voiceURI)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 duo-press-bounce"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-indigo-500" />
                    {previewingId === voice.voiceURI ? copy.previewStop : copy.preview}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Download Better Offline Voices Guide */}
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/20 overflow-hidden">
        <button
          type="button"
          onClick={() => {
            playGuideOpenSound();
            setShowGuide((prev) => !prev);
          }}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-200"
        >
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {copy.guideTitle}
          </span>
          {showGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {showGuide && (
          <ol className="px-5 pb-3.5 pt-0.5 space-y-1.5 list-decimal text-xs text-emerald-900 dark:text-emerald-100/90 leading-relaxed">
            {copy.guideSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        )}
      </div>

      {/* Optional Custom Neural Audio Proxy (blank by default — zero VPS leaks) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-slate-50/60 dark:bg-slate-800/30 overflow-hidden">
        <button
          type="button"
          onClick={() => {
            playTabTickSound();
            setShowAdvanced((prev) => !prev);
          }}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2 text-[11px] font-bold text-slate-600 dark:text-slate-300"
        >
          <span>{copy.advancedTitle}</span>
          {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {showAdvanced && (
          <div className="px-3.5 pb-3 space-y-1.5">
            <input
              type="url"
              dir="ltr"
              value={proxyUrl}
              onChange={(e) => {
                const v = e.target.value;
                setProxyUrl(v);
                setCustomAudioProxyUrl(v);
              }}
              placeholder="https://your-tts-proxy.example/speak"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{copy.advancedHint}</p>
          </div>
        )}
      </div>
    </div>
  );
};
