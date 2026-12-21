import React, { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Search,
  Sparkles,
  Wifi,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AIModelInfo } from '../../types/app';
import {
  fetchFreeModels,
  isReasoningModelId,
  normalizeBaseUrl,
  testConnection,
} from '../../services/aiService';

const PROVIDER_PRESETS = [
  { label: 'OpenRouter', url: 'https://openrouter.ai/api/v1' },
  { label: 'Groq', url: 'https://api.groq.com/openai/v1' },
  { label: 'Ollama (Local)', url: 'http://localhost:11434/v1' },
];

export const AIProviderSettings: React.FC = () => {
  const { aiConfig, updateAIConfig, showToast } = useApp();

  const [showKey, setShowKey] = useState(false);
  const [models, setModels] = useState<AIModelInfo[]>([]);
  const [modelSearch, setModelSearch] = useState('');
  const [loadingModels, setLoadingModels] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const freeCount = useMemo(() => models.filter((m) => m.isFree).length, [models]);

  const visibleModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return models.filter((m) => {
      if (!aiConfig.showAllModels && !m.isFree) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        (m.name && m.name.toLowerCase().includes(q))
      );
    });
  }, [models, aiConfig.showAllModels, modelSearch]);

  const handleFindFreeModels = async () => {
    setLoadingModels(true);
    setStatusFeedback(null);
    try {
      const cleanUrl = normalizeBaseUrl(aiConfig.baseUrl);
      if (cleanUrl !== aiConfig.baseUrl) {
        updateAIConfig({ baseUrl: cleanUrl });
      }
      const list = await fetchFreeModels(cleanUrl, aiConfig.apiKey);
      setModels(list);
      const detectedFree = list.filter((m) => m.isFree);

      if (detectedFree.length > 0) {
        const currentModel = aiConfig.selectedModel.trim();
        if (!currentModel || currentModel === 'openrouter/free') {
          updateAIConfig({ selectedModel: detectedFree[0].id });
        }
        setStatusFeedback({
          type: 'success',
          text: `Found ${detectedFree.length} free model(s) out of ${list.length} total models (fast chat models prioritized first).`,
        });
      } else if (list.length > 0) {
        updateAIConfig({ showAllModels: true });
        if (!aiConfig.selectedModel.trim()) {
          updateAIConfig({ selectedModel: list[0].id });
        }
        setStatusFeedback({
          type: 'info',
          text: `Loaded ${list.length} model(s). No pricing/free metadata detected, so "Show All Models" was enabled.`,
        });
      } else {
        setStatusFeedback({
          type: 'error',
          text: 'Endpoint returned 0 models. Check your Base URL or permissions.',
        });
      }
    } catch (err) {
      setStatusFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to fetch /models.',
      });
    } finally {
      setLoadingModels(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setStatusFeedback(null);
    try {
      const cleanUrl = normalizeBaseUrl(aiConfig.baseUrl);
      const cleanModel = aiConfig.selectedModel.trim();
      const normalizedConfig = {
        ...aiConfig,
        baseUrl: cleanUrl,
        apiKey: aiConfig.apiKey.trim(),
        selectedModel: cleanModel,
      };
      if (
        cleanUrl !== aiConfig.baseUrl ||
        cleanModel !== aiConfig.selectedModel
      ) {
        updateAIConfig({ baseUrl: cleanUrl, selectedModel: cleanModel });
      }
      const reply = await testConnection(normalizedConfig);
      setStatusFeedback({
        type: 'success',
        text: `Connected! Model "${cleanModel}" responded: "${reply}"`,
      });
      showToast('AI Provider verified!');
    } catch (err) {
      setStatusFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Connection test failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Optional AI Tutor Provider (BYOK)
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
          Client-Side Only • Optional
        </span>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Core lessons, Practice Hub, Voice Studio, and SRS work 100% offline with zero API keys. Optionally connect any OpenAI-compatible endpoint (stored strictly in your browser&apos;s <code className="font-mono">localStorage</code>) to unlock AI roleplay, grammar explanations, and custom practice.
      </p>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-slate-500">Presets:</span>
        {PROVIDER_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => updateAIConfig({ baseUrl: p.url })}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              normalizeBaseUrl(aiConfig.baseUrl) === p.url
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Base URL & API Key */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
            Base URL (OpenAI-compatible /v1)
          </label>
          <input
            type="url"
            value={aiConfig.baseUrl}
            onChange={(e) => updateAIConfig({ baseUrl: e.target.value })}
            onBlur={() => {
              const clean = normalizeBaseUrl(aiConfig.baseUrl);
              if (clean && clean !== aiConfig.baseUrl) {
                updateAIConfig({ baseUrl: clean });
              }
            }}
            placeholder="https://openrouter.ai/api/v1"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
            API Key (saved only in localStorage)
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={aiConfig.apiKey}
              onChange={(e) => updateAIConfig({ apiKey: e.target.value })}
              placeholder="sk-... or gsk_... (optional for local Ollama)"
              autoComplete="off"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-3 pr-10 py-2 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? 'Hide API Key' : 'Show API Key'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Find Free Models & Test Connection Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loadingModels}
          onClick={() => void handleFindFreeModels()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
        >
          {loadingModels ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>Find Free Models</span>
        </button>

        <button
          type="button"
          disabled={testing || !aiConfig.selectedModel.trim()}
          onClick={() => void handleTestConnection()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition"
        >
          {testing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wifi className="h-3.5 w-3.5 text-emerald-500" />
          )}
          <span>Test Connection</span>
        </button>
      </div>

      {/* Searchable Model Picker */}
      <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Selected Model {models.length > 0 ? `(${freeCount} free detected)` : ''}
          </label>
          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={aiConfig.showAllModels}
              onChange={(e) => updateAIConfig({ showAllModels: e.target.checked })}
              className="rounded accent-emerald-600"
            />
            <span>Show All Models</span>
          </label>
        </div>

        {/* Manual or Selected Model Input + Quick Dropdown */}
        {visibleModels.length > 0 && (
          <select
            aria-label="Select detected AI model"
            value={
              visibleModels.some((m) => m.id === aiConfig.selectedModel)
                ? aiConfig.selectedModel
                : ''
            }
            onChange={(e) => {
              if (e.target.value) {
                updateAIConfig({ selectedModel: e.target.value });
              }
            }}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="">-- Pick a detected model or type custom ID below --</option>
            {visibleModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id}
                {m.isFree ? ' [FREE]' : ''}
              </option>
            ))}
          </select>
        )}

        <input
          type="text"
          value={aiConfig.selectedModel}
          onChange={(e) => updateAIConfig({ selectedModel: e.target.value })}
          placeholder="Type/paste any model ID (e.g. meta-llama/llama-3.3-70b-instruct:free)"
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
        />

        {models.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder="Filter detected models..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
              {visibleModels.length === 0 ? (
                <div className="p-3 text-center text-[11px] text-slate-400">
                  No matching models. Try enabling &quot;Show All Models&quot; above.
                </div>
              ) : (
                visibleModels.map((m) => {
                  const selected = aiConfig.selectedModel === m.id;
                  const reasoning = isReasoningModelId(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateAIConfig({ selectedModel: m.id })}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition ${
                        selected
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate font-mono text-[11px]">{m.id}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        {reasoning && (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            THINK
                          </span>
                        )}
                        {m.isFree && (
                          <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/70 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            FREE
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Feedback Status */}
      {statusFeedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            statusFeedback.type === 'success'
              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
              : statusFeedback.type === 'error'
                ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                : 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
          }`}
        >
          {statusFeedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : statusFeedback.type === 'error' ? (
            <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
          )}
          <span>{statusFeedback.text}</span>
        </div>
      )}
    </div>
  );
};
