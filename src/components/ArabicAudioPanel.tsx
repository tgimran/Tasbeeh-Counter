import React, {useEffect, useMemo, useState} from 'react';
import {ChevronRight, Loader2, Pause, Play, Repeat, RotateCcw, Volume2} from 'lucide-react';
import {
  AUDIO_SPEED_OPTIONS,
  getActiveVoiceSummary,
  QURAN_AYAH_BY_DHIKR_ID,
} from '../data/audioVoices';
import {AppSettings, ArabicStudioVoiceId, AudioReciterMode, DhikrItem} from '../types/tasbeeh';
import {
  AudioPlaybackSnapshot,
  formatAudioTime,
  hasArabicVoice,
  isSpeechAvailable,
  pauseArabicAudio,
  playArabicAudio,
  playDeviceFallbackAudio,
  resumeArabicAudio,
  seekArabicAudio,
  setAudioRepeat,
  setAudioSpeed,
  setAudioVolume,
  stopArabicAudio,
} from '../utils/audio';
import {VoiceSelectorModal} from './VoiceSelectorModal';

interface ArabicAudioPanelProps {
  dhikr: DhikrItem;
  settings: AppSettings;
  onUpdateAudioVolume: (vol: number) => void;
  onToggleAudioRepeat: () => void;
  onUpdateAudioVoice: (voice: ArabicStudioVoiceId) => void;
  onUpdateAudioSpeed: (speed: number) => void;
  onUpdateAudioReciterMode: (mode: AudioReciterMode) => void;
  onError: (msg: string) => void;
}

const INITIAL_SNAPSHOT: AudioPlaybackSnapshot = {
  status: 'idle',
  currentTime: 0,
  duration: 0,
  source: null,
};

