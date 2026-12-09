import { extractAudioForWhisper } from '@/services/audioExtractor';
import { distributeWordsInRange } from '@/services/captionEditorOps';
import { applyLanguagePostProcessing } from '@/services/multilingualProcessor';
import type { CaptionSegment, CaptionWord, LanguageMode } from '@/types/caption';
import type { AiProviderId } from '@/types/project';

export type GeminiModelId = 'gemini-3.8-flash' | 'gemini-3.5-flash-lite' | 'gemini-2.5-flash';

export interface ByoProviderSpec {
  id: AiProviderId;
  name: string;
  badge: string;
  modelLabel: string;
  endpointSummary: string;
  wordTimestampsSupport: string;
  notes: string;
}

export const GEMINI_MODELS: readonly { id: GeminiModelId; label: string; hint: string }[] = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Recommended · Free Tier)',
    hint: 'Best accuracy for Hinglish, Hindi Devanagari & English',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Fastest · Free Tier)',
    hint: 'Ultra-low latency on Google AI Studio free tier',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Classic)',
    hint: 'Widely compatible across all Google AI Studio keys',
  },
];

export const BYO_PROVIDERS: readonly ByoProviderSpec[] = [
  {
    id: 'gemini',
    name: 'Google Gemini API',
    badge: 'Free Key Available',
    modelLabel: 'Gemini 3.8 Flash / 2.5 Flash',
    endpointSummary: 'generativelanguage.googleapis.com',
    wordTimestampsSupport: 'Segment & word-level timestamps via structured JSON',
    notes:
      'Get a free API key from Google AI Studio. Supports direct browser calls and excels at Hindi, English, and natural Roman Hinglish.',
  },
  {
    id: 'openai',
    name: 'OpenAI Whisper API',
    badge: 'BYO Key',
    modelLabel: 'whisper-1 (verbose_json)',
    endpointSummary: 'api.openai.com/v1/audio/transcriptions',
    wordTimestampsSupport: 'Native word & segment timestamps',
    notes:
      'Uses your personal OpenAI API key directly from the browser with word-level timing (extracted audio must be under 25 MB).',
  },
] as const;

/**
 * Strictly in-memory session key store. Keys are NEVER written to localStorage, sessionStorage, or IndexedDB.
 */
const sessionApiKeys = new Map<AiProviderId, string>();

export function setSessionApiKey(provider: AiProviderId, apiKey: string): void {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    sessionApiKeys.delete(provider);
    return;
  }
  sessionApiKeys.set(provider, trimmed);
}

export function getSessionApiKey(provider: AiProviderId): string {
  return sessionApiKeys.get(provider) ?? '';
}

export function hasSessionApiKey(provider: AiProviderId): boolean {
  return (sessionApiKeys.get(provider) ?? '').length > 0;
}

export function clearSessionApiKey(provider: AiProviderId): void {
  sessionApiKeys.delete(provider);
}

