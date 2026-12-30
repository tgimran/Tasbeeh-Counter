// Gentle Web Audio API bead-tap sound & target completion chime with safe browser fallbacks

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {
        // Ignore autoplay restriction errors
      });
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTapSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Soft resonant wood/bead click tone
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Audio playback safely ignored
  }
}

export function playCompletionSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 warm harmonic chord
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  } catch {
    // Audio playback safely ignored
  }
}

type VibratePattern = number | number[];

type NavigatorWithVibrate = Navigator & {
  webkitVibrate?: (pattern: VibratePattern) => boolean;
  mozVibrate?: (pattern: VibratePattern) => boolean;
  msVibrate?: (pattern: VibratePattern) => boolean;
};

// 40ms is crisp and reliably felt on Android ERM and LRA motors (14ms is often dropped)
export const TAP_VIBRATION_MS = 40;
export const COMPLETION_VIBRATION_PATTERN: number[] = [60, 50, 90];

function getVibrateFn(): ((pattern: VibratePattern) => boolean | void) | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as NavigatorWithVibrate;
  if (typeof nav.vibrate === 'function') return nav.vibrate;
  if (typeof nav.webkitVibrate === 'function') return nav.webkitVibrate;
  if (typeof nav.mozVibrate === 'function') return nav.mozVibrate;
  if (typeof nav.msVibrate === 'function') return nav.msVibrate;
  return null;
}

export function isVibrationSupported(): boolean {
  return getVibrateFn() !== null;
}

export function triggerVibrationPattern(pattern: VibratePattern): boolean {
  const vibrateFn = getVibrateFn();
  if (!vibrateFn) return false;
  try {
    const result = vibrateFn.call(navigator, pattern);
    // Chromium returns false when blocked (no user activation, iframe policy, or OS restriction).
    // Older/prefixed implementations may return undefined when accepted.
    return result !== false;
  } catch {
    return false;
  }
}

export function triggerTapVibration(): boolean {
  return triggerVibrationPattern(TAP_VIBRATION_MS);
}

export function triggerCompletionVibration(): boolean {
  return triggerVibrationPattern(COMPLETION_VIBRATION_PATTERN);
}

export function cancelVibration(): void {
  const vibrateFn = getVibrateFn();
  if (!vibrateFn) return;
  try {
    vibrateFn.call(navigator, 0);
  } catch {
    // Ignore blocked vibration cancel calls
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
