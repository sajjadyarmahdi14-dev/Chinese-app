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
  return url.trim().replace(/\/+$/, '');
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
  const id = (raw.id || '').toLowerCase();
  if (id.endsWith(':free') || id.includes('free')) {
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

function formatHttpError(status: number, bodyText: string): string {
  if (status === 401 || status === 403) {
    return `Authentication failed (HTTP ${status}). Check your API key.`;
  }
  if (status === 404) {
    return 'Endpoint not found (HTTP 404). Verify your Base URL ends with /v1 (e.g. https://openrouter.ai/api/v1).';
  }
  if (status === 429) {
    return 'Rate limit hit (HTTP 429). Wait a moment or try another free model.';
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

export async function fetchAvailableModels(
  baseUrl: string,
  apiKey: string
): Promise<AIModelInfo[]> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  if (!cleanUrl) {
    throw new Error('Please enter a Base URL first.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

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

  const json = (await res.json()) as {
    data?: Array<{
      id: string;
      name?: string;
      pricing?: { prompt?: string | number; completion?: string | number };
      context_length?: number;
    }>;
  } | Array<{
    id: string;
    name?: string;
    pricing?: { prompt?: string | number; completion?: string | number };
    context_length?: number;
  }>;

  const list = Array.isArray(json) ? json : Array.isArray(json.data) ? json.data : [];

  return list
    .filter((m) => m && typeof m.id === 'string')
    .map((m) => ({
      id: m.id,
      name: m.name || m.id,
      pricing: m.pricing,
      context_length: m.context_length,
      isFree: detectIsFreeModel(m),
    }))
    .sort((a, b) => {
      if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
}

async function callChatCompletion(
  config: AIProviderConfig,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  maxTokens = 400
): Promise<string> {
  const cleanUrl = normalizeBaseUrl(config.baseUrl);
  if (!cleanUrl) throw new Error('Base URL is not configured.');
  if (!config.selectedModel.trim()) throw new Error('No AI model selected.');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  let res: Response;
  try {
    res = await fetch(`${cleanUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.selectedModel.trim(),
        messages,
        max_tokens: maxTokens,
        temperature: 0.6,
      }),
    });
  } catch (err) {
    throw new Error(formatFetchException(err));
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(formatHttpError(res.status, body));
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Model returned an empty response.');
  }
  return content;
}

export async function testAIConnection(config: AIProviderConfig): Promise<string> {
  return callChatCompletion(
    config,
    [
      {
        role: 'user',
        content: 'Reply with: OK',
      },
    ],
    5
  );
}

/**
 * Extracts partial progressive text while a JSON response streams in over SSE,
 * so the user sees live typing inside the AI bubble immediately.
 */
export function extractStreamingPreview(raw: string): {
  hanzi?: string;
  pinyin?: string;
  english?: string;
} {
  const matchStringField = (key: string): string | undefined => {
    const regex = new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)`, 's');
    const m = raw.match(regex);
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

  const trimmed = raw.trim();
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
  if (!config.selectedModel.trim()) throw new Error('No AI model selected.');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  let res: Response;
  try {
    res = await fetch(`${cleanUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.selectedModel.trim(),
        messages,
        max_tokens: maxTokens,
        temperature: 0.6,
        stream: true,
      }),
    });
  } catch (err) {
    // Fallback cleanly to non-streaming call on fetch issue
    if (err instanceof TypeError) {
      return callChatCompletion(config, messages, maxTokens);
    }
    throw new Error(formatFetchException(err));
  }

  if (!res.ok) {
    // Gracefully fallback to non-streaming if provider rejects stream=true
    try {
      return await callChatCompletion(config, messages, maxTokens);
    } catch {
      const body = await res.text().catch(() => '');
      throw new Error(formatHttpError(res.status, body));
    }
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('text/event-stream') || !res.body) {
    // Some endpoints ignore stream=true and return standard JSON directly
    try {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim();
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
  let accumulated = '';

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
          const parsed = JSON.parse(payload) as {
            choices?: Array<{
              delta?: { content?: string };
              message?: { content?: string };
            }>;
          };
          const delta =
            parsed.choices?.[0]?.delta?.content ??
            parsed.choices?.[0]?.message?.content ??
            '';
          if (delta) {
            accumulated += delta;
            onChunk?.(accumulated);
          }
        } catch {
          // Ignore malformed keepalive SSE comment chunks
        }
      }
    }
  } catch {
    if (!accumulated.trim()) {
      return callChatCompletion(config, messages, maxTokens);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }

  const trimmed = accumulated.trim();
  if (!trimmed) {
    return callChatCompletion(config, messages, maxTokens);
  }
  return trimmed;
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

function parseTutorJSON(raw: string): TutorStructuredReply {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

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

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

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

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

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

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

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

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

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
