import React, {useEffect, useState} from 'react';
import {prefersReducedMotion} from '../utils/feedback';
import {BrandLogo} from './BrandLogo';

export const SplashScreen: React.FC = () => {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>(() =>
    prefersReducedMotion() ? 'gone' : 'visible'
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 650);
    const removeTimer = window.setTimeout(() => setPhase('gone'), 1080);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#080D0B] px-6 text-center ${
        phase === 'fading' ? 'animate-splash-out' : ''
      }`}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,78,59,0.38),transparent_62%)]" />
      <div className="relative flex flex-col items-center">
        <BrandLogo
          size="lg"
          priority
          className="shadow-[0_24px_60px_-14px_rgba(0,0,0,0.8)] ring-1 ring-[#D8B66A]/45"
        />
        <p className="mt-5 font-display text-3xl font-semibold tracking-tight text-[#F5F5F0]">
          Tasbeeh Counter
        </p>
        <p className="mt-1 text-sm text-[#D8B66A]">Your Daily Dhikr Companion</p>
      </div>
    </div>
  );
};
