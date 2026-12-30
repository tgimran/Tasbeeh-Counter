// High-quality Arabic recitation audio controller:
// - Studio Arabic neural voices via server-side /api/tts (never autoplays)
// - Publicly licensed human Quran reciters via /api/quran-audio (EveryAyah.com) for verified ayahs
// - Explicit on-device Web Speech API fallback only when offline or requested

import {ArabicStudioVoiceId, AudioReciterMode} from '../types/tasbeeh';
import {getStudioVoice, QURAN_AYAH_BY_DHIKR_ID} from '../data/audioVoices';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type AudioSourceKind = 'studio' | 'quran-reciter' | 'device-fallback' | null;

export interface AudioPlaybackSnapshot {
  status: AudioPlaybackStatus;
  currentTime: number;
  duration: number;
  source: AudioSourceKind;
  errorMessage?: string;
}

export interface PlayArabicOptions {
  dhikrId: string;
  text: string;
  voice: ArabicStudioVoiceId;
  reciterMode: AudioReciterMode;
  volume: number;
  speed: number;
  repeat: boolean;
  onUpdate: (snapshot: AudioPlaybackSnapshot) => void;
}

const MAX_BLOB_CACHE_ENTRIES = 40;
const blobUrlCache = new Map<string, string>();

function setCachedBlobUrl(key: string, url: string): void {
  if (blobUrlCache.has(key)) {
    const prev = blobUrlCache.get(key);
    blobUrlCache.delete(key);
    if (prev && prev !== url) URL.revokeObjectURL(prev);
  }
  while (blobUrlCache.size >= MAX_BLOB_CACHE_ENTRIES) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldestUrl = blobUrlCache.get(oldestKey);
    blobUrlCache.delete(oldestKey);
    if (oldestUrl) URL.revokeObjectURL(oldestUrl);
  }
  blobUrlCache.set(key, url);
}

function getCachedBlobUrl(key: string): string | undefined {
  const existing = blobUrlCache.get(key);
  if (!existing) return undefined;
  // Refresh insertion order for LRU behavior
  blobUrlCache.delete(key);
  blobUrlCache.set(key, existing);
  return existing;
}
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let loopTimer: number | null = null;
let activeRepeat = false;
let activeVolume = 0.9;
let activeSpeed = 0.85;
let activeRequestId = 0;
let activeOnUpdate: ((snapshot: AudioPlaybackSnapshot) => void) | null = null;
let activeSource: AudioSourceKind = null;
let speechActive = false;

