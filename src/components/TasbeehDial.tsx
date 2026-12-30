import React, {useId} from 'react';
import {CounterState, DhikrItem} from '../types/tasbeeh';

export const RING_SIZE = 340;
export const STROKE_WIDTH = 9;
export const RADIUS = 148;
export const BEAD_RADIUS = 132;
export const BEAD_COUNT = 22;
export const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface TasbeehDialProps {
  counter: CounterState;
  dhikr: DhikrItem;
  accentColor?: string;
  tapHint: string;
  justCompleted: boolean;
  motionEnabled: boolean;
  rippleKey: number;
  popKey: number;
  onTap: () => void;
}

export const TasbeehDial: React.FC<TasbeehDialProps> = ({
  counter,
  dhikr,
  accentColor,
  tapHint,
  justCompleted,
  motionEnabled,
  rippleKey,
  popKey,
  onTap,
}) => {
  const uid = useId().replace(/:/g, '');
  const ringGradientId = `tasbeeh-gold-ring-${uid}`;
  const beadGradientId = `bead-gem-${uid}`;

  const isUnlimited = counter.target === 0;
  const rawProgress = isUnlimited ? (counter.count % 33) / 33 : counter.count / counter.target;
  const clampedProgress = Math.min(1, Math.max(0, rawProgress));
  const percentage = isUnlimited ? 100 : Math.min(100, Math.round(rawProgress * 100));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clampedProgress);
  const beadRotationDeg = (counter.count % BEAD_COUNT) * (360 / BEAD_COUNT);

  const angleRad = clampedProgress * 2 * Math.PI - Math.PI / 2;
  const tipX = RING_SIZE / 2 + RADIUS * Math.cos(angleRad);
  const tipY = RING_SIZE / 2 + RADIUS * Math.sin(angleRad);

  return (
    <div className="relative flex h-[296px] w-[296px] shrink-0 items-center justify-center sm:h-[340px] sm:w-[340px]">
      {/* Completion Golden Halo */}
      {justCompleted && motionEnabled && (
        <div
          key={`halo-${counter.completedRounds}`}
          className="animate-completion-halo pointer-events-none absolute inset-4 rounded-full border-2 border-[#D8B66A]"
          aria-hidden="true"
        />
      )}

      {/* Tap Ripple */}
      {rippleKey > 0 && motionEnabled && (
        <div
          key={rippleKey}
          className="animate-ripple pointer-events-none absolute inset-8 rounded-full border border-[#D8B66A]/70"
          aria-hidden="true"
        />
      )}

      {/* SVG Progress Ring + Animated Rotating Prayer Bead Track */}
      <svg
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={ringGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2DFAA" />
            <stop offset="50%" stopColor={accentColor || '#D8B66A'} />
            <stop offset="100%" stopColor="#A88B4A" />
          </linearGradient>
          <radialGradient id={beadGradientId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#65D0A8" />
            <stop offset="55%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#041913" />
          </radialGradient>
        </defs>

        {/* Base track */}
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          fill="none"
          className="stroke-[#064E3B]/12 dark:stroke-[#F5F5F0]/10"
          strokeWidth={STROKE_WIDTH}
        />

        {/* Active Progress Arc */}
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={`url(#${ringGradientId})`}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          style={{
            transition: motionEnabled
              ? 'stroke-dashoffset 200ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
          }}
        />

        {/* Orbiting Digital Tasbeeh Beads */}
        <g
          transform={`rotate(${beadRotationDeg} ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          style={{
            transition: motionEnabled
              ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
          }}
        >
          {Array.from({length: BEAD_COUNT}).map((_, i) => {
            const a = (i / BEAD_COUNT) * 2 * Math.PI - Math.PI / 2;
            const bx = RING_SIZE / 2 + BEAD_RADIUS * Math.cos(a);
            const by = RING_SIZE / 2 + BEAD_RADIUS * Math.sin(a);
            const isImam = i === 0;
            return (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r={isImam ? 5.2 : 3.2}
                fill={isImam ? '#D8B66A' : `url(#${beadGradientId})`}
                opacity={isImam ? 0.95 : 0.72}
              />
            );
          })}
        </g>

        {/* Traveling Gold Tip Marker */}
        {clampedProgress > 0 && (
          <circle
            cx={tipX}
            cy={tipY}
            r={STROKE_WIDTH * 0.62}
            fill="#F5E6BC"
          />
        )}
      </svg>

      {/* Central Interactive Orb */}
      <button
        type="button"
        onClick={onTap}
        aria-label={`Count ${dhikr.name}. Current count ${counter.count}${isUnlimited ? '' : ` of ${counter.target}`}.`}
        className="tasbeeh-orb relative flex h-[214px] w-[214px] cursor-pointer flex-col items-center justify-center rounded-full border border-[#D8B66A]/35 text-[#F5F5F0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D8B66A]/55 sm:h-[244px] sm:w-[244px]"
      >
        <span className="text-[11px] font-medium tracking-widest uppercase text-[#E4CFA0]/85 tabular-nums">
          {isUnlimited ? 'Unlimited' : `${percentage}%`}
        </span>
        <span
          key={popKey}
          className={`my-1 font-sans text-6xl font-bold tracking-tight tabular-nums text-[#F5F5F0] sm:text-7xl ${
            popKey > 0 && motionEnabled ? 'animate-count-pop' : ''
          }`}
        >
          {counter.count.toLocaleString()}
        </span>
        <span className="text-xs font-medium text-[#D8B66A]">
          {tapHint}
        </span>
      </button>
    </div>
  );
};