export const ArabicAudioPanel: React.FC<ArabicAudioPanelProps> = ({
  dhikr,
  settings,
  onUpdateAudioVolume,
  onToggleAudioRepeat,
  onUpdateAudioVoice,
  onUpdateAudioSpeed,
  onUpdateAudioReciterMode,
  onError,
}) => {
  const [snapshot, setSnapshot] = useState<AudioPlaybackSnapshot>(INITIAL_SNAPSHOT);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [speechSupported] = useState(() => isSpeechAvailable());

  const ayahRef = QURAN_AYAH_BY_DHIKR_ID[dhikr.id];
  const effectiveReciterMode: AudioReciterMode =
    ayahRef && settings.audioReciterMode !== 'studio' ? settings.audioReciterMode : 'studio';

  const activeVoice = getActiveVoiceSummary(
    settings.audioReciterMode,
    settings.audioVoice,
    dhikr.id
  );

  // Split multi-clause Arabic text for synchronized phrase indicator
  const phrases = useMemo(() => {
    const parts = dhikr.arabic
      .split('،')
      .map((p) => p.trim())
      .filter(Boolean);
    return parts.length > 1 ? parts : [];
  }, [dhikr.arabic]);

  const progressRatio =
    snapshot.duration > 0 ? Math.min(1, Math.max(0, snapshot.currentTime / snapshot.duration)) : 0;

  const activePhraseIndex =
    phrases.length > 1 &&
    (snapshot.status === 'playing' || snapshot.status === 'paused') &&
    !activeVoice.isFullAyah &&
    snapshot.duration > 0
      ? Math.min(phrases.length - 1, Math.floor(progressRatio * phrases.length))
      : -1;

  // Stop any active main-player playback when switching Dhikr or voice/reciter selection
  useEffect(() => {
    if (voiceModalOpen) return;
    stopArabicAudio();
    setSnapshot(INITIAL_SNAPSHOT);
    setFallbackNotice(null);
  }, [dhikr.id, settings.audioVoice, effectiveReciterMode, voiceModalOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopArabicAudio(false);
    };
  }, []);

  // Keep live volume, speed, and loop synced with active playback
  useEffect(() => {
    setAudioVolume(settings.audioVolume);
  }, [settings.audioVolume]);

  useEffect(() => {
    setAudioSpeed(settings.audioSpeed);
  }, [settings.audioSpeed]);

  useEffect(() => {
    setAudioRepeat(settings.audioRepeat);
  }, [settings.audioRepeat]);

  const startPlayback = () => {
    setFallbackNotice(null);
    void playArabicAudio({
      dhikrId: dhikr.id,
      text: dhikr.arabic,
      voice: settings.audioVoice,
      reciterMode: effectiveReciterMode,
      volume: settings.audioVolume,
      speed: settings.audioSpeed,
      repeat: settings.audioRepeat,
      onUpdate: (next) => {
        if (next.status === 'error' && next.errorMessage) {
          // If the device has a genuine Arabic voice available, fall back seamlessly with a clear notice
          if (hasArabicVoice() && next.source === null) {
            setFallbackNotice(`${next.errorMessage} Playing on-device Arabic voice instead.`);
            playDeviceFallbackAudio({
              text: dhikr.arabic,
              volume: settings.audioVolume,
              speed: settings.audioSpeed,
              repeat: settings.audioRepeat,
              onUpdate: (fbNext) => {
                setSnapshot(fbNext);
                if (fbNext.status === 'error' && fbNext.errorMessage) {
                  setFallbackNotice(null);
                  onError(fbNext.errorMessage);
                }
              },
            });
            return;
          }
          setSnapshot(next);
          onError(next.errorMessage);
          return;
        }
        setSnapshot(next);
      },
    });
  };

  const handlePlayPause = () => {
    if (snapshot.status === 'loading') {
      stopArabicAudio();
      setSnapshot(INITIAL_SNAPSHOT);
      return;
    }
    if (snapshot.status === 'playing') {
      pauseArabicAudio();
      return;
    }
    if (snapshot.status === 'paused') {
      resumeArabicAudio();
      return;
    }
    startPlayback();
  };

  const handleReplay = () => {
    if (snapshot.source === 'device-fallback') {
      playDeviceFallbackAudio({
        text: dhikr.arabic,
        volume: settings.audioVolume,
        speed: settings.audioSpeed,
        repeat: settings.audioRepeat,
        onUpdate: (next) => {
          setSnapshot(next);
          if (next.status === 'error' && next.errorMessage) {
            onError(next.errorMessage);
          }
        },
      });
      return;
    }
    startPlayback();
  };

  const handleDeviceFallback = () => {
    playDeviceFallbackAudio({
      text: dhikr.arabic,
      volume: settings.audioVolume,
      speed: settings.audioSpeed,
      repeat: settings.audioRepeat,
      onUpdate: (next) => {
        setSnapshot(next);
        if (next.status === 'error' && next.errorMessage) {
          onError(next.errorMessage);
        }
      },
    });
  };

  const handleOpenVoiceModal = () => {
    stopArabicAudio();
    setSnapshot(INITIAL_SNAPSHOT);
    setVoiceModalOpen(true);
  };

  return (
    <>
      <div className="glass-surface space-y-4 rounded-[28px] p-5 sm:p-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              Arabic Pronunciation Audio
            </h3>
            {snapshot.source === 'device-fallback' && (
              <span className="text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">
                · On-device fallback
              </span>
            )}
          </div>
          <span className="text-xs text-[#587066] dark:text-[#8FA39A]">
            Plays only when tapped
          </span>
        </div>

        {/* Apple-Inspired Active Voice Selector Row */}
        <button
          type="button"
          onClick={handleOpenVoiceModal}
          aria-label={`Change recitation voice. Currently selected: ${activeVoice.name}`}
          className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#064E3B]/12 bg-white/70 p-3.5 text-left transition-all duration-200 hover:border-[#A88B4A]/55 hover:bg-white/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] dark:border-[#D8B66A]/18 dark:bg-[#0C1813]/70 dark:hover:border-[#D8B66A]/45 dark:hover:bg-[#11241C]/85"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${activeVoice.accentGradient} text-[#F2DFAA] shadow-inner transition-transform duration-200 group-hover:scale-[1.03]`}
            >
              <span className="arabic-text text-xl leading-none font-bold" lang="ar">
                {activeVoice.monogram}
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                {activeVoice.name}
              </p>
              <p className="mt-0.5 truncate text-xs text-[#587066] dark:text-[#9FB0A8]">
                {activeVoice.meta}
              </p>
            </div>
          </div>

          <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-[#064E3B]/12 bg-[#064E3B]/5 px-3 py-1.5 text-xs font-semibold text-[#064E3B] whitespace-nowrap transition-colors group-hover:border-[#A88B4A]/45 group-hover:bg-[#D8B66A]/14 dark:border-[#D8B66A]/20 dark:bg-[#D8B66A]/10 dark:text-[#D8B66A]">
            <span>Change Voice</span>
            <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </button>

        {/* Contextual Sync Notes */}
        {activeVoice.isFullAyah && ayahRef && (
          <p className="text-xs text-[#7F6020] dark:text-[#D8B66A]">
            {ayahRef.syncNote} (EveryAyah.com)
          </p>
        )}
        {activeVoice.isQuranPreferredOnOtherDhikr && (
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">
            Your preferred Quran reciter applies to Surah At-Tawbah 9:129; studio voice keeps exact sync with {dhikr.name}.
          </p>
        )}

        {/* Synchronized Phrase Indicator for Multi-Clause Dhikr */}
        {phrases.length > 1 && activePhraseIndex >= 0 && (
          <div
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-[#064E3B]/10 bg-[#064E3B]/4 px-4 py-2.5 text-center dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/45"
            dir="rtl"
            lang="ar"
          >
            {phrases.map((phrase, idx) => (
              <span
                key={idx}
                className={`arabic-text text-sm transition-colors ${
                  idx === activePhraseIndex
                    ? 'font-bold text-[#064E3B] dark:text-[#D8B66A]'
                    : 'text-[#587066]/70 dark:text-[#8FA39A]/60'
                }`}
              >
                {phrase}
                {idx < phrases.length - 1 ? '،' : ''}
              </span>
            ))}
          </div>
        )}

        {/* Progress Bar & Time Readout */}
        {snapshot.duration > 0 && (
          <div className="flex items-center gap-3">
            <span className="w-9 text-right text-[11px] font-medium tabular-nums text-[#587066] dark:text-[#8FA39A]">
              {formatAudioTime(snapshot.currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={snapshot.duration}
              step={0.05}
              value={Math.min(snapshot.currentTime, snapshot.duration)}
              onChange={(e) => seekArabicAudio(Number(e.target.value))}
              aria-label="Audio playback progress"
              className="h-1.5 flex-1 cursor-pointer accent-[#D8B66A]"
            />
            <span className="w-9 text-[11px] font-medium tabular-nums text-[#587066] dark:text-[#8FA39A]">
              {formatAudioTime(snapshot.duration)}
            </span>
          </div>
        )}

        {/* Error / Fallback Notice & Explicit Controls */}
        {(fallbackNotice || (snapshot.status === 'error' && snapshot.errorMessage)) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-600/30 bg-amber-500/10 px-4 py-2.5 text-xs text-[#6F5219] dark:border-[#D8B66A]/35 dark:bg-[#D8B66A]/10 dark:text-[#F0D99C]"
          >
            <span>{fallbackNotice || snapshot.errorMessage}</span>
            <div className="flex items-center gap-2">
              {fallbackNotice && (
                <button
                  type="button"
                  onClick={startPlayback}
                  className="min-h-[36px] rounded-lg border border-[#A88B4A]/45 px-3 py-1 font-semibold whitespace-nowrap hover:bg-[#D8B66A]/15"
                >
                  Retry studio
                </button>
              )}
              {!fallbackNotice && speechSupported && (
                <button
                  type="button"
                  onClick={handleDeviceFallback}
                  className="min-h-[36px] rounded-lg border border-[#A88B4A]/45 px-3 py-1 font-semibold whitespace-nowrap hover:bg-[#D8B66A]/15"
                >
                  Use device voice
                </button>
              )}
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className="btn-gold-metallic inline-flex min-h-[44px] min-w-[100px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]"
            >
              {snapshot.status === 'loading' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Loading</span>
                </>
              ) : snapshot.status === 'playing' ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : snapshot.status === 'paused' ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              disabled={snapshot.status === 'loading'}
              aria-label="Replay Arabic audio"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#064E3B]/15 px-3.5 py-2 text-xs font-medium text-[#3A5248] whitespace-nowrap transition-colors hover:bg-[#064E3B]/5 disabled:opacity-40 dark:border-[#D8B66A]/18 dark:text-[#C6D1CC] dark:hover:bg-[#D8B66A]/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudioRepeat}
              aria-pressed={settings.audioRepeat}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                settings.audioRepeat
                  ? 'border-[#A88B4A]/55 bg-[#D8B66A]/18 text-[#7F6020] dark:text-[#D8B66A]'
                  : 'border-[#064E3B]/15 text-[#3A5248] dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
              <span>Loop</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Speed Selector */}
            <label className="flex items-center gap-1.5 text-xs text-[#587066] dark:text-[#8FA39A]">
              <span className="font-medium">Speed</span>
              <select
                value={settings.audioSpeed}
                onChange={(e) => onUpdateAudioSpeed(Number(e.target.value))}
                aria-label="Playback speed"
                className="min-h-[40px] rounded-xl border border-[#064E3B]/18 bg-white/85 px-2.5 py-1 text-xs font-semibold tabular-nums text-[#0D1F18] focus:border-[#A88B4A] focus:outline-none dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              >
                {AUDIO_SPEED_OPTIONS.map((speed) => (
                  <option key={speed} value={speed}>
                    {speed}×
                  </option>
                ))}
              </select>
            </label>

            {/* Volume Slider */}
            <label className="flex items-center gap-2 text-xs text-[#587066] dark:text-[#8FA39A]">
              <Volume2 className="h-3.5 w-3.5" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.audioVolume}
                onChange={(e) => onUpdateAudioVolume(Number(e.target.value))}
                aria-label="Audio volume"
                className="w-20 accent-[#D8B66A]"
              />
            </label>
          </div>
        </div>
      </div>

      <VoiceSelectorModal
        open={voiceModalOpen}
        dhikr={dhikr}
        selectedVoice={settings.audioVoice}
        selectedReciterMode={settings.audioReciterMode}
        volume={settings.audioVolume}
        speed={settings.audioSpeed}
        onSelectStudioVoice={(voice) => {
          onUpdateAudioReciterMode('studio');
          onUpdateAudioVoice(voice);
        }}
        onSelectQuranReciter={(reciter) => {
          onUpdateAudioReciterMode(reciter);
        }}
        onClose={() => setVoiceModalOpen(false)}
        onError={onError}
      />
    </>
  );
};