export function clearAllSessionApiKeys(): void {
  sessionApiKeys.clear();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function buildGeminiTranscriptionPrompt(language: LanguageMode): string {
  const langRule =
    language === 'hinglish'
      ? 'Transcribe verbatim in natural Roman Hinglish (Hindi words written cleanly in Latin/Roman letters mixed naturally with English words, e.g. "Guys, aaj main aapko ek amazing AI tool dikhane wala hoon."). Do NOT translate Hindi into English and do NOT convert spoken Hindi into Devanagari.'
      : language === 'hindi'
      ? 'Transcribe spoken Hindi verbatim in clean Devanagari script with natural punctuation, keeping English brand/technical words accurate.'
      : 'Transcribe spoken English verbatim with natural punctuation and accurate capitalization.';

  return `${langRule} Split speech into punchy, creator-friendly subtitle segments (3 to 6 words each) with precise start_seconds, end_seconds, and word-level timing entries in words[]. Only transcribe audible speech; skip silent gaps.`;
}

interface GeminiWordJson {
  word: string;
  start_seconds: number;
  end_seconds: number;
}

interface GeminiSegmentJson {
  start_seconds: number;
  end_seconds: number;
  text: string;
  words?: GeminiWordJson[];
}

export function parseGeminiSegmentsPayload(rawJsonText: string): CaptionSegment[] {
  const cleaned = rawJsonText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned) as { segments?: GeminiSegmentJson[] };
  if (!Array.isArray(parsed.segments)) {
    throw new Error('Gemini returned an unexpected format without caption segments.');
  }

  return parsed.segments
    .filter((s) => typeof s.text === 'string' && s.text.trim().length > 0)
    .map((s, idx) => {
      const start = Number(Math.max(0, Number(s.start_seconds) || 0).toFixed(3));
      const end = Number(Math.max(start + 0.15, Number(s.end_seconds) || start + 1).toFixed(3));
      const id = `gemini-seg-${idx}`;
      const text = s.text.trim();

      let words: CaptionWord[] = [];
      if (Array.isArray(s.words) && s.words.length > 0) {
        words = s.words
          .filter((w) => typeof w.word === 'string' && w.word.trim().length > 0)
          .map((w, wIdx) => {
            const wStart = Number(Math.max(start, Number(w.start_seconds) || start).toFixed(3));
            const wEnd = Number(
              Math.max(wStart + 0.04, Math.min(end, Number(w.end_seconds) || wStart + 0.15)).toFixed(3),
            );
            return {
              id: `${id}-w-${wIdx}`,
              text: w.word.trim(),
              start: wStart,
              end: wEnd,
            };
          });
      }

      if (words.length === 0) {
        words = distributeWordsInRange(text, start, end, id);
      }

      return {
        id,
        start,
        end,
        text,
        words,
      };
    });
}

interface OpenAiVerboseJson {
  text?: string;
  segments?: Array<{
    id?: number;
    start: number;
    end: number;
    text: string;
  }>;
  words?: Array<{
    word: string;
    start: number;
    end: number;
  }>;
}

export function parseOpenAiVerbosePayload(data: OpenAiVerboseJson): CaptionSegment[] {
  const rawSegments = data.segments ?? [];
  const rawWords = data.words ?? [];

  if (rawSegments.length === 0 && data.text?.trim()) {
    const id = 'oai-seg-0';
    return [
      {
        id,
        start: 0,
        end: 3,
        text: data.text.trim(),
        words: distributeWordsInRange(data.text.trim(), 0, 3, id),
      },
    ];
  }

  return rawSegments
    .filter((s) => s.text && s.text.trim().length > 0)
    .map((seg, segIdx) => {
      const id = `oai-seg-${segIdx}`;
      const start = Number(Math.max(0, seg.start).toFixed(3));
      const end = Number(Math.max(start + 0.1, seg.end).toFixed(3));
      const matchedWords: CaptionWord[] = rawWords
        .filter((w) => w.start >= start - 0.08 && w.end <= end + 0.08)
        .map((w, wIdx) => ({
          id: `${id}-w-${wIdx}`,
          text: w.word.trim(),
          start: Number(Math.max(0, w.start).toFixed(3)),
          end: Number(Math.max(w.start + 0.04, w.end).toFixed(3)),
        }))
        .filter((w) => w.text.length > 0);

      return {
        id,
        start,
        end,
        text: seg.text.trim(),
        words:
          matchedWords.length > 0
            ? matchedWords
            : distributeWordsInRange(seg.text.trim(), start, end, id),
      };
    });
}

const GEMINI_SCHEMA = {
  type: 'object',
  properties: {
    segments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          start_seconds: { type: 'number' },
          end_seconds: { type: 'number' },
          text: { type: 'string' },
          words: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                word: { type: 'string' },
                start_seconds: { type: 'number' },
                end_seconds: { type: 'number' },
              },
              required: ['word', 'start_seconds', 'end_seconds'],
            },
          },
        },
        required: ['start_seconds', 'end_seconds', 'text'],
      },
    },
  },
  required: ['segments'],
};

class GeminiModelNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiModelNotFoundError';
  }
}

