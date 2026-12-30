import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated v1beta client for Gemini 3.8 TTS (never exposed to browser)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = new Set(['Charon', 'Fenrir', 'Kore', 'Zephyr', 'Puck']);

const RECITER_FOLDERS: Record<string, string> = {
  husary: 'Husary_128kbps',
  alafasy: 'Alafasy_128kbps',
  sudais: 'Abdurrahmaan_As-Sudais_192kbps',
};

const ALLOWED_AYAH_KEYS = new Set(['009129']);

// Bounded in-memory LRU cache for instant replays & lower quota usage
const MAX_CACHE_ENTRIES = 80;
const ttsCache = new Map<string, Buffer>();
const quranCache = new Map<string, Buffer>();

function setCached(cache: Map<string, Buffer>, key: string, value: Buffer): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, value);
}

function getCached(cache: Map<string, Buffer>, key: string): Buffer | undefined {
  const existing = cache.get(key);
  if (!existing) return undefined;
  // Refresh LRU order
  cache.delete(key);
  cache.set(key, existing);
  return existing;
}

const DEFAULT_RECITATION_STYLE =
  'Recite this exact Classical Arabic Islamic remembrance slowly, clearly, calmly, and reverently with authentic Arabic makharij (consonant articulation), exact tashkeel vowelization, natural pauses at commas, and Tajweed-aware elongation (madd) where applicable. Do not add any introduction, translation, or extra words.';

const app = express();
app.use(express.json({limit: '16kb'}));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    ttsConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/tts', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Arabic studio narration is unavailable right now because no API key is configured.',
    });
    return;
  }

  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Charon';
  const rawStyle =
    typeof req.body?.style === 'string' && req.body.style.trim()
      ? req.body.style.trim().slice(0, 320)
      : DEFAULT_RECITATION_STYLE;

  if (!rawText || rawText.length > 800) {
    res.status(400).json({error: 'Please provide valid Arabic text (1–800 characters).'});
    return;
  }

  if (!ALLOWED_VOICES.has(rawVoice)) {
    res.status(400).json({error: 'Unsupported voice selection.'});
    return;
  }

  const cacheKey = `${rawVoice}::${rawText}`;
  const cached = getCached(ttsCache, cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Content-Length', String(cached.length));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Audio-Cache', 'HIT');
    res.send(cached);
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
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
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: 'The recitation service did not return audio. Please try again.',
      });
      return;
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    setCached(ttsCache, cacheKey, wavBuffer);

    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Content-Length', String(wavBuffer.length));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Audio-Cache', 'MISS');
    res.send(wavBuffer);
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
        ? err.status
        : 500;
    const message =
      status === 429
        ? 'Studio voice quota is temporarily reached. Please wait a moment or use the device voice fallback.'
        : status === 401 || status === 403
          ? 'Studio voice authentication failed. Please check the API key configuration.'
          : 'Unable to synthesize Arabic recitation right now. Please try again or use the device voice fallback.';
    res.status(status >= 400 && status < 600 ? status : 500).json({error: message});
  }
});

// Safe allowlisted proxy for publicly licensed EveryAyah human Quran recitations
app.get('/api/quran-audio/:reciterId/:ayahKey', async (req, res) => {
  const {reciterId, ayahKey} = req.params;
  const folder = RECITER_FOLDERS[reciterId];
  if (!folder || !ALLOWED_AYAH_KEYS.has(ayahKey)) {
    res.status(404).json({error: 'Requested Quran recitation track was not found.'});
    return;
  }

  const cacheKey = `${reciterId}:${ayahKey}`;
  const cached = getCached(quranCache, cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(cached.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.setHeader('X-Audio-Cache', 'HIT');
    res.send(cached);
    return;
  }

  const upstreamUrl = `https://everyayah.com/data/${folder}/${ayahKey}.mp3`;
  try {
    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      res.status(502).json({error: 'Could not load the human recitation recording right now.'});
      return;
    }
    const arrayBuf = await upstream.arrayBuffer();
    const mp3Buffer = Buffer.from(arrayBuf);
    setCached(quranCache, cacheKey, mp3Buffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(mp3Buffer.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.setHeader('X-Audio-Cache', 'MISS');
    res.send(mp3Buffer);
  } catch {
    res.status(502).json({error: 'Network error while fetching the Quran recitation recording.'});
  }
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          transform(code, id) {
            if (id.includes('/vite/dist/client/client.mjs')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR disabled: skip WebSocket connect */'
              );
            }
            return undefined;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tasbeeh Counter server listening on http://localhost:${PORT}`);
  });
}

void startServer();
