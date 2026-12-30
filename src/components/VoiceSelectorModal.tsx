import React, {useEffect, useMemo, useState} from 'react';
import {Check, Loader2, Play, Square, X} from 'lucide-react';
import {
  getQuranReciter,
  getStudioVoice,
  QURAN_AYAH_BY_DHIKR_ID,
  QURAN_RECITERS,
  QuranReciterOption,
  STUDIO_ARABIC_VOICES,
  StudioVoiceOption,
  VOICE_CATEGORY_TABS,
  VoiceCategoryFilter,
} from '../data/audioVoices';
import {ArabicStudioVoiceId, AudioReciterMode, DhikrItem} from '../types/tasbeeh';
import {playArabicAudio, stopArabicAudio} from '../utils/audio';

interface VoiceSelectorModalProps {
  open: boolean;
  dhikr: DhikrItem;
  selectedVoice: ArabicStudioVoiceId;
  selectedReciterMode: AudioReciterMode;
  volume: number;
  speed: number;
  onSelectStudioVoice: (voice: ArabicStudioVoiceId) => void;
  onSelectQuranReciter: (reciter: Exclude<AudioReciterMode, 'studio'>) => void;
  onClose: () => void;
  onError: (msg: string) => void;
}

type PreviewKey = string | null; // e.g. 'studio:Charon' | 'quran:husary'

const MiniEqualizer: React.FC = () => (
  <span className="inline-flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
    <span
      className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#064E3B] dark:bg-[#D8B66A]"
      style={{animationDelay: '0ms'}}
    />
    <span
      className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#064E3B] dark:bg-[#D8B66A]"
      style={{animationDelay: '160ms'}}
    />
    <span
      className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#064E3B] dark:bg-[#D8B66A]"
      style={{animationDelay: '320ms'}}
    />
  </span>
);

