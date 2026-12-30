import type {IncomingMessage, ServerResponse} from 'http';

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

const RECITER_FOLDERS: Record<string, string> = {
  husary: 'Husary_128kbps',
  alafasy: 'Alafasy_128kbps',
  sudais: 'Abdurrahmaan_As-Sudais_192kbps',
};

const ALLOWED_AYAH_KEYS = new Set(['009129']);
const MAX_CACHE_ENTRIES = 20;
const FETCH_TIMEOUT_MS = 15000;

const quranCache = new Map<string, Buffer>();

function getCached(key: string): Buffer | undefined {
  const existing = quranCache.get(key);
  if (!existing) return undefined;
  quranCache.delete(key);
  quranCache.set(key, existing);
  return existing;
}

function setCached(key: string, value: Buffer): void {
  if (quranCache.has(key)) {
    quranCache.delete(key);
  } else if (quranCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = quranCache.keys().next().value;
    if (oldestKey !== undefined) quranCache.delete(oldestKey);
  }
  quranCache.set(key, value);
}

function setCorsHeaders(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res: ServerResponse, code: number, payload: unknown): void {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function extractParams(req: VercelRequest): {reciterId: string; ayahKey: string} {
  const qReciter = req.query?.reciterId;
  const qAyah = req.query?.ayahKey;
  if (typeof qReciter === 'string' && typeof qAyah === 'string') {
    return {reciterId: qReciter.trim(), ayahKey: qAyah.trim()};
  }

  const pathname = (req.url || '').split('?')[0];
  const parts = pathname.split('/').filter(Boolean);
  // Expect ['api', 'quran-audio', reciterId, ayahKey]
  return {
    reciterId: parts[2] || '',
    ayahKey: parts[3] || '',
  };
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, {error: 'Method not allowed. Use GET.'});
    return;
  }

  const {reciterId, ayahKey} = extractParams(req);
  const folder = RECITER_FOLDERS[reciterId];
  if (!folder || !ALLOWED_AYAH_KEYS.has(ayahKey)) {
    sendJson(res, 404, {error: 'Requested Quran recitation track was not found.'});
    return;
  }

  const cacheKey = `${reciterId}:${ayahKey}`;
  const cached = getCached(cacheKey);
  if (cached) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(cached.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=604800');
    res.setHeader('X-Audio-Cache', 'HIT');
    res.end(cached);
    return;
  }

  const upstreamUrl = `https://everyayah.com/data/${folder}/${ayahKey}.mp3`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const upstream = await fetch(upstreamUrl, {signal: controller.signal});
    if (!upstream.ok) {
      sendJson(res, 502, {error: 'Could not load the human recitation recording right now.'});
      return;
    }
    const arrayBuf = await upstream.arrayBuffer();
    const mp3Buffer = Buffer.from(arrayBuf);
    setCached(cacheKey, mp3Buffer);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(mp3Buffer.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=604800');
    res.setHeader('X-Audio-Cache', 'MISS');
    res.end(mp3Buffer);
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    console.error('[api/quran-audio] Error:', isAbort ? 'timeout' : err);
    sendJson(
      res,
      isAbort ? 504 : 502,
      {
        error: isAbort
          ? 'The Quran recitation recording timed out. Please try again.'
          : 'Network error while fetching the Quran recitation recording.',
      }
    );
  } finally {
    clearTimeout(timer);
  }
}
