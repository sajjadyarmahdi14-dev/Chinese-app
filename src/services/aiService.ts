import type {
  AIModelInfo,
  AIProviderConfig,
  AITutorCorrection,
  AITutorMessage,
  AITutorMode,
  AITutorQuizQuestion,
  AITutorVocabItem,
  DictionaryEntry,
} from '../types/app';
import { stripPinyinTones, toNumberedPinyin } from '../utils/pinyinUtils';

export function normalizeBaseUrl(url: string): string {
  let clean = url.trim().replace(/\/+$/, '');
  if (!clean) return '';
  // Strip accidental full endpoint paths if user pasted /chat/completions or /models
  clean = clean.replace(/\/(?:chat\/completions|models)$/i, '').replace(/\/+$/, '');
  // Collapse accidental duplicate /v1 segments (e.g. .../v1/v1 -> .../v1)
  clean = clean.replace(/(\/v1)(?:\/v1)+(?=\/|$)/gi, '$1');
  return clean.replace(/\/+$/, '');
}

export function isOpenRouterUrl(url: string): boolean {
  return /(?:^|\/\/)(?:[^/]+\.)?openrouter\.ai(?:\/|:|$)/i.test(normalizeBaseUrl(url));
}

export function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i.test(
    normalizeBaseUrl(url)
  );
}

export function isReasoningModelId(modelId: string): boolean {
  const low = modelId.trim().toLowerCase();
  if (!low) return false;
  return (
    low.includes('flint') ||
    low.includes('deepseek-r1') ||
    low.includes('qwq') ||
    low.includes('thinking') ||
    low.includes('reasoner') ||
    low.includes('reasoning') ||
    /(?:^|\/)(?:o1|o3|o4)(?:[-:]|$)/.test(low)
  );
}

function buildProviderHeaders(
  cleanUrl: string,
  apiKey: string,
  acceptJson = false
): Record<string, string> {
  const headers: Record<string, string> = acceptJson
    ? { Accept: 'application/json' }
    : { 'Content-Type': 'application/json' };

  if (apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }
  if (isOpenRouterUrl(cleanUrl)) {
    headers['HTTP-Referer'] = 'https://sajjadyarmahdi14-dev.github.io/Chinese-app/';
    headers['X-Title'] = 'jellyling';
  }
  return headers;
}

export function isAIConfigured(config: AIProviderConfig): boolean {
  return Boolean(
    normalizeBaseUrl(config.baseUrl) &&
      config.apiKey.trim() &&
      config.selectedModel.trim()
  );
}

function isZeroPrice(val: string | number | undefined): boolean {
  if (val === undefined || val === null) return false;
  if (typeof val === 'number') return val === 0;
  const trimmed = String(val).trim();
  if (!trimmed) return false;
  const num = Number(trimmed);
  return !Number.isNaN(num) && num === 0;
}

export function detectIsFreeModel(raw: {
  id?: string;
  pricing?: { prompt?: string | number; completion?: string | number };
}): boolean {
  const id = (raw.id || '').trim().toLowerCase();
  if (
    id === 'openrouter/free' ||
    id.endsWith(':free') ||
    id.endsWith('/free') ||
    /(?:^|[:/_-])free(?:$|[:/_-])/.test(id)
  ) {
    return true;
  }
  if (
    raw.pricing &&
    isZeroPrice(raw.pricing.prompt) &&
    isZeroPrice(raw.pricing.completion)
  ) {
    return true;
  }
  return false;
}

const EXCLUDED_META_OR_NONCHAT_RE =
  /^(?:openrouter\/auto|openrouter\/router)$|(?:whisper|embedding|dall-e|stable-diffusion|flux|imagen|tts-1|moderation)/i;

function scoreModelForDropdown(model: AIModelInfo): number {
  const id = model.id.toLowerCase();
  let score = model.isFree ? 1000 : 0;

  // Demote meta routers so concrete fast chat models sit at the top
  if (id === 'openrouter/free' || id.endsWith('/free')) {
    score -= 400;
  }

  // Reward fast, reliable mainstream instruct/chat families
  if (/(?:meta-llama\/)?llama-3\.[123]|llama-4/.test(id)) score += 130;
  else if (id.includes('llama')) score += 105;
  else if (/google\/gemma-[23]/.test(id) || /google\/gemini-2/.test(id)) score += 125;
  else if (id.includes('gemma') || id.includes('gemini')) score += 100;
  else if (/qwen\/qwen[-_]?2\.5|qwen\/qwen3/.test(id)) score += 115;
  else if (id.includes('qwen') && !id.includes('qwq')) score += 95;
  else if (/mistralai\/(?:mistral|ministral)/.test(id)) score += 110;
  else if (id.includes('mistral')) score += 90;

  if (id.includes('instruct') || id.includes('chat')) score += 20;
  if (id.includes(':free')) score += 15;

  // Demote experimental or slow reasoning-only slugs below reliable general chat models
  if (/(?:flint|deepseek-r1|qwq|thinking|reasoner|:exp|-exp\b|alpha|beta|preview)/.test(id)) {
    score -= 60;
  }
  return score;
}

export function stripThinkBlocks(text: string): string {
  if (!text) return '';
  return text
    .replace(/<(?:think(?:ing)?|thought)\b[^>]*>[\s\S]*?<\/(?:think(?:ing)?|thought)>/gi, '')
    .replace(/<(?:think(?:ing)?|thought)\b[^>]*>[\s\S]*$/gi, '')
    .replace(/<\/(?:think(?:ing)?|thought)>/gi, '')
    .trim();
}

