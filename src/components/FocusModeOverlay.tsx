import React, {useEffect, useRef} from 'react';
import {Minimize2} from 'lucide-react';
import {UILabels} from '../data/dhikr';
import {AppSettings, CounterState, DhikrItem} from '../types/tasbeeh';
import {TasbeehCounterStage} from './TasbeehCounter';

interface FocusModeOverlayProps {
  open: boolean;
  counter: CounterState;
  dhikr: DhikrItem;
  settings: AppSettings;
  labels: UILabels['counter'];
  justCompleted: boolean;
  wakeLockActive: boolean;
  modalOpen?: boolean;
  onExit: () => void;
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
}

export const FocusModeOverlay: React.FC<FocusModeOverlayProps> = ({
  open,
  counter,
  dhikr,
  settings,
  labels,
  justCompleted,
  wakeLockActive,
  modalOpen = false,
  onExit,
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
}) => {
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  // Lock background page scroll while Focus Mode is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Escape exits Focus Mode (when no confirmation modal is open above it)
  useEffect(() => {
    if (!open || modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExitRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, modalOpen]);

  if (!open) return null;

  const isUnlimited = counter.target === 0;
  const activeCycle = counter.completedRounds + (isUnlimited || counter.count < counter.target ? 1 : 0);

  return (
    <div
      className="app-canvas fixed inset-0 z-[80] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Immersive Tasbeeh Focus Mode"
    >
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-5 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-8">
        {/* Minimal Surrounding Focus Mode Top Bar */}
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-medium tracking-wide text-[#064E3B] dark:text-[#D8B66A]">
            Focus Mode · Cycle {activeCycle}
          </p>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064E3B]/20 bg-white/70 px-4 py-2 text-xs font-semibold text-[#0D1F18] whitespace-nowrap transition-colors hover:bg-white/90 dark:border-[#D8B66A]/35 dark:bg-[#123A2D]/50 dark:text-[#F5F5F0] dark:hover:bg-[#123A2D]/70"
          >
            <Minimize2 className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" />
            <span>Exit</span>
          </button>
        </div>

        {/* Exact Original Tasbeeh Counter Stage */}
        <div className="my-auto w-full">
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
            keyboardDisabled={modalOpen}
          />
        </div>
      </div>
    </div>
  );
};
