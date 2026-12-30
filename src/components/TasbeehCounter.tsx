import React, {useEffect, useRef, useState} from 'react';
import {
  BookmarkCheck,
  Check,
  ChevronRight,
  Heart,
  Infinity as InfinityIcon,
  Maximize2,
  Plus,
  Repeat,
  RotateCcw,
  Sun,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {PRESET_TARGETS, UILabels} from '../data/dhikr';
import {
  AppSettings,
  ArabicStudioVoiceId,
  AudioReciterMode,
  CounterState,
  DhikrItem,
} from '../types/tasbeeh';
import {isVibrationSupported} from '../utils/feedback';
import {isValidTarget} from '../utils/storage';
import {ArabicAudioPanel} from './ArabicAudioPanel';
import {TasbeehDial} from './TasbeehDial';

interface TasbeehCounterProps {
  counter: CounterState;
  dhikr: DhikrItem;
  settings: AppSettings;
  labels: UILabels['counter'];
  isFavourite: boolean;
  justCompleted: boolean;
  wakeLockActive: boolean;
  onIncrement: () => void;
  onUndo: () => void;
  onRequestReset: () => void;
  onSelectTarget: (target: number) => void;
  onToggleAutoCycle: () => void;
  onToggleFavourite: (id: string) => void;
  onSaveSession: (manual?: boolean) => void;
  onContinueAfterComplete: () => void;
  onStartFreshRound: () => void;
  onNextDhikr: () => void;
  onEnterFocusMode: () => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
  onToggleWakeLock: () => void;
  onUpdateAudioVolume: (vol: number) => void;
  onToggleAudioRepeat: () => void;
  onUpdateAudioVoice: (voice: ArabicStudioVoiceId) => void;
  onUpdateAudioSpeed: (speed: number) => void;
  onUpdateAudioReciterMode: (mode: AudioReciterMode) => void;
  onError: (msg: string) => void;
  keyboardDisabled?: boolean;
}

export interface TasbeehCounterStageProps {
  counter: CounterState;
  dhikr: DhikrItem;
  settings: AppSettings;
  labels: UILabels['counter'];
  justCompleted: boolean;
  wakeLockActive: boolean;
  onIncrement: () => void;
  onUndo: () => void;
  onRequestReset: () => void;
  onSelectTarget: (target: number) => void;
  onToggleAutoCycle: () => void;
  onSaveSession: (manual?: boolean) => void;
  onContinueAfterComplete: () => void;
  onStartFreshRound: () => void;
  onNextDhikr: () => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
  onToggleWakeLock: () => void;
  onError: (msg: string) => void;
  keyboardDisabled?: boolean;
}

export const TasbeehCounterStage: React.FC<TasbeehCounterStageProps> = ({
  counter,
  dhikr,
  settings,
  labels,
  justCompleted,
  wakeLockActive,
  onIncrement,
  onUndo,
  onRequestReset,
  onSelectTarget,
  onToggleAutoCycle,
  onSaveSession,
  onContinueAfterComplete,
  onStartFreshRound,
  onNextDhikr,
  onToggleSound,
  onToggleVibration,
  onToggleWakeLock,
  onError,
  keyboardDisabled = false,
}) => {
  const [rippleKey, setRippleKey] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState(counter.target === 0 ? '33' : String(counter.target));
  const [customError, setCustomError] = useState<string | null>(null);
  const lastTapRef = useRef<number>(0);
  const vibrationAvailable = isVibrationSupported();

  useEffect(() => {
    if (counter.target > 0) setCustomValue(String(counter.target));
  }, [counter.target]);

  useEffect(() => {
    if (counter.count === 0 && counter.completedRounds === 0) {
      setRippleKey(0);
      setPopKey(0);
    }
  }, [counter.count, counter.completedRounds]);

  const isUnlimited = counter.target === 0;
  const rawProgress = isUnlimited ? (counter.count % 33) / 33 : counter.count / counter.target;
  const percentage = isUnlimited ? 100 : Math.min(100, Math.round(rawProgress * 100));
  const remaining = isUnlimited ? null : Math.max(0, counter.target - counter.count);

  const isPreset =
    counter.target === 0 || PRESET_TARGETS.includes(counter.target as (typeof PRESET_TARGETS)[number]);

  const motionEnabled = settings.animationsEnabled && settings.animationIntensity !== 'off';

  const handleTap = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 65) return;
    lastTapRef.current = now;

    if (motionEnabled) {
      setRippleKey((prev) => prev + 1);
      setPopKey((prev) => prev + 1);
    }
    onIncrement();
  };

  const handleTapRef = useRef(handleTap);
  handleTapRef.current = handleTap;

  useEffect(() => {
    if (keyboardDisabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || target.isContentEditable) {
        return;
      }
      e.preventDefault();
      handleTapRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardDisabled]);

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = customValue.trim();
    const parsed = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isFinite(parsed) || !isValidTarget(parsed)) {
      const msg = 'Enter a whole number between 1 and 99,999.';
      setCustomError(msg);
      onError(msg);
      return;
    }
    setCustomError(null);
    onSelectTarget(parsed);
    setCustomOpen(false);
  };

  return (
    <div className="glass-surface relative overflow-hidden rounded-[32px] p-5 sm:p-8 lg:p-10 shadow-[0_24px_70px_-28px_rgba(6,78,59,0.28)] dark:shadow-[0_28px_80px_-24px_rgba(0,0,0,0.72)]">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(216,182,106,0.12),transparent_65%)] dark:bg-[radial-gradient(circle,rgba(6,78,59,0.34),transparent_65%)]"
          aria-hidden="true"
        />

        <div className="relative flex flex-col items-center">
          {/* Active Dhikr Text */}
          <div className="mb-5 max-w-2xl text-center">
            <p
              className="arabic-text text-3xl font-normal text-[#064E3B] sm:text-4xl dark:text-[#D8B66A]"
              lang="ar"
            >
              {dhikr.arabic}
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-[#0D1F18] sm:text-xl dark:text-[#F5F5F0]">
              {dhikr.name}
            </h2>
            <p className="mt-0.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
              {dhikr.meaning}
            </p>
            {settings.showHindi && dhikr.hindi && (
              <p className="mt-1 text-sm text-[#587066] dark:text-[#9FB0A8]">{dhikr.hindi}</p>
            )}
            <p className="mt-1.5 text-xs text-[#587066] dark:text-[#8FA39A]">
              {dhikr.recommendedLabel} · {dhikr.reference}
            </p>
          </div>

          {/* Target Completion Inline Banner */}
          {justCompleted && !isUnlimited && (
            <div
              role="status"
              aria-live="polite"
              className="animate-fade-slide-up mb-5 flex w-full max-w-lg flex-col items-center gap-3 rounded-2xl border border-[#A88B4A]/45 bg-[#D8B66A]/14 px-5 py-4 text-center dark:border-[#D8B66A]/35 dark:bg-[#D8B66A]/10"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#6F5219] dark:text-[#F0D99C]">
                <Check className="h-4 w-4" />
                <span>Target reached — {counter.target.toLocaleString()} {dhikr.name}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onStartFreshRound}
                  className="btn-gold-metallic inline-flex min-h-[40px] items-center rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  New cycle
                </button>
                <button
                  type="button"
                  onClick={onContinueAfterComplete}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-[#064E3B]/20 bg-white/75 px-4 py-2 text-xs font-medium text-[#0D1F18] whitespace-nowrap dark:border-[#D8B66A]/25 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]"
                >
                  Continue counting
                </button>
                <button
                  type="button"
                  onClick={onNextDhikr}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#064E3B]/20 bg-white/75 px-4 py-2 text-xs font-medium text-[#0D1F18] whitespace-nowrap dark:border-[#D8B66A]/25 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]"
                >
                  <span>Next Dhikr</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Tappable Stage Around the Orb */}
          <div
            onClick={(e) => {
              // Avoid double firing when clicking the orb button itself
              if ((e.target as HTMLElement).closest('button')) return;
              handleTap();
            }}
            className="flex w-full cursor-pointer touch-manipulation flex-col items-center justify-center py-2 select-none"
          >
            <TasbeehDial
              counter={counter}
              dhikr={dhikr}
              accentColor={settings.accentColor}
              tapHint={labels.tapHint}
              justCompleted={justCompleted}
              motionEnabled={motionEnabled}
              rippleKey={rippleKey}
              popKey={popKey}
              onTap={handleTap}
            />
          </div>

          {/* Dedicated +1 Increment Button */}
          <button
            type="button"
            onClick={handleTap}
            className="btn-gold-metallic mt-2 inline-flex min-h-[48px] min-w-[160px] items-center justify-center gap-2 rounded-2xl px-8 py-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]"
          >
            <Plus className="h-4 w-4" />
            <span>Count +1</span>
          </button>

          {/* Metrics Row */}
          <div className="mt-7 grid w-full max-w-xl grid-cols-2 gap-4 border-y border-[#064E3B]/10 py-4 text-center sm:grid-cols-4 dark:border-[#D8B66A]/14">
            <div>
              <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{labels.targetLabel}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                {isUnlimited ? 'Unlimited' : counter.target.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{labels.remainingLabel}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                {remaining === null ? '—' : remaining.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{labels.progressLabel}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
                {isUnlimited ? 'Open' : `${percentage}%`}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{labels.roundLabel}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                {counter.completedRounds + (isUnlimited || counter.count < counter.target ? 1 : 0)}
              </p>
            </div>
          </div>

          {/* Target Selector */}
          <div className="mt-6 flex w-full flex-col items-center gap-3">
            <div
              className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[#064E3B]/6 p-1.5 dark:bg-[#080D0B]/65"
              role="group"
              aria-label="Target count options"
            >
              {PRESET_TARGETS.map((preset) => {
                const active = counter.target === preset && !customOpen;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setCustomOpen(false);
                      setCustomError(null);
                      onSelectTarget(preset);
                    }}
                    className={`min-h-[40px] min-w-[50px] rounded-xl px-3 py-2 text-xs font-semibold tabular-nums whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#071610]'
                        : 'text-[#3A5248] hover:text-[#064E3B] dark:text-[#C6D1CC] dark:hover:text-[#F5F5F0]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setCustomOpen(false);
                  setCustomError(null);
                  onSelectTarget(0);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isUnlimited && !customOpen
                    ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#071610]'
                    : 'text-[#3A5248] hover:text-[#064E3B] dark:text-[#C6D1CC] dark:hover:text-[#F5F5F0]'
                }`}
              >
                <InfinityIcon className="h-3.5 w-3.5" />
                <span>Unlimited</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCustomOpen((prev) => !prev);
                  setCustomError(null);
                }}
                className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  customOpen || !isPreset
                    ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#071610]'
                    : 'text-[#3A5248] hover:text-[#064E3B] dark:text-[#C6D1CC] dark:hover:text-[#F5F5F0]'
                }`}
              >
                {!isPreset && !customOpen ? `Custom (${counter.target})` : 'Custom'}
              </button>
            </div>

            {customOpen && (
              <form onSubmit={handleApplyCustom} className="animate-fade-slide-up flex w-full max-w-xs flex-col gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="custom-target-input" className="sr-only">
                    Custom target count
                  </label>
                  <input
                    id="custom-target-input"
                    type="number"
                    min={1}
                    max={99999}
                    step={1}
                    value={customValue}
                    onChange={(e) => {
                      setCustomValue(e.target.value);
                      setCustomError(null);
                    }}
                    placeholder="1 – 99999"
                    className="min-h-[44px] flex-1 rounded-xl border border-[#064E3B]/20 bg-white/90 px-3.5 py-2 text-sm tabular-nums text-[#0D1F18] focus:border-[#A88B4A] focus:outline-none focus:ring-2 focus:ring-[#D8B66A]/40 dark:border-[#D8B66A]/25 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
                  />
                  <button
                    type="submit"
                    className="btn-gold-metallic min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap"
                  >
                    Set
                  </button>
                </div>
                {customError && (
                  <p className="text-center text-xs text-red-700 dark:text-red-300" role="alert">
                    {customError}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Primary Controls Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onUndo}
              disabled={counter.count === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064E3B]/15 bg-white/60 px-4 py-2 text-sm font-medium text-[#0D1F18] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#D8B66A]/18 dark:bg-[#080D0B]/45 dark:text-[#F5F5F0]"
            >
              <Undo2 className="h-4 w-4" />
              <span>{labels.undo}</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveSession(true)}
              disabled={counter.count === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064E3B]/15 bg-white/60 px-4 py-2 text-sm font-medium text-[#0D1F18] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#D8B66A]/18 dark:bg-[#080D0B]/45 dark:text-[#F5F5F0]"
            >
              <BookmarkCheck className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" />
              <span>{labels.save}</span>
            </button>

            <button
              type="button"
              onClick={onRequestReset}
              disabled={counter.count === 0 && counter.completedRounds === 0 && !justCompleted}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064E3B]/15 bg-white/60 px-4 py-2 text-sm font-medium text-[#0D1F18] whitespace-nowrap hover:border-red-500/45 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#D8B66A]/18 dark:bg-[#080D0B]/45 dark:text-[#F5F5F0] dark:hover:text-red-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{labels.reset}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoCycle}
              aria-pressed={counter.autoCycle}
              title="Automatically start next cycle after target completion"
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                counter.autoCycle
                  ? 'border-[#A88B4A]/55 bg-[#D8B66A]/18 text-[#7F6020] dark:text-[#D8B66A]'
                  : 'border-[#064E3B]/15 bg-white/50 text-[#587066] dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/40 dark:text-[#8FA39A]'
              }`}
            >
              <Repeat className="h-4 w-4" />
              <span>Auto-cycle</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
              aria-pressed={settings.soundEnabled}
              title={settings.soundEnabled ? 'Click sound on' : 'Click sound off'}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                settings.soundEnabled
                  ? 'border-[#A88B4A]/45 bg-[#D8B66A]/16 text-[#7F6020] dark:text-[#D8B66A]'
                  : 'border-[#064E3B]/15 bg-white/50 text-[#587066] dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/40 dark:text-[#8FA39A]'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={onToggleVibration}
              aria-label={
                !vibrationAvailable
                  ? 'Vibration not supported'
                  : settings.vibrationEnabled
                    ? 'Turn vibration off'
                    : 'Turn vibration on'
              }
              aria-pressed={settings.vibrationEnabled && vibrationAvailable}
              title={
                !vibrationAvailable
                  ? 'Vibration not supported on this device'
                  : settings.vibrationEnabled
                    ? 'Vibration ON'
                    : 'Vibration OFF'
              }
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                settings.vibrationEnabled && vibrationAvailable
                  ? 'border-[#A88B4A]/45 bg-[#D8B66A]/16 text-[#7F6020] dark:text-[#D8B66A]'
                  : 'border-[#064E3B]/15 bg-white/50 text-[#587066] dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/40 dark:text-[#8FA39A]'
              }`}
            >
              <Vibrate className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={onToggleWakeLock}
              aria-pressed={settings.wakeLockEnabled}
              title={wakeLockActive ? 'Screen Wake Lock active' : 'Keep screen awake while counting'}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                settings.wakeLockEnabled
                  ? 'border-[#A88B4A]/50 bg-[#D8B66A]/16 text-[#7F6020] dark:text-[#D8B66A]'
                  : 'border-[#064E3B]/15 bg-white/50 text-[#587066] dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/40 dark:text-[#8FA39A]'
              }`}
            >
              <Sun className="h-4 w-4" />
              <span className="hidden sm:inline">{wakeLockActive ? 'Awake' : 'Wake Lock'}</span>
            </button>
          </div>
        </div>
      </div>
  );
};

