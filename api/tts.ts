import type {IncomingMessage, ServerResponse} from 'http';
import {GoogleGenAI} from '@google/genai';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
  send: (body: Buffer | string) => VercelResponse;
}

const ALLOWED_VOICES = new Set(['Charon', 'Fenrir', 'Kore', 'Zephyr', 'Puck']);
const MAX_CACHE_ENTRIES = 60;
const REQUEST_TIMEOUT_MS = 22000;
const MAX_BODY_BYTES = 16 * 1024;

const DEFAULT_RECITATION_STYLE =
  'Recite this exact Classical Arabic Islamic remembrance slowly, clearly, calmly, and reverently with authentic Arabic makharij (consonant articulation), exact tashkeel vowelization, natural pauses at commas, and Tajweed-aware elongation (madd) where applicable. Do not add any introduction, translation, or extra words.';

const ttsCache = new Map<string, {buffer: Buffer; mimeType: string}>();

function getCached(key: string): {buffer: Buffer; mimeType: string} | undefined {
  const existing = ttsCache.get(key);
  if (!existing) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, existing);
  return existing;
}

function setCached(key: string, buffer: Buffer, mimeType: string): void {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, {buffer, mimeType});
}

function setCorsHeaders(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown> | null> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  return await new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const finish = (value: Record<string, unknown> | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > MAX_BODY_BYTES) {
        finish(null);
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        if (!raw.trim()) {
          finish({});
          return;
        }
        const parsed = JSON.parse(raw);
        finish(
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : null
        );
      } catch {
        finish(null);
      }
    });
    req.on('error', () => finish(null));
  });
}

function sendJson(res: VercelResponse, code: number, payload: unknown): void {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function sendAudio(
  res: VercelResponse,
  buffer: Buffer,
  mimeType: string,
  cacheStatus: 'HIT' | 'MISS'
): void {
  res.statusCode = 200;
  res.setHeader('Content-Type', mimeType || 'audio/wav');
  res.setHeader('Content-Length', String(buffer.length));
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.setHeader('X-Audio-Cache', cacheStatus);
  res.end(buffer);
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, {error: 'Method not allowed. Use POST.'});
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error:
        'Arabic studio narration is unavailable because GEMINI_API_KEY is not configured in Vercel Environment Variables.',
    });
    return;
  }

  const body = await readJsonBody(req);
  if (!body) {
    sendJson(res, 400, {error: 'Invalid JSON request body.'});
    return;
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  const rawVoice = typeof body.voice === 'string' ? body.voice.trim() : 'Charon';
  const rawStyle =
    typeof body.style === 'string' && body.style.trim()
      ? body.style.trim().slice(0, 320)
      : DEFAULT_RECITATION_STYLE;

  if (!rawText || rawText.length > 800) {
    sendJson(res, 400, {error: 'Please provide valid Arabic text (1–800 characters).'});
    return;
  }

  if (!ALLOWED_VOICES.has(rawVoice)) {
    sendJson(res, 400, {error: 'Unsupported voice selection.'});
    return;
  }

  const cacheKey = `${rawVoice}::${rawText}`;
  const cached = getCached(cacheKey);
  if (cached) {
    sendAudio(res, cached.buffer, cached.mimeType, 'HIT');
    return;
  }

  try {
    const audioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'tasbeeh-counter-vercel',
        },
      },
    });

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        const err = new Error('Recitation request timed out.') as Error & {status?: number};
        err.status = 504;
        reject(err);
      }, REQUEST_TIMEOUT_MS);
    });

    const interaction = await Promise.race([
      audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: rawStyle,
              },
            ],
          },
        ],
        response_format: {type: 'audio'},
        generation_config: {
          speech_config: [
            {
              language: 'ar-SA',
              voice: rawVoice,
            },
          ],
        },
        store: false,
      }),
      timeoutPromise,
    ]).finally(() => {
      if (timeoutId) clearTimeout(timeoutId);
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      sendJson(res, 502, {
        error: 'The recitation service did not return audio. Please try again.',
      });
      return;
    }

    const mimeType = audio.mime_type || 'audio/wav';
    const wavBuffer = Buffer.from(audio.data, 'base64');
    setCached(cacheKey, wavBuffer, mimeType);
    sendAudio(res, wavBuffer, mimeType, 'MISS');
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
        ? err.status
        : 500;
    const safeDetail = err instanceof Error ? err.message : 'Unknown TTS error';
    console.error('[api/tts] Error:', status, safeDetail);

    const message =
      status === 504
        ? 'Arabic recitation took too long to generate. Please try again or use the device voice fallback.'
        : status === 429
          ? 'Studio voice quota is temporarily reached. Please wait a moment or use the device voice fallback.'
          : status === 401 || status === 403
            ? 'Studio voice authentication failed. Please verify GEMINI_API_KEY in Vercel Environment Variables.'
            : 'Unable to synthesize Arabic recitation right now. Please try again or use the device voice fallback.';

    sendJson(res, status >= 400 && status < 600 ? status : 500, {error: message});
  }
}