async function callGeminiGenerateContent(
  apiKey: string,
  model: GeminiModelId,
  prompt: string,
  base64Audio: string,
  signal?: AbortSignal,
): Promise<string> {
  // Note: Only send CORS-allowed headers (Content-Type and x-goog-api-key).
  // Sending non-whitelisted headers like Api-Revision causes browser CORS preflight 403 -> Failed to fetch.
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      mode: 'cors',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: 'audio/wav',
                  data: base64Audio,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_SCHEMA,
        },
      }),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'Network or CORS error connecting to generativelanguage.googleapis.com. Check your internet connection, VPN, or browser extensions.',
    );
  }

  if (!response.ok) {
    const errJson = (await response.json().catch(() => null)) as {
      error?: { message?: string; status?: string };
    } | null;
    const rawMsg = errJson?.error?.message || `Gemini API error (HTTP ${response.status}).`;
    if (response.status === 404) {
      throw new GeminiModelNotFoundError(rawMsg);
    }
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(`Invalid or unauthorized Gemini API key: ${rawMsg}`);
    }
    if (response.status === 429) {
      throw new Error(
        `Gemini rate limit reached. Wait a few seconds or switch to Gemini 3.5 Flash-Lite: ${rawMsg}`,
      );
    }
    throw new Error(rawMsg);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export interface ByoTranscribeOptions {
  provider: AiProviderId;
  geminiModel?: GeminiModelId;
  videoBlob: Blob;
  language: LanguageMode;
  signal?: AbortSignal;
  onStatus?: (message: string) => void;
}

export async function transcribeWithByoAi({
  provider,
  geminiModel = 'gemini-3.8-flash',
  videoBlob,
  language,
  signal,
  onStatus,
}: ByoTranscribeOptions): Promise<CaptionSegment[]> {
  const apiKey = getSessionApiKey(provider);
  if (!apiKey) {
    throw new Error('Please paste your API key before generating captions.');
  }

  onStatus?.('Extracting 16 kHz audio track locally in your browser...');
  const extracted = await extractAudioForWhisper(videoBlob, signal);

  if (provider === 'gemini') {
    if (extracted.wavFile.size > 14 * 1024 * 1024) {
      throw new Error(
        'Extracted audio exceeds the inline Gemini payload limit (~14 MB WAV). Please use a clip under 5 minutes.',
      );
    }

    onStatus?.(`Transcribing with ${geminiModel} in ${language.toUpperCase()}...`);
    const wavBuffer = await extracted.wavFile.arrayBuffer();
    const base64Audio = arrayBufferToBase64(wavBuffer);
    const prompt = buildGeminiTranscriptionPrompt(language);

    let rawJson = '';
    try {
      rawJson = await callGeminiGenerateContent(apiKey, geminiModel, prompt, base64Audio, signal);
    } catch (err) {
      if (err instanceof GeminiModelNotFoundError && geminiModel !== 'gemini-2.5-flash') {
        onStatus?.(`${geminiModel} unavailable on this key — retrying with Gemini 2.5 Flash...`);
        rawJson = await callGeminiGenerateContent(
          apiKey,
          'gemini-2.5-flash',
          prompt,
          base64Audio,
          signal,
        );
      } else {
        throw err;
      }
    }

    if (!rawJson) {
      throw new Error('Gemini returned an empty transcription response.');
    }

    const segments = parseGeminiSegmentsPayload(rawJson);
    return applyLanguagePostProcessing(segments, language);
  }

  // OpenAI Whisper API
  if (extracted.wavFile.size > 24 * 1024 * 1024) {
    throw new Error('Extracted audio exceeds OpenAI Whisper 25 MB upload limit.');
  }

  onStatus?.('Transcribing with OpenAI Whisper (whisper-1)...');
  const form = new FormData();
  form.append('file', extracted.wavFile, 'audio-16k.wav');
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  form.append('timestamp_granularities[]', 'segment');
  if (language === 'hindi') {
    form.append('language', 'hi');
  } else if (language === 'english') {
    form.append('language', 'en');
  }

  let response: Response;
  try {
    response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      mode: 'cors',
      signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: form,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'Network or CORS error connecting to api.openai.com. Check your internet connection or browser extensions.',
    );
  }

  if (!response.ok) {
    const errJson = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(
      errJson?.error?.message || `OpenAI API request failed (HTTP ${response.status}).`,
    );
  }

  const data = (await response.json()) as OpenAiVerboseJson;
  const segments = parseOpenAiVerbosePayload(data);
  return applyLanguagePostProcessing(segments, language);
}