export const TasbeehCounter: React.FC<TasbeehCounterProps> = ({
  counter,
  dhikr,
  settings,
  labels,
  isFavourite,
  justCompleted,
  wakeLockActive,
  onIncrement,
  onUndo,
  onRequestReset,
  onSelectTarget,
  onToggleAutoCycle,
  onToggleFavourite,
  onSaveSession,
  onContinueAfterComplete,
  onStartFreshRound,
  onNextDhikr,
  onEnterFocusMode,
  onToggleSound,
  onToggleVibration,
  onToggleWakeLock,
  onUpdateAudioVolume,
  onToggleAudioRepeat,
  onUpdateAudioVoice,
  onUpdateAudioSpeed,
  onUpdateAudioReciterMode,
  onError,
  keyboardDisabled = false,
}) => {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Smart Tasbeeh Counter
          </h1>
          <p className="mt-1 text-sm text-[#587066] dark:text-[#8FA39A]">
            Tap anywhere on the stage, press the +1 button, or hit Space to count.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavourite(dhikr.id)}
            aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavourite}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              isFavourite
                ? 'border-[#A88B4A]/55 bg-[#D8B66A]/18 text-[#7F6020] dark:text-[#D8B66A]'
                : 'border-[#064E3B]/15 text-[#3A5248] hover:border-[#A88B4A]/45 dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
            <span>{isFavourite ? 'Favourited' : 'Favourite'}</span>
          </button>

          <button
            type="button"
            onClick={onEnterFocusMode}
            className="btn-gold-metallic inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-transform active:scale-95"
          >
            <Maximize2 className="h-4 w-4" />
            <span>Focus Mode</span>
          </button>
        </div>
      </div>

      {/* Main Counter Stage */}
      <TasbeehCounterStage
        counter={counter}
        dhikr={dhikr}
        settings={settings}
        labels={labels}
        justCompleted={justCompleted}
        wakeLockActive={wakeLockActive}
        onIncrement={onIncrement}
        onUndo={onUndo}
        onRequestReset={onRequestReset}
        onSelectTarget={onSelectTarget}
        onToggleAutoCycle={onToggleAutoCycle}
        onSaveSession={onSaveSession}
        onContinueAfterComplete={onContinueAfterComplete}
        onStartFreshRound={onStartFreshRound}
        onNextDhikr={onNextDhikr}
        onToggleSound={onToggleSound}
        onToggleVibration={onToggleVibration}
        onToggleWakeLock={onToggleWakeLock}
        onError={onError}
        keyboardDisabled={keyboardDisabled}
      />

      <ArabicAudioPanel
        dhikr={dhikr}
        settings={settings}
        onUpdateAudioVolume={onUpdateAudioVolume}
        onToggleAudioRepeat={onToggleAudioRepeat}
        onUpdateAudioVoice={onUpdateAudioVoice}
        onUpdateAudioSpeed={onUpdateAudioSpeed}
        onUpdateAudioReciterMode={onUpdateAudioReciterMode}
        onError={onError}
      />
    </div>
  );
};