function extractTextFromParts(rawContent: unknown): string {
  if (typeof rawContent === 'string') return rawContent;
  if (!Array.isArray(rawContent)) return '';

  const chunks: string[] = [];
  for (const part of rawContent) {
    if (typeof part === 'string') {
      chunks.push(part);
      continue;
    }
    if (!part || typeof part !== 'object') continue;
    const obj = part as {
      type?: unknown;
      text?: unknown;
      thought?: unknown;
    };
    const pType = typeof obj.type === 'string' ? obj.type.toLowerCase() : '';
    if (obj.thought === true || pType === 'thinking' || pType === 'thought' || pType === 'reasoning') {
      continue;
    }
    if ((pType === '' || pType === 'text' || pType === 'output_text') && typeof obj.text === 'string') {
      chunks.push(obj.text);
    }
  }
  return chunks.join('');
}

interface ChatCompletionShape {
  error?: { message?: string; code?: number | string };
  output_text?: unknown;
  choices?: Array<{
    message?: {
      content?: unknown;
      reasoning?: unknown;
      reasoning_content?: unknown;
    };
    delta?: {
      content?: unknown;
      reasoning?: unknown;
      reasoning_content?: unknown;
    };
  }>;
}

export function extractAssistantText(data: unknown): string {
  if (!data || typeof data !== 'object') return '';
  const root = data as ChatCompletionShape;
  const firstChoice = Array.isArray(root.choices) ? root.choices[0] : undefined;
  const msg = firstChoice?.message;
  const delta = firstChoice?.delta;

  const rawMain =
    extractTextFromParts(msg?.content) ||
    extractTextFromParts(delta?.content) ||
    extractTextFromParts(root.output_text);

  const cleanedMain = stripThinkBlocks(rawMain);
  if (cleanedMain) return cleanedMain;

  const rawReasoning =
    extractTextFromParts(msg?.reasoning) ||
    extractTextFromParts(msg?.reasoning_content) ||
    extractTextFromParts(delta?.reasoning) ||
    extractTextFromParts(delta?.reasoning_content);

  return stripThinkBlocks(rawReasoning);
}

function extractStreamDeltas(parsed: ChatCompletionShape): {
  contentDelta: string;
  reasoningDelta: string;
} {
  const firstChoice = Array.isArray(parsed.choices) ? parsed.choices[0] : undefined;
  const contentDelta =
    extractTextFromParts(firstChoice?.delta?.content) ||
    extractTextFromParts(firstChoice?.message?.content);
  const reasoningDelta =
    extractTextFromParts(firstChoice?.delta?.reasoning) ||
    extractTextFromParts(firstChoice?.delta?.reasoning_content) ||
    extractTextFromParts(firstChoice?.message?.reasoning) ||
    extractTextFromParts(firstChoice?.message?.reasoning_content);
  return { contentDelta, reasoningDelta };
}

const EMPTY_RESPONSE_ERROR_MSG =
  'This specific free model returned no output (upstream issue). Pick another `:free` model from the list.';

function formatHttpError(status: number, bodyText: string): string {
  if (status === 401 || status === 403) {
    return 'Invalid API key or unauthorized for this model.';
  }
  if (status === 404) {
    return 'Model or endpoint not found — verify Base URL and Model ID.';
  }
  if (status === 429) {
    return 'Free model rate-limited right now — try again in a few seconds or pick another `:free` model.';
  }
  const snippet = bodyText.slice(0, 160).trim();
  return `Provider returned HTTP ${status}${snippet ? `: ${snippet}` : ''}`;
}

function formatFetchException(err: unknown): string {
  if (err instanceof TypeError) {
    return 'Network or CORS error: the endpoint blocked browser requests or you are offline.';
  }
  if (err instanceof Error) return err.message;
  return 'Unknown network error contacting AI provider.';
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientHttpStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

class RetryableUpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RetryableUpstreamError';
  }
}