function clearLoopTimer(): void {
  if (loopTimer !== null) {
    window.clearTimeout(loopTimer);
    loopTimer = null;
  }
}

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasArabicVoice(): boolean {
  if (!isSpeechAvailable()) return false;
  try {
    const voices = window.speechSynthesis.getVoices();
    return voices.some((v) => v.lang.toLowerCase().startsWith('ar'));
  } catch {
    return false;
  }
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function applyAudioElementSettings(audio: HTMLAudioElement): void {
  audio.volume = Math.max(0, Math.min(1, activeVolume));
  const clampedRate = Math.max(0.5, Math.min(2, activeSpeed));
  audio.playbackRate = clampedRate;
  // Preserve natural voice pitch across playback speeds
  if ('preservesPitch' in audio) {
    audio.preservesPitch = true;
  }
}

export function setAudioVolume(volume: number): void {
  activeVolume = Math.max(0, Math.min(1, volume));
  if (activeAudio) {
    activeAudio.volume = activeVolume;
  }
}

export function setAudioSpeed(speed: number): void {
  activeSpeed = Math.max(0.5, Math.min(2, speed));
  if (activeAudio) {
    applyAudioElementSettings(activeAudio);
  }
}

export function setAudioRepeat(repeat: boolean): void {
  activeRepeat = repeat;
  if (!repeat) {
    clearLoopTimer();
  }
}

export function stopArabicAudio(emitIdle = true): void {
  activeRequestId += 1;
  clearLoopTimer();

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }

  if (activeAudio) {
    const audio = activeAudio;
    activeAudio = null;
    audio.onended = null;
    audio.ontimeupdate = null;
    audio.onloadedmetadata = null;
    audio.onerror = null;
    audio.pause();
    audio.currentTime = 0;
  }

  if (speechActive && isSpeechAvailable()) {
    speechActive = false;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  const listener = activeOnUpdate;
  activeSource = null;
  if (emitIdle && listener) {
    listener({status: 'idle', currentTime: 0, duration: 0, source: null});
  }
}

export function pauseArabicAudio(): void {
  clearLoopTimer();
  if (activeAudio) {
    activeAudio.pause();
    activeOnUpdate?.({
      status: 'paused',
      currentTime: activeAudio.currentTime || 0,
      duration: Number.isFinite(activeAudio.duration) ? activeAudio.duration : 0,
      source: activeSource,
    });
    return;
  }
  if (speechActive && isSpeechAvailable()) {
    try {
      window.speechSynthesis.pause();
      activeOnUpdate?.({status: 'paused', currentTime: 0, duration: 0, source: 'device-fallback'});
    } catch {
      // Ignore
    }
  }
}

export function resumeArabicAudio(): void {
  if (activeAudio) {
    applyAudioElementSettings(activeAudio);
    void activeAudio.play().then(() => {
      if (!activeAudio) return;
      activeOnUpdate?.({
        status: 'playing',
        currentTime: activeAudio.currentTime || 0,
        duration: Number.isFinite(activeAudio.duration) ? activeAudio.duration : 0,
        source: activeSource,
      });
    }).catch(() => {
      activeOnUpdate?.({
        status: 'error',
        currentTime: 0,
        duration: 0,
        source: activeSource,
        errorMessage: 'Unable to resume audio playback.',
      });
    });
    return;
  }
  if (speechActive && isSpeechAvailable()) {
    try {
      window.speechSynthesis.resume();
      activeOnUpdate?.({status: 'playing', currentTime: 0, duration: 0, source: 'device-fallback'});
    } catch {
      // Ignore
    }
  }
}

export function seekArabicAudio(timeSeconds: number): void {
  if (!activeAudio || !Number.isFinite(activeAudio.duration) || activeAudio.duration <= 0) return;
  const clamped = Math.max(0, Math.min(activeAudio.duration, timeSeconds));
  activeAudio.currentTime = clamped;
  activeOnUpdate?.({
    status: activeAudio.paused ? 'paused' : 'playing',
    currentTime: clamped,
    duration: activeAudio.duration,
    source: activeSource,
  });
}

async function resolveAudioUrl(
  options: PlayArabicOptions,
  signal: AbortSignal
): Promise<{url: string; source: AudioSourceKind}> {
  const ayahRef = QURAN_AYAH_BY_DHIKR_ID[options.dhikrId];
  const useQuranReciter = options.reciterMode !== 'studio' && Boolean(ayahRef);

  if (useQuranReciter && ayahRef) {
    const cacheKey = `quran:${options.reciterMode}:${ayahRef.ayahKey}`;
    const existing = getCachedBlobUrl(cacheKey);
    if (existing) {
      return {url: existing, source: 'quran-reciter'};
    }
    const resp = await fetch(`/api/quran-audio/${options.reciterMode}/${ayahRef.ayahKey}`, {signal});
    if (!resp.ok) {
      const payload = (await resp.json().catch(() => null)) as {error?: string} | null;
      throw new Error(payload?.error || 'Could not load the human recitation recording.');
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    setCachedBlobUrl(cacheKey, url);
    return {url, source: 'quran-reciter'};
  }

  const trimmed = options.text.trim();
  const cacheKey = `tts:${options.voice}:${trimmed}`;
  const existing = getCachedBlobUrl(cacheKey);
  if (existing) {
    return {url: existing, source: 'studio'};
  }

  const voiceMeta = getStudioVoice(options.voice);
  const resp = await fetch('/api/tts', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      text: trimmed,
      voice: options.voice,
      style: voiceMeta.styleHint,
    }),
    signal,
  });

  if (!resp.ok) {
    const payload = (await resp.json().catch(() => null)) as {error?: string} | null;
    throw new Error(payload?.error || 'Unable to generate Arabic recitation audio right now.');
  }

  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  setCachedBlobUrl(cacheKey, url);
  return {url, source: 'studio'};
}