export const VoiceSelectorModal: React.FC<VoiceSelectorModalProps> = ({
  open,
  dhikr,
  selectedVoice,
  selectedReciterMode,
  volume,
  speed,
  onSelectStudioVoice,
  onSelectQuranReciter,
  onClose,
  onError,
}) => {
  const [category, setCategory] = useState<VoiceCategoryFilter>('all');
  const [previewKey, setPreviewKey] = useState<PreviewKey>(null);
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [previewError, setPreviewError] = useState<string | null>(null);

  const ayahRef = QURAN_AYAH_BY_DHIKR_ID[dhikr.id];

  // Stop preview cleanly when closing or unmounting
  useEffect(() => {
    if (!open) {
      setPreviewKey(null);
      setPreviewStatus('idle');
      setPreviewError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopArabicAudio();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const filteredStudio = useMemo(() => {
    if (category === 'quran-reciters') return [];
    if (category === 'all') return STUDIO_ARABIC_VOICES;
    return STUDIO_ARABIC_VOICES.filter((v) => v.category === category);
  }, [category]);

  const filteredReciters = useMemo(() => {
    if (category === 'all' || category === 'quran-reciters') return QURAN_RECITERS;
    return [];
  }, [category]);

  if (!open) return null;

  const stopPreview = () => {
    stopArabicAudio();
    setPreviewKey(null);
    setPreviewStatus('idle');
    setPreviewError(null);
  };

  const handleClose = () => {
    stopPreview();
    onClose();
  };

  const handlePreviewStudio = (e: React.MouseEvent, voice: StudioVoiceOption) => {
    e.stopPropagation();
    const key = `studio:${voice.id}`;
    if (previewKey === key && (previewStatus === 'loading' || previewStatus === 'playing')) {
      stopPreview();
      return;
    }
    setPreviewError(null);
    setPreviewKey(key);
    setPreviewStatus('loading');
    void playArabicAudio({
      dhikrId: dhikr.id,
      text: dhikr.arabic,
      voice: voice.id,
      reciterMode: 'studio',
      volume,
      speed,
      repeat: false,
      onUpdate: (snap) => {
        if (snap.status === 'loading') {
          setPreviewStatus('loading');
        } else if (snap.status === 'playing') {
          setPreviewStatus('playing');
        } else if (snap.status === 'error') {
          setPreviewKey(null);
          setPreviewStatus('idle');
          const msg = snap.errorMessage || 'Could not play voice preview.';
          setPreviewError(msg);
          onError(msg);
        } else if (snap.status === 'idle') {
          setPreviewKey((prev) => (prev === key ? null : prev));
          setPreviewStatus('idle');
        }
      },
    });
  };

  const handlePreviewReciter = (e: React.MouseEvent, reciter: QuranReciterOption) => {
    e.stopPropagation();
    const key = `quran:${reciter.id}`;
    if (previewKey === key && (previewStatus === 'loading' || previewStatus === 'playing')) {
      stopPreview();
      return;
    }
    setPreviewError(null);
    setPreviewKey(key);
    setPreviewStatus('loading');
    // Audition the genuine EveryAyah Surah At-Tawbah 9:129 recording
    void playArabicAudio({
      dhikrId: 'hasbiyallahu-morning',
      text: dhikr.arabic,
      voice: selectedVoice,
      reciterMode: reciter.id,
      volume,
      speed,
      repeat: false,
      onUpdate: (snap) => {
        if (snap.status === 'loading') {
          setPreviewStatus('loading');
        } else if (snap.status === 'playing') {
          setPreviewStatus('playing');
        } else if (snap.status === 'error') {
          setPreviewKey(null);
          setPreviewStatus('idle');
          const msg = snap.errorMessage || 'Could not load recitation preview.';
          setPreviewError(msg);
          onError(msg);
        } else if (snap.status === 'idle') {
          setPreviewKey((prev) => (prev === key ? null : prev));
          setPreviewStatus('idle');
        }
      },
    });
  };

  const currentStudio = getStudioVoice(selectedVoice);
  const currentReciter = getQuranReciter(selectedReciterMode);
  const footerSummary = currentReciter
    ? ayahRef
      ? `${currentReciter.shortName} · ${ayahRef.referenceLabel}`
      : `${currentReciter.shortName} (Quran 9:129) · ${currentStudio.name} for current Dhikr`
    : `${currentStudio.name} · ${currentStudio.register}`;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-md sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-selector-title"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-slide-up flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[#064E3B]/15 bg-[#F8F8F4]/95 shadow-[0_32px_90px_-20px_rgba(6,78,59,0.35)] backdrop-blur-2xl sm:max-h-[86vh] sm:max-w-3xl sm:rounded-[28px] dark:border-[#D8B66A]/22 dark:bg-[#0B1511]/95 dark:shadow-[0_36px_100px_-18px_rgba(0,0,0,0.8)]"
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-[#064E3B]/20 dark:bg-[#F5F5F0]/22" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 sm:px-7 sm:pt-6">
          <div>
            <h2
              id="voice-selector-title"
              className="font-display text-2xl font-semibold tracking-tight text-[#0D1F18] sm:text-3xl dark:text-[#F5F5F0]"
            >
              Recitation Voices
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#587066] sm:text-sm dark:text-[#9FB0A8]">
              Preview and choose a studio voice for exact Dhikr sync or a human Quran reciter.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close voice selector"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#064E3B]/12 bg-white/70 text-[#3A5248] transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] dark:border-[#D8B66A]/20 dark:bg-[#123A2D]/40 dark:text-[#F5F5F0] dark:hover:bg-[#123A2D]/65"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Apple-style Segmented Category Bar */}
        <div className="px-5 pb-4 sm:px-7">
          <div
            role="tablist"
            aria-label="Voice categories"
            className="flex gap-1 overflow-x-auto rounded-2xl bg-[#064E3B]/7 p-1 dark:bg-[#F5F5F0]/6"
          >
            {VOICE_CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`min-h-[40px] flex-1 shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                    active
                      ? 'bg-white text-[#064E3B] shadow-sm dark:bg-[#163A2E] dark:text-[#F2DFAA]'
                      : 'text-[#587066] hover:text-[#0D1F18] dark:text-[#9FB0A8] dark:hover:text-[#F5F5F0]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Profile Cards */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 sm:px-7">
          {previewError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-amber-600/30 bg-amber-500/10 px-4 py-2.5 text-xs text-[#6F5219] dark:border-[#D8B66A]/35 dark:bg-[#D8B66A]/10 dark:text-[#F0D99C]"
            >
              {previewError}
            </div>
          )}

          {/* Studio Arabic Voices Section */}
          {filteredStudio.length > 0 && (
            <section className={filteredReciters.length > 0 ? 'mb-6' : ''}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                  Studio Arabic Voices
                </h3>
                <span className="text-xs text-[#587066] dark:text-[#8FA39A]">
                  Exact sync · {dhikr.name}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredStudio.map((voice) => {
                  const isSelected =
                    selectedReciterMode === 'studio' && selectedVoice === voice.id;
                  const key = `studio:${voice.id}`;
                  const isThisPreviewing = previewKey === key;
                  const isLoading = isThisPreviewing && previewStatus === 'loading';
                  const isPlaying = isThisPreviewing && previewStatus === 'playing';

                  return (
                    <div
                      key={voice.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectStudioVoice(voice.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectStudioVoice(voice.id);
                        }
                      }}
                      aria-pressed={isSelected}
                      className={`group relative flex cursor-pointer flex-col justify-between rounded-[22px] border p-4 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                        isSelected
                          ? 'border-[#A88B4A]/70 bg-gradient-to-br from-[#D8B66A]/14 via-white/85 to-[#064E3B]/6 shadow-[0_14px_34px_-16px_rgba(6,78,59,0.28)] dark:border-[#D8B66A]/65 dark:from-[#D8B66A]/14 dark:via-[#112A22]/85 dark:to-[#081511]/90'
                          : 'border-[#064E3B]/12 bg-white/75 hover:border-[#A88B4A]/45 hover:bg-white/95 dark:border-[#F5F5F0]/10 dark:bg-[#11211B]/65 dark:hover:border-[#D8B66A]/35 dark:hover:bg-[#142921]/85'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3.5">
                          {/* Refined Arabic Calligraphic Monogram Emblem */}
                          <div
                            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${voice.accentGradient} text-[#F2DFAA] shadow-inner transition-transform duration-200 group-hover:scale-[1.03] ${
                              isSelected || isPlaying
                                ? 'ring-2 ring-[#D8B66A]/75 ring-offset-2 ring-offset-[#F8F8F4] dark:ring-offset-[#0B1511]'
                                : ''
                            }`}
                          >
                            <span className="arabic-text text-xl leading-none font-bold" lang="ar">
                              {voice.monogram}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                                {voice.name}
                              </p>
                              {isPlaying && <MiniEqualizer />}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[#587066] dark:text-[#9FB0A8]">
                              {voice.register} · {voice.paceLabel}
                            </p>
                          </div>
                        </div>

                        {/* Preview Button */}
                        <button
                          type="button"
                          onClick={(e) => handlePreviewStudio(e, voice)}
                          aria-label={
                            isPlaying
                              ? `Stop ${voice.name} preview`
                              : `Preview ${voice.name}`
                          }
                          title={isPlaying ? 'Stop preview' : 'Preview voice'}
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                            isPlaying || isLoading
                              ? 'border-[#A88B4A] bg-[#064E3B] text-[#F2DFAA] dark:bg-[#D8B66A] dark:text-[#071610]'
                              : 'border-[#064E3B]/15 bg-white/85 text-[#064E3B] hover:border-[#A88B4A]/60 hover:bg-[#D8B66A]/15 dark:border-[#D8B66A]/25 dark:bg-[#080D0B]/70 dark:text-[#D8B66A] dark:hover:bg-[#D8B66A]/18'
                          }`}
                        >
                          {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : isPlaying ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-4 w-4 translate-x-[1px]" />
                          )}
                        </button>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
                        {voice.description}
                      </p>

                      {/* Card Footer: Selected State */}
                      <div className="mt-3.5 flex items-center justify-between border-t border-[#064E3B]/8 pt-2.5 text-xs dark:border-[#F5F5F0]/8">
                        <span className="text-[#587066] dark:text-[#8FA39A]">
                          Studio neural voice
                        </span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B] dark:text-[#D8B66A]">
                            <Check className="h-3.5 w-3.5" />
                            <span>Selected</span>
                          </span>
                        ) : (
                          <span className="font-medium text-[#587066] transition-colors group-hover:text-[#064E3B] dark:text-[#8FA39A] dark:group-hover:text-[#D8B66A]">
                            Tap to select
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Publicly Licensed Human Quran Reciters Section */}
          {filteredReciters.length > 0 && (
            <section>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                  Human Quran Reciters
                </h3>
                <span className="text-xs text-[#587066] dark:text-[#8FA39A]">
                  EveryAyah.com · Surah At-Tawbah 9:129
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredReciters.map((reciter) => {
                  const isSelected = selectedReciterMode === reciter.id;
                  const key = `quran:${reciter.id}`;
                  const isThisPreviewing = previewKey === key;
                  const isLoading = isThisPreviewing && previewStatus === 'loading';
                  const isPlaying = isThisPreviewing && previewStatus === 'playing';

                  return (
                    <div
                      key={reciter.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectQuranReciter(reciter.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectQuranReciter(reciter.id);
                        }
                      }}
                      aria-pressed={isSelected}
                      className={`group relative flex cursor-pointer flex-col justify-between rounded-[22px] border p-4 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                        isSelected
                          ? 'border-[#A88B4A]/70 bg-gradient-to-br from-[#D8B66A]/18 via-white/85 to-[#064E3B]/6 shadow-[0_14px_34px_-16px_rgba(168,139,74,0.35)] dark:border-[#D8B66A]/70 dark:from-[#D8B66A]/16 dark:via-[#1B2418]/85 dark:to-[#0C1510]/90'
                          : 'border-[#064E3B]/12 bg-white/75 hover:border-[#A88B4A]/45 hover:bg-white/95 dark:border-[#F5F5F0]/10 dark:bg-[#11211B]/65 dark:hover:border-[#D8B66A]/35 dark:hover:bg-[#142921]/85'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div
                            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${reciter.accentGradient} text-[#F5E6BC] shadow-inner transition-transform duration-200 group-hover:scale-[1.03] ${
                              isSelected || isPlaying
                                ? 'ring-2 ring-[#D8B66A]/80 ring-offset-2 ring-offset-[#F8F8F4] dark:ring-offset-[#0B1511]'
                                : ''
                            }`}
                          >
                            <span className="arabic-text text-xl leading-none font-bold" lang="ar">
                              {reciter.monogram}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                                {reciter.shortName}
                              </p>
                              {isPlaying && <MiniEqualizer />}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[#587066] dark:text-[#9FB0A8]">
                              {reciter.styleLabel} · Public recording
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handlePreviewReciter(e, reciter)}
                          aria-label={
                            isPlaying
                              ? `Stop ${reciter.name} preview`
                              : `Preview ${reciter.name}`
                          }
                          title={isPlaying ? 'Stop preview' : 'Preview Quran 9:129'}
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                            isPlaying || isLoading
                              ? 'border-[#A88B4A] bg-[#064E3B] text-[#F2DFAA] dark:bg-[#D8B66A] dark:text-[#071610]'
                              : 'border-[#064E3B]/15 bg-white/85 text-[#064E3B] hover:border-[#A88B4A]/60 hover:bg-[#D8B66A]/15 dark:border-[#D8B66A]/25 dark:bg-[#080D0B]/70 dark:text-[#D8B66A] dark:hover:bg-[#D8B66A]/18'
                          }`}
                        >
                          {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : isPlaying ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-4 w-4 translate-x-[1px]" />
                          )}
                        </button>
                      </div>

                      <p className="mt-2.5 text-xs font-medium text-[#0D1F18] dark:text-[#F5F5F0]">
                        {reciter.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
                        {reciter.description}
                      </p>
                      {!ayahRef && (
                        <p className="mt-2 text-[11px] text-[#7F6020] dark:text-[#D8B66A]">
                          Plays on Quranic Dhikr (9:129); studio voice handles {dhikr.name}.
                        </p>
                      )}

                      <div className="mt-3.5 flex items-center justify-between border-t border-[#064E3B]/8 pt-2.5 text-xs dark:border-[#F5F5F0]/8">
                        <span className="text-[#587066] dark:text-[#8FA39A]">
                          EveryAyah.com
                        </span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#7F6020] dark:text-[#D8B66A]">
                            <Check className="h-3.5 w-3.5" />
                            <span>Selected</span>
                          </span>
                        ) : (
                          <span className="font-medium text-[#587066] transition-colors group-hover:text-[#064E3B] dark:text-[#8FA39A] dark:group-hover:text-[#D8B66A]">
                            Tap to select
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#064E3B]/10 bg-white/65 px-5 py-4 pb-safe backdrop-blur-md sm:px-7 dark:border-[#D8B66A]/15 dark:bg-[#08120E]/75">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              {footerSummary}
            </p>
            <p className="text-[11px] text-[#587066] dark:text-[#8FA39A]">
              Saved automatically on this device
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="btn-gold-metallic inline-flex min-h-[44px] items-center justify-center rounded-xl px-6 py-2 text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
