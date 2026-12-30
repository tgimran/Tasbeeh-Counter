import React from 'react';
import {Lock, ShieldCheck, Smartphone, WifiOff} from 'lucide-react';
import {BrandLogo} from './BrandLogo';

export const AboutSection: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
          About Tasbeeh Counter
        </h1>
        <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
          Your Daily Dhikr Companion
        </p>
      </div>

      <div className="glass-surface rounded-[28px] p-6 sm:p-10">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="flex flex-col items-center text-center md:col-span-4">
            <BrandLogo
              size="lg"
              className="shadow-[0_18px_44px_-16px_rgba(0,0,0,0.62)] ring-1 ring-[#D8B66A]/35"
            />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              Tasbeeh Counter
            </h2>
            <p className="mt-0.5 text-xs text-[#7F6020] dark:text-[#D8B66A]">
              Your Daily Dhikr Companion.
            </p>
          </div>

          <div className="md:col-span-8">
            <h3 className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              Built for uninterrupted remembrance
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
              Tasbeeh Counter is your daily digital Dhikr companion, designed to make remembering
              Allah simple, peaceful, and convenient. Count your Tasbeeh, track your Dhikr, and stay
              connected with daily remembrance through a beautiful and distraction-free experience.
            </p>
            <p className="mt-3 text-xs font-medium tracking-wide text-[#7F6020] dark:text-[#D8B66A]">
              © Developed and maintained by GW IMRAN
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B] dark:text-[#D8B66A]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    Private by design
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
                    No mandatory sign-up or external database. Every count and collection stays
                    strictly on this device.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B] dark:text-[#D8B66A]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    Offline-first PWA
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
                    Counting, library, Dua, Azkar, history, and prayer calculations work seamlessly
                    without an internet connection.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B] dark:text-[#D8B66A]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    Installable experience
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
                    Add to your mobile home screen for full-screen Focus Mode, haptic feedback, and
                    Screen Wake Lock.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B] dark:text-[#D8B66A]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    Verified sources
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
                    Every included Dhikr, Dua, and Azkar entry cites its established Quranic or
                    Hadith source.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