export async function playArabicAudio(options: PlayArabicOptions): Promise<void> {
  stopArabicAudio(false);
  const requestId = activeRequestId;

  activeOnUpdate = options.onUpdate;
  activeRepeat = options.repeat;
  activeVolume = options.volume;
  activeSpeed = options.speed;

  const controller = new AbortController();
  activeAbort = controller;

  options.onUpdate({
    status: 'loading',
    currentTime: 0,
    duration: 0,
    source: options.reciterMode !== 'studio' && QURAN_AYAH_BY_DHIKR_ID[options.dhikrId] ? 'quran-reciter' : 'studio',
  });

  try {
    const {url, source} = await resolveAudioUrl(options, controller.signal);
    if (requestId !== activeRequestId) return;

    activeAbort = null;
    activeSource = source;

    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    applyAudioElementSettings(audio);
    activeAudio = audio;

    audio.onloadedmetadata = () => {
      if (requestId !== activeRequestId || !activeAudio) return;
      applyAudioElementSettings(audio);
      activeOnUpdate?.({
        status: audio.paused ? 'paused' : 'playing',
        currentTime: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        source,
      });
    };

    audio.ontimeupdate = () => {
      if (requestId !== activeRequestId || !activeAudio) return;
      activeOnUpdate?.({
        status: audio.paused ? 'paused' : 'playing',
        currentTime: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        source,
      });
    };

    audio.onended = () => {
      if (requestId !== activeRequestId) return;
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (activeRepeat) {
        activeOnUpdate?.({status: 'playing', currentTime: dur, duration: dur, source});
        loopTimer = window.setTimeout(() => {
          loopTimer = null;
          if (requestId !== activeRequestId || !activeAudio) return;
          activeAudio.currentTime = 0;
          applyAudioElementSettings(activeAudio);
          void activeAudio.play().catch(() => {
            if (requestId !== activeRequestId) return;
            activeOnUpdate?.({
              status: 'error',
              currentTime: 0,
              duration: dur,
              source,
              errorMessage: 'Playback stopped by browser.',
            });
          });
        }, 450);
      } else {
        audio.currentTime = 0;
        activeOnUpdate?.({status: 'idle', currentTime: 0, duration: dur, source});
      }
    };

    audio.onerror = () => {
      if (requestId !== activeRequestId) return;
      activeOnUpdate?.({
        status: 'error',
        currentTime: 0,
        duration: 0,
        source,
        errorMessage: 'Audio could not be played in this browser.',
      });
    };

    await audio.play();
    if (requestId !== activeRequestId) {
      audio.pause();
      return;
    }

    activeOnUpdate?.({
      status: 'playing',
      currentTime: audio.currentTime || 0,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      source,
    });
  } catch (err: unknown) {
    if (requestId !== activeRequestId) return;
    if (err instanceof DOMException && err.name === 'AbortError') return;
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Unable to load Arabic recitation audio right now.';
    activeAbort = null;
    activeSource = null;
    options.onUpdate({
      status: 'error',
      currentTime: 0,
      duration: 0,
      source: null,
      errorMessage: message,
    });
  }
}

export function playDeviceFallbackAudio(options: {
  text: string;
  volume: number;
  speed: number;
  repeat: boolean;
  onUpdate: (snapshot: AudioPlaybackSnapshot) => void;
}): void {
  stopArabicAudio(false);
  if (!isSpeechAvailable()) {
    options.onUpdate({
      status: 'error',
      currentTime: 0,
      duration: 0,
      source: null,
      errorMessage: 'On-device speech synthesis is not supported in this browser.',
    });
    return;
  }

  const requestId = activeRequestId;
  activeOnUpdate = options.onUpdate;
  activeRepeat = options.repeat;
  activeVolume = options.volume;
  activeSpeed = options.speed;
  activeSource = 'device-fallback';
  speechActive = true;

  const speakOnce = () => {
    if (requestId !== activeRequestId) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(options.text);
      utterance.lang = 'ar-SA';
      utterance.rate = Math.max(0.5, Math.min(2, activeSpeed));
      utterance.volume = Math.max(0, Math.min(1, activeVolume));

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arabicVoice) utterance.voice = arabicVoice;

      utterance.onstart = () => {
        if (requestId !== activeRequestId) return;
        options.onUpdate({status: 'playing', currentTime: 0, duration: 0, source: 'device-fallback'});
      };
      utterance.onend = () => {
        if (requestId !== activeRequestId) return;
        if (activeRepeat) {
          loopTimer = window.setTimeout(() => {
            loopTimer = null;
            speakOnce();
          }, 450);
        } else {
          speechActive = false;
          options.onUpdate({status: 'idle', currentTime: 0, duration: 0, source: 'device-fallback'});
        }
      };
      utterance.onerror = (event) => {
        if (requestId !== activeRequestId) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        speechActive = false;
        options.onUpdate({
          status: 'error',
          currentTime: 0,
          duration: 0,
          source: 'device-fallback',
          errorMessage: 'On-device Arabic voice failed to play.',
        });
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      speechActive = false;
      options.onUpdate({
        status: 'error',
        currentTime: 0,
        duration: 0,
        source: null,
        errorMessage: 'On-device Arabic voice failed to start.',
      });
    }
  };

  speakOnce();
}