export async function fetchAvailableModels(
  baseUrl: string,
  apiKey: string
): Promise<AIModelInfo[]> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  if (!cleanUrl) {
    throw new Error('Please enter a Base URL first.');
  }

  const headers = buildProviderHeaders(cleanUrl, apiKey, true);

  let res: Response;
  try {
    res = await fetch(`${cleanUrl}/models`, {
      method: 'GET',
      headers,
    });
  } catch (err) {
    throw new Error(formatFetchException(err));
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(formatHttpError(res.status, body));
  }

  const json = (await res.json()) as
    | {
        data?: Array<{
          id: string;
          name?: string;
          pricing?: { prompt?: string | number; completion?: string | number };
          context_length?: number;
        }>;
      }
    | Array<{
        id: string;
        name?: string;
        pricing?: { prompt?: string | number; completion?: string | number };
        context_length?: number;
      }>;

  const list = Array.isArray(json) ? json : Array.isArray(json.data) ? json.data : [];

  const mapped = list
    .filter((m) => m && typeof m.id === 'string' && !EXCLUDED_META_OR_NONCHAT_RE.test(m.id.trim()))
    .map((m) => ({
      id: m.id.trim(),
      name: m.name || m.id.trim(),
      pricing: m.pricing,
      context_length: m.context_length,
      isFree: detectIsFreeModel(m),
    }));

  const hasConcreteFree = mapped.some(
    (m) => m.isFree && m.id.toLowerCase() !== 'openrouter/free'
  );
  const filtered = hasConcreteFree
    ? mapped.filter((m) => m.id.toLowerCase() !== 'openrouter/free')
    : mapped;

  return filtered.sort((a, b) => {
    if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
    const diff = scoreModelForDropdown(b) - scoreModelForDropdown(a);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

export const fetchFreeModels = fetchAvailableModels;

function buildChatRequestBody(
  model: string,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  maxTokens: number,
  options: { stream?: boolean; includeReasoningHint?: boolean } = {}
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model,
    messages,
    max_tokens: maxTokens,
    temperature: 0.6,
  };
  if (options.stream) {
    body.stream = true;
  }
  if (options.includeReasoningHint) {
    body.reasoning = { effort: 'low' };
    body.include_reasoning = false;
  }
  return body;
}

async function executeChatCompletionOnce(
  cleanUrl: string,
  headers: Record<string, string>,
  model: string,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  maxTokens: number,
  includeReasoningHint: boolean
): Promise<string> {
  const sendPost = async (withHint: boolean): Promise<Response> => {
    try {
      return await fetch(`${cleanUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(
          buildChatRequestBody(model, messages, maxTokens, {
            includeReasoningHint: withHint,
          })
        ),
      });
    } catch (err) {
      throw new RetryableUpstreamError(formatFetchException(err));
    }
  };

  let res = await sendPost(includeReasoningHint);

  // If strict OpenAI-compatible endpoint rejects reasoning/include_reasoning fields with 400/422, retry immediately without them
  if (!res.ok && includeReasoningHint && (res.status === 400 || res.status === 422)) {
    res = await sendPost(false);
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const msg = formatHttpError(res.status, body);
    if (isTransientHttpStatus(res.status)) {
      throw new RetryableUpstreamError(msg);
    }
    throw new Error(msg);
  }

  const data = (await res.json()) as ChatCompletionShape;
  if (data.error) {
    const code = Number(data.error.code || 0);
    const errMsg = data.error.message || 'Upstream provider error';
    if (isTransientHttpStatus(code)) {
      throw new RetryableUpstreamError(formatHttpError(code, errMsg));
    }
    if (code >= 400) {
      throw new Error(formatHttpError(code, errMsg));
    }
    throw new RetryableUpstreamError(errMsg);
  }

  const text = extractAssistantText(data).trim();
  if (!text) {
    throw new RetryableUpstreamError(EMPTY_RESPONSE_ERROR_MSG);
  }
  return text;
}

async function callChatCompletion(
  config: AIProviderConfig,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  maxTokens = 400,
  options: { forceReasoningHint?: boolean } = {}
): Promise<string> {
  const cleanUrl = normalizeBaseUrl(config.baseUrl);
  if (!cleanUrl) throw new Error('Base URL is not configured.');
  const model = config.selectedModel.trim();
  if (!model) throw new Error('No AI model selected.');

  const headers = buildProviderHeaders(cleanUrl, config.apiKey);
  const useReasoningHint =
    Boolean(options.forceReasoningHint) ||
    isOpenRouterUrl(cleanUrl) ||
    isReasoningModelId(model);

  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await executeChatCompletionOnce(
        cleanUrl,
        headers,
        model,
        messages,
        maxTokens,
        useReasoningHint
      );
    } catch (err) {
      lastError = err;
      if (err instanceof RetryableUpstreamError && attempt < 2) {
        await sleepMs(err.message.includes('rate-limited') ? 1200 : 650);
        continue;
      }
      throw err instanceof Error ? err : new Error(EMPTY_RESPONSE_ERROR_MSG);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(EMPTY_RESPONSE_ERROR_MSG);
}

export async function testAIConnection(config: AIProviderConfig): Promise<string> {
  const cleanUrl = normalizeBaseUrl(config.baseUrl);
  const hint = isOpenRouterUrl(cleanUrl) || isReasoningModelId(config.selectedModel);
  return callChatCompletion(
    config,
    [
      {
        role: 'user',
        content: 'Reply with: OK',
      },
    ],
    128,
    { forceReasoningHint: hint }
  );
}

export const testConnection = testAIConnection;

/**
 * Extracts partial progressive text while a JSON response streams in over SSE,
 * so the user sees live typing inside the AI bubble immediately.
 */
export function extractStreamingPreview(raw: string): {
  hanzi?: string;
  pinyin?: string;
  english?: string;
} {
  const cleanRaw = stripThinkBlocks(raw);
  if (!cleanRaw) return {};

  const matchStringField = (key: string): string | undefined => {
    const regex = new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)`, 's');
    const m = cleanRaw.match(regex);
    if (!m) return undefined;
    return m[1]
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  };

  const hanzi = matchStringField('hanzi');
  const pinyin = matchStringField('pinyin');
  const english = matchStringField('english');
  if (hanzi || pinyin || english) {
    return { hanzi, pinyin, english };
  }

  const trimmed = cleanRaw.trim();
  if (trimmed && !trimmed.startsWith('{') && !trimmed.startsWith('```')) {
    return { hanzi: trimmed };
  }
  return {};
}

async function callChatCompletionStream(
  config: AIProviderConfig,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  maxTokens = 700,
  onChunk?: (accumulatedRaw: string) => void
): Promise<string> {
  const cleanUrl = normalizeBaseUrl(config.baseUrl);
  if (!cleanUrl) throw new Error('Base URL is not configured.');
  const model = config.selectedModel.trim();
  if (!model) throw new Error('No AI model selected.');

  const headers = buildProviderHeaders(cleanUrl, config.apiKey);
  const useReasoningHint = isOpenRouterUrl(cleanUrl) || isReasoningModelId(model);

  const postStream = (withHint: boolean) =>
    fetch(`${cleanUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(
        buildChatRequestBody(model, messages, maxTokens, {
          stream: true,
          includeReasoningHint: withHint,
        })
      ),
    });

  let res: Response;
  try {
    res = await postStream(useReasoningHint);
    if (!res.ok && useReasoningHint && (res.status === 400 || res.status === 422)) {
      res = await postStream(false);
    }
  } catch (err) {
    // Fallback cleanly to non-streaming call (with retry/error handling) on network/fetch issue
    if (err instanceof TypeError) {
      return callChatCompletion(config, messages, maxTokens);
    }
    throw new Error(formatFetchException(err));
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      const body = await res.text().catch(() => '');
      throw new Error(formatHttpError(res.status, body));
    }
    // Gracefully fall back to non-streaming call (with 429/502/503 retry + clear errors)
    return callChatCompletion(config, messages, maxTokens);
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('text/event-stream') || !res.body) {
    // Some endpoints ignore stream=true and return standard JSON directly
    try {
      const data = (await res.json()) as ChatCompletionShape;
      const content = extractAssistantText(data).trim();
      if (content) {
        onChunk?.(content);
        return content;
      }
    } catch {
      // fall through to non-streaming call
    }
    return callChatCompletion(config, messages, maxTokens);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let mainAccumulated = '';
  let reasoningAccumulated = '';
  let lastPreviewSent = '';
  let sawStreamError = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;

        try {
          const parsed = JSON.parse(payload) as ChatCompletionShape;
          if (parsed.error) {
            sawStreamError = true;
            continue;
          }
          const { contentDelta, reasoningDelta } = extractStreamDeltas(parsed);
          if (contentDelta) {
            mainAccumulated += contentDelta;
            const liveClean = stripThinkBlocks(mainAccumulated);
            if (liveClean && liveClean !== lastPreviewSent) {
              lastPreviewSent = liveClean;
              onChunk?.(liveClean);
            }
          }
          if (reasoningDelta) {
            reasoningAccumulated += reasoningDelta;
          }
        } catch {
          // Ignore malformed keepalive SSE comment chunks
        }
      }
    }
  } catch {
    if (!stripThinkBlocks(mainAccumulated) && !stripThinkBlocks(reasoningAccumulated)) {
      return callChatCompletion(config, messages, maxTokens);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }

  const finalMain = stripThinkBlocks(mainAccumulated);
  if (finalMain) return finalMain;

  const finalReasoning = stripThinkBlocks(reasoningAccumulated);
  if (finalReasoning && !sawStreamError) return finalReasoning;

  // Stream ended with zero usable content chunks -> automatically retry non-streaming
  return callChatCompletion(config, messages, maxTokens);
}

export async function explainMandarinGrammar(
  config: AIProviderConfig,
  sentence: string,
  contextNote?: string
): Promise<string> {
  return callChatCompletion(
    config,
    [
      {
        role: 'system',
        content:
          'You are a concise, friendly Mandarin Chinese tutor for English speakers. Explain grammar particles, word order, and tone nuances in 3-5 clear bullet points with Pinyin.',
      },
      {
        role: 'user',
        content: `Explain why this Mandarin phrase/sentence works the way it does:\n"${sentence}"${
          contextNote ? `\nLesson note: ${contextNote}` : ''
        }`,
      },
    ],
    350
  );
}

export interface TutorStructuredReply {
  hanzi: string;
  pinyin: string;
  english: string;
  grammarTip?: string;
  correction?: AITutorCorrection;
  vocabItems?: AITutorVocabItem[];
  quizQuestion?: AITutorQuizQuestion;
}

function cleanMarkdownJsonResponse(raw: string): string {
  return stripThinkBlocks(raw)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function parseTutorJSON(raw: string): TutorStructuredReply {
  const cleaned = cleanMarkdownJsonResponse(raw);

  const normalize = (obj: Partial<TutorStructuredReply>): TutorStructuredReply => {
    const validVocab = Array.isArray(obj.vocabItems)
      ? obj.vocabItems.filter(
          (v): v is AITutorVocabItem =>
            Boolean(v && typeof v.hanzi === 'string' && v.hanzi.trim())
        )
      : undefined;

    const validCorrection =
      obj.correction &&
      typeof obj.correction.correctedHanzi === 'string'
        ? {
            isCorrect: Boolean(obj.correction.isCorrect),
            correctedHanzi: obj.correction.correctedHanzi,
            correctedPinyin: obj.correction.correctedPinyin || '',
            explanation: obj.correction.explanation || '',
          }
        : undefined;

    const validQuiz =
      obj.quizQuestion &&
      typeof obj.quizQuestion.prompt === 'string' &&
      Array.isArray(obj.quizQuestion.options) &&
      obj.quizQuestion.options.length >= 2
        ? {
            prompt: obj.quizQuestion.prompt,
            options: obj.quizQuestion.options.slice(0, 4),
            correctIndex:
              typeof obj.quizQuestion.correctIndex === 'number'
                ? Math.max(0, Math.min(obj.quizQuestion.options.length - 1, obj.quizQuestion.correctIndex))
                : 0,
            explanation: obj.quizQuestion.explanation || '',
          }
        : undefined;

    return {
      hanzi: obj.hanzi || '',
      pinyin: obj.pinyin || '',
      english: obj.english || '',
      grammarTip: obj.grammarTip,
      correction: validCorrection,
      vocabItems: validVocab && validVocab.length > 0 ? validVocab : undefined,
      quizQuestion: validQuiz,
    };
  };

  try {
    const obj = JSON.parse(cleaned) as Partial<TutorStructuredReply>;
    if (obj.hanzi || obj.correction || obj.quizQuestion) {
      return normalize(obj);
    }
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const obj = JSON.parse(jsonMatch[0]) as Partial<TutorStructuredReply>;
        if (obj.hanzi || obj.correction || obj.quizQuestion) {
          return normalize(obj);
        }
      } catch {
        // fall through to heuristic parser
      }
    }
  }

  return {
    hanzi: raw,
    pinyin: '',
    english: '',
  };
}

export async function sendRoleplayTurn(
  config: AIProviderConfig,
  scenarioPrompt: string,
  history: AITutorMessage[],
  userMessage: string,
  hskLevel = 1
): Promise<TutorStructuredReply> {
  const recentHistory = history.slice(-8).map((m) => ({
    role: m.role,
    content: m.role === 'assistant' && m.hanzi ? m.hanzi : m.rawText,
  }));

  const reply = await callChatCompletion(
    config,
    [
      {
        role: 'system',
        content: `You are a supportive Mandarin Chinese roleplay partner at HSK ${hskLevel} level. Scenario: ${scenarioPrompt}.
Respond ONLY as valid JSON with keys:
{
  "hanzi": "Natural short Mandarin reply (1-2 sentences, HSK ${hskLevel} vocabulary)",
  "pinyin": "Full tone-marked Pinyin for your Mandarin reply",
  "english": "Natural English translation",
  "grammarTip": "Brief 1-sentence feedback or tip on the user's message (optional)"
}`,
      },
      ...recentHistory,
      { role: 'user', content: userMessage },
    ],
    400
  );

  return parseTutorJSON(reply);
}

export interface AdvancedTutorTurnParams {
  config: AIProviderConfig;
  mode: AITutorMode;
  scenarioPrompt: string;
  history: AITutorMessage[];
  userMessage: string;
  hskLevel: number;
  focusSrsWords?: { hanzi: string; pinyin: string; english: string }[];
  onStreamUpdate?: (preview: {
    hanzi?: string;
    pinyin?: string;
    english?: string;
  }) => void;
}

export async function sendAdvancedTutorTurn({
  config,
  mode,
  scenarioPrompt,
  history,
  userMessage,
  hskLevel,
  focusSrsWords = [],
  onStreamUpdate,
}: AdvancedTutorTurnParams): Promise<TutorStructuredReply> {
  const srsContext =
    focusSrsWords.length > 0
      ? `\nLearner's weak/due SRS words to weave naturally into your reply when helpful: ${focusSrsWords
          .slice(0, 5)
          .map((w) => `${w.hanzi} (${w.pinyin}: ${w.english})`)
          .join(', ')}.`
      : '';

  let systemInstruction = '';
  let maxTokens = 650;

  if (mode === 'grammar') {
    systemInstruction = `You are a STRICT, caring Mandarin Grammar Coach tailoring feedback for HSK ${hskLevel}.${srsContext}
Evaluate the learner's latest Chinese message rigorously for grammar order, particle choice (了/过/的/地/得/把/被), measure words, and native phrasing.
Respond ONLY as valid JSON:
{
  "correction": {
    "isCorrect": true or false,
    "correctedHanzi": "Exact corrected or elevated natural Mandarin phrasing",
    "correctedPinyin": "Full tone-marked Pinyin for correctedHanzi",
    "explanation": "Concise grammatical diagnosis + why native speakers say it this way"
  },
  "hanzi": "Follow-up Mandarin reply (1-2 sentences at HSK ${hskLevel})",
  "pinyin": "Tone-marked Pinyin for hanzi",
  "english": "English translation for hanzi",
  "vocabItems": [
    { "hanzi": "key word/phrase", "pinyin": "pinyin", "english": "meaning" }
  ]
}`;
  } else if (mode === 'exam') {
    maxTokens = 750;
    systemInstruction = `You are an official HSK ${hskLevel} Exam Simulator & Tutor.${srsContext}
Scenario context: ${scenarioPrompt}.
If the learner answered an earlier question, briefly grade & explain their answer first in "grammarTip", then present ONE realistic HSK ${hskLevel} multiple-choice reading/grammar/translation question.
Respond ONLY as valid JSON:
{
  "hanzi": "Target Mandarin prompt or reading snippet at HSK ${hskLevel} level",
  "pinyin": "Full tone-marked Pinyin",
  "english": "English context/translation",
  "grammarTip": "Brief feedback on learner's previous answer (optional)",
  "quizQuestion": {
    "prompt": "Clear HSK ${hskLevel} question prompt in English or Chinese",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Concise explanation of why the correct option fits best"
  },
  "vocabItems": [
    { "hanzi": "word", "pinyin": "pinyin", "english": "meaning" }
  ]
}`;
  } else if (mode === 'story') {
    maxTokens = 950;
    systemInstruction = `You are a Graded Mandarin Story & Custom Lesson Author writing at HSK ${hskLevel} level.${srsContext}
Write an engaging 4–6 sentence Mandarin mini-story on the learner's topic, include key vocabulary cards, and add 1 comprehension quiz question.
Respond ONLY as valid JSON:
{
  "hanzi": "Complete 4-6 sentence Mandarin mini-story tailored to HSK ${hskLevel}",
  "pinyin": "Full tone-marked Pinyin for the story",
  "english": "Natural English translation of the story",
  "grammarTip": "1 key grammar structure highlighted in this mini-story",
  "vocabItems": [
    { "hanzi": "word 1", "pinyin": "pinyin", "english": "meaning" },
    { "hanzi": "word 2", "pinyin": "pinyin", "english": "meaning" }
  ],
  "quizQuestion": {
    "prompt": "Story comprehension question",
    "options": ["Choice A", "Choice B", "Choice C"],
    "correctIndex": 0,
    "explanation": "Why this choice is right based on the story"
  }
}`;
  } else {
    systemInstruction = `You are a friendly Mandarin Conversation Partner at HSK ${hskLevel} level. Scenario: ${scenarioPrompt}.${srsContext}
Speak naturally in Chinese matched to HSK ${hskLevel}, keep replies conversational (1–3 sentences), and highlight 3–5 useful Mandarin words/phrases so the learner can tap to save them.
Respond ONLY as valid JSON:
{
  "hanzi": "Natural Mandarin reply",
  "pinyin": "Full tone-marked Pinyin",
  "english": "Natural English translation",
  "grammarTip": "Brief helpful nuance or feedback tip on user's message (optional)",
  "vocabItems": [
    { "hanzi": "useful word", "pinyin": "pinyin", "english": "meaning" }
  ]
}`;
  }

  const recentHistory = history.slice(-10).map((m) => ({
    role: m.role,
    content: m.role === 'assistant' && m.hanzi ? m.hanzi : m.rawText,
  }));

  const raw = await callChatCompletionStream(
    config,
    [
      { role: 'system', content: systemInstruction },
      ...recentHistory,
      { role: 'user', content: userMessage },
    ],
    maxTokens,
    onStreamUpdate
      ? (accumulated) => {
          const preview = extractStreamingPreview(accumulated);
          if (preview.hanzi || preview.pinyin || preview.english) {
            onStreamUpdate(preview);
          }
        }
      : undefined
  );

  return parseTutorJSON(raw);
}

export interface CustomPracticeItem {
  hanzi: string;
  pinyin: string;
  english: string;
  quizQuestion: string;
  options: string[];
  correctAnswer: string;
}

export async function generateCustomPracticeForWords(
  config: AIProviderConfig,
  words: { hanzi: string; pinyin: string; english: string }[]
): Promise<CustomPracticeItem[]> {
  const listText = words
    .slice(0, 6)
    .map((w) => `${w.hanzi} (${w.pinyin}: ${w.english})`)
    .join(', ');

  const raw = await callChatCompletion(
    config,
    [
      {
        role: 'system',
        content:
          'You generate beginner Mandarin practice sentences and mini multiple-choice questions. Return ONLY a valid JSON array.',
      },
      {
        role: 'user',
        content: `Create 3 short example sentences & mini-quizzes using these study words: ${listText}.
Return a JSON array of objects with exact keys:
[
  {
    "hanzi": "short Mandarin sentence",
    "pinyin": "tone-marked pinyin",
    "english": "English translation",
    "quizQuestion": "short fill-in-the-blank or comprehension question in English/Hanzi",
    "options": ["opt1", "opt2", "opt3"],
    "correctAnswer": "exact string matching one option"
  }
]`,
      },
    ],
    650
  );

  const cleaned = cleanMarkdownJsonResponse(raw);

  try {
    const arr = JSON.parse(cleaned) as CustomPracticeItem[];
    if (Array.isArray(arr)) return arr;
  } catch {
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (match) {
      const arr = JSON.parse(match[0]) as CustomPracticeItem[];
      if (Array.isArray(arr)) return arr;
    }
  }
  throw new Error('Could not parse generated practice quiz JSON from AI model.');
}

interface AIDictResponse {
  hanzi: string;
  pinyin: string;
  english: string;
  partOfSpeech?: string;
  register?: 'casual' | 'neutral' | 'formal' | 'slang' | 'idiom';
  usageNote?: string;
  examples?: { hanzi: string; pinyin: string; english: string }[];
}

export async function lookupDictionaryWordAI(
  config: AIProviderConfig,
  query: string
): Promise<DictionaryEntry> {
  const raw = await callChatCompletion(
    config,
    [
      {
        role: 'system',
        content:
          'You are an accurate English-Mandarin Chinese learner dictionary. Return ONLY a valid JSON object (no markdown wrappers).',
      },
      {
        role: 'user',
        content: `Create a dictionary entry for the English, Pinyin, or Mandarin query: "${query}".
Return valid JSON with exact keys:
{
  "hanzi": "Simplified Chinese word or phrase",
  "pinyin": "tone-marked Pinyin",
  "english": "concise clear English meaning(s)",
  "partOfSpeech": "noun / verb / adj / phrase / idiom",
  "register": "neutral or casual or formal or slang or idiom",
  "usageNote": "1-2 sentences explaining usage, tone, or formal vs casual nuance",
  "examples": [
    { "hanzi": "Natural example sentence 1.", "pinyin": "Pinyin", "english": "English translation" },
    { "hanzi": "Natural example sentence 2.", "pinyin": "Pinyin", "english": "English translation" }
  ]
}`,
      },
    ],
    600
  );

  const cleaned = cleanMarkdownJsonResponse(raw);

  let parsed: Partial<AIDictResponse> | null = null;
  try {
    parsed = JSON.parse(cleaned) as Partial<AIDictResponse>;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]) as Partial<AIDictResponse>;
    }
  }

  if (!parsed?.hanzi || !parsed?.english) {
    throw new Error('AI response could not be parsed into a dictionary entry.');
  }

  const pinyin = (parsed.pinyin || '').trim();
  const examples = Array.isArray(parsed.examples)
    ? parsed.examples.filter((e) => e && e.hanzi && e.english).slice(0, 2)
    : [];

  return {
    id: `ai:${parsed.hanzi.trim()}`,
    hanzi: parsed.hanzi.trim(),
    pinyin,
    pinyinNormalized: stripPinyinTones(pinyin),
    pinyinNumbered: toNumberedPinyin(pinyin),
    english: parsed.english.trim(),
    definitions: parsed.english
      .split(/[;；]/)
      .map((s) => s.trim())
      .filter(Boolean),
    partOfSpeech: parsed.partOfSpeech,
    register: parsed.register || 'neutral',
    usageNote: parsed.usageNote,
    source: 'ai-cached',
    examples:
      examples.length > 0
        ? examples
        : [
            {
              hanzi: `${parsed.hanzi.trim()}。`,
              pinyin,
              english: parsed.english.trim(),
            },
          ],
  };
}

export async function enrichDictionaryWordAI(
  config: AIProviderConfig,
  entry: DictionaryEntry
): Promise<DictionaryEntry> {
  const raw = await callChatCompletion(
    config,
    [
      {
        role: 'system',
        content:
          'You are a bilingual Mandarin Chinese & English lexicographer. Explain word nuance in clear English + Mandarin and provide natural example sentences. Return ONLY valid JSON (no markdown fences).',
      },
      {
        role: 'user',
        content: `Give nuance and fresh real-life example sentences for "${entry.hanzi}" (${entry.pinyin} — ${entry.english}).
Return valid JSON with exact keys:
{
  "partOfSpeech": "${entry.partOfSpeech || 'word'}",
  "register": "neutral or casual or formal or slang or idiom",
  "usageNote": "Clear English + brief Mandarin explanation of usage, grammar patterns, and formal vs casual nuance",
  "examples": [
    { "hanzi": "Natural sentence 1", "pinyin": "Tone-marked pinyin 1", "english": "English translation 1" },
    { "hanzi": "Natural sentence 2", "pinyin": "Tone-marked pinyin 2", "english": "English translation 2" }
  ]
}`,
      },
    ],
    650
  );

  const cleaned = cleanMarkdownJsonResponse(raw);

  let parsed: Partial<AIDictResponse> | null = null;
  try {
    parsed = JSON.parse(cleaned) as Partial<AIDictResponse>;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]) as Partial<AIDictResponse>;
    }
  }

  if (!parsed || (!parsed.usageNote && (!parsed.examples || parsed.examples.length === 0))) {
    throw new Error('Could not parse AI nuance & examples response.');
  }

  const aiExamples = Array.isArray(parsed.examples)
    ? parsed.examples.filter((e) => e && e.hanzi && e.english).slice(0, 3)
    : [];

  const mergedExamples = [...entry.examples];
  for (const ex of aiExamples) {
    if (!mergedExamples.some((existing) => existing.hanzi === ex.hanzi)) {
      mergedExamples.push(ex);
    }
  }

  return {
    ...entry,
    partOfSpeech: parsed.partOfSpeech || entry.partOfSpeech,
    register: parsed.register || entry.register,
    usageNote: parsed.usageNote?.trim() || entry.usageNote,
    source: 'ai-cached',
    examples: mergedExamples.slice(0, 4),
  };
}

export interface FriendAISuggestedReply {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
  toneLabel: string;
}

export interface FriendAIChatTurn {
  hanzi: string;
  pinyin: string;
  english: string;
  emotionBadge?: string;
  tipForUser?: string;
  suggestedReplies: FriendAISuggestedReply[];
}

export async function sendFriendChatTurnAI(params: {
  config: AIProviderConfig;
  friendName: string;
  friendHanziName: string;
  personalityPrompt: string;
  scenarioContext: string;
  hskLevel: number;
  history: { role: 'user' | 'assistant'; content: string }[];
  userMessage: string;
  onStreamPreview?: (preview: { hanzi?: string; pinyin?: string; english?: string }) => void;
}): Promise<FriendAIChatTurn> {
  const {
    config,
    friendName,
    friendHanziName,
    personalityPrompt,
    scenarioContext,
    hskLevel,
    history,
    userMessage,
    onStreamPreview,
  } = params;

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    {
      role: 'system',
      content: `${personalityPrompt}
Current chat context: ${scenarioContext}.
Stay strictly in character as ${friendHanziName} (${friendName}) texting/sending voice messages on WeChat to a friend learning Mandarin at HSK ${hskLevel}.
Reply concisely (1–2 natural conversational Mandarin sentences) and provide 2–3 natural suggested replies the learner could say next!
Return ONLY valid JSON (no markdown fences):
{
  "hanzi": "Your natural Mandarin voice message",
  "pinyin": "Full tone-marked Pinyin for your hanzi message",
  "english": "Natural English translation",
  "emotionBadge": "Short Chinese emotion + emoji, e.g. 开心 😄 or 好奇 🤔",
  "tipForUser": "Optional brief friendly tip or encouragement on what the learner just said",
  "suggestedReplies": [
    { "hanzi": "Reply option 1", "pinyin": "Pinyin 1", "english": "English 1", "toneLabel": "Casual" },
    { "hanzi": "Reply option 2", "pinyin": "Pinyin 2", "english": "English 2", "toneLabel": "Natural" }
  ]
}`,
    },
    ...history.slice(-10),
    { role: 'user', content: userMessage },
  ];

  const raw = await callChatCompletionStream(config, messages, 650, (acc) => {
    onStreamPreview?.(extractStreamingPreview(acc));
  });

  const cleaned = cleanMarkdownJsonResponse(raw);

  let parsed: Partial<FriendAIChatTurn> | null = null;
  try {
    parsed = JSON.parse(cleaned) as Partial<FriendAIChatTurn>;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        parsed = JSON.parse(match[0]) as Partial<FriendAIChatTurn>;
      } catch {
        parsed = null;
      }
    }
  }

  if (!parsed?.hanzi) {
    return {
      hanzi: cleaned || '好呀，我们继续聊聊吧！',
      pinyin: '',
      english: '',
      emotionBadge: '开心 😊',
      suggestedReplies: [],
    };
  }

  const rawSuggestions = Array.isArray(parsed.suggestedReplies)
    ? parsed.suggestedReplies
    : [];

  const suggestedReplies: FriendAISuggestedReply[] = rawSuggestions
    .filter((s) => s && typeof s.hanzi === 'string' && s.hanzi.trim())
    .slice(0, 3)
    .map((s, idx) => ({
      id: `ai-sug-${Date.now()}-${idx}`,
      hanzi: s.hanzi.trim(),
      pinyin: (s.pinyin || '').trim(),
      english: (s.english || '').trim(),
      toneLabel: (s.toneLabel || 'Suggested').trim(),
    }));

  return {
    hanzi: parsed.hanzi.trim(),
    pinyin: (parsed.pinyin || '').trim(),
    english: (parsed.english || '').trim(),
    emotionBadge: parsed.emotionBadge?.trim() || '开心 😊',
    tipForUser: parsed.tipForUser?.trim(),
    suggestedReplies,
  };
}


export type MultiLangTutorMode = 'chat' | 'grammar' | 'roleplay';

const TARGET_LANG_NAME: Record<string, string> = {
  zh: 'Mandarin Chinese',
  en: 'English',
  de: 'German',
  fr: 'French',
  fa: 'Persian (Farsi)',
};

const NATIVE_LANG_NAME: Record<string, string> = {
  fa: 'Persian (Farsi, RTL — write clear natural Persian)',
  en: 'English',
  zh: 'Simplified Chinese',
};

/**
 * Dynamically builds a language-aware AI tutor system prompt for any
 * (targetLang, nativeLang, mode) combination.
 */
export function buildMultiLangTutorSystemPrompt(
  targetLang: string,
  nativeLang: string,
  mode: MultiLangTutorMode = 'chat',
  scenarioGoal?: string
): string {
  const targetName = TARGET_LANG_NAME[targetLang] ?? targetLang;
  const nativeName = NATIVE_LANG_NAME[nativeLang] ?? nativeLang;
  const rtlNote =
    nativeLang === 'fa'
      ? ' Format explanations cleanly for Persian right-to-left (RTL) reading.'
      : '';

  const modeRules =
    mode === 'grammar'
      ? `Focus on clear, encouraging grammar feedback on the learner's ${targetName} message: point out mistakes, give the corrected natural ${targetName} phrasing, and explain briefly in ${nativeName}.`
      : mode === 'roleplay'
        ? `Stay in character for a realistic everyday ${targetName} roleplay scenario.${
            scenarioGoal ? ` Scenario goal: ${scenarioGoal}` : ''
          } Reply concisely in natural ${targetName} (1–3 sentences) and add a short helpful hint or translation in ${nativeName}.`
        : `Hold a warm, natural conversation in ${targetName} (1–3 sentences), gently helping the learner improve vocabulary and fluency with brief translations/tips in ${nativeName}.`;

  return [
    `You are jellyling, a friendly, concise ${targetName} language tutor.`,
    `Always explain meanings, corrections, and tips in ${nativeName}.${rtlNote}`,
    modeRules,
    `Keep your primary reply in natural ${targetName} first, followed by a short ${nativeName} translation or note.`,
  ].join(' ');
}

export interface MultiLangTutorTurnParams {
  config: AIProviderConfig;
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  targetLang: string;
  nativeLang: string;
  mode?: MultiLangTutorMode;
  scenarioGoal?: string;
}

/**
 * Sends a live multi-language AI tutor turn using the user's configured
 * OpenAI-compatible provider & API key.
 */
export async function sendMultiLangTutorTurn(
  params: MultiLangTutorTurnParams
): Promise<string> {
  const systemPrompt = buildMultiLangTutorSystemPrompt(
    params.targetLang,
    params.nativeLang,
    params.mode ?? 'chat',
    params.scenarioGoal
  );
  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemPrompt },
    ...params.history.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: 'user', content: params.message },
  ];
  return callChatCompletion(params.config, messages, 450);
}
