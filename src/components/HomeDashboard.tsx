import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Heart,
  MoonStar,
  Sunrise,
  Target,
} from 'lucide-react';
import {UILabels} from '../data/dhikr';
import {ComputedStats, CounterState, DhikrItem, PrayerSettings, SectionId} from '../types/tasbeeh';
import {calculatePrayerSchedule, formatPrayerTime} from '../utils/prayer';
import {BrandLogo} from './BrandLogo';

interface HomeDashboardProps {
  counter: CounterState;
  selectedDhikr: DhikrItem;
  stats: ComputedStats;
  dailyGoal: number;
  prayerSettings: PrayerSettings;
  azkarDoneToday: number;
  azkarTotalToday: number;
  favouritesCount: number;
  labels: UILabels['hero'];
  onNavigate: (section: SectionId) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  counter,
  selectedDhikr,
  stats,
  dailyGoal,
  prayerSettings,
  azkarDoneToday,
  azkarTotalToday,
  favouritesCount,
  labels,
  onNavigate,
}) => {
  const goalPct = dailyGoal > 0 ? Math.min(100, Math.round((stats.todayCount / dailyGoal) * 100)) : 0;
  const prayerSchedule = calculatePrayerSchedule(prayerSettings);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Main Hero Banner */}
      <div className="glass-surface relative overflow-hidden rounded-[30px] p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 left-1/3 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,78,59,0.2),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(6,78,59,0.48),transparent_68%)]" />
          <svg className="absolute inset-0 h-full w-full opacity-[0.045]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dash-lattice" width="84" height="84" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="#D8B66A" strokeWidth="0.9">
                  <rect x="21" y="21" width="42" height="42" />
                  <rect x="21" y="21" width="42" height="42" transform="rotate(45 42 42)" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dash-lattice)" />
          </svg>
        </div>

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#7F6020] dark:text-[#D8B66A]">
              Tasbeeh Counter · Your Daily Dhikr Companion
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#0D1F18] dark:text-[#F5F5F0]">
              {labels.heading}
            </h1>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#3A5248] sm:text-base dark:text-[#C6D1CC]">
              A peaceful, offline-first Islamic sanctuary to remember Allah, complete daily Morning
              and Evening Azkar, read authentic Duas, and track your remembrance with privacy.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('tasbeeh')}
                className="btn-gold-metallic inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
              >
                <span>{labels.startBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dhikr')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#064E3B]/18 bg-white/60 px-6 py-3 text-sm font-medium text-[#0D1F18] whitespace-nowrap transition-colors hover:border-[#A88B4A]/55 dark:border-[#D8B66A]/22 dark:bg-[#080D0B]/50 dark:text-[#F5F5F0]"
              >
                <BookOpen className="h-4 w-4 text-[#7F6020] dark:text-[#D8B66A]" />
                <span>{labels.exploreBtn}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center text-center lg:col-span-5">
            <div className="animate-float-gentle">
              <BrandLogo
                size="xl"
                priority
                className="shadow-[0_22px_54px_-16px_rgba(0,0,0,0.68)] ring-1 ring-[#D8B66A]/35"
              />
            </div>
            <p className="arabic-text mt-4 text-2xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
              {selectedDhikr.arabic}
            </p>
            <p className="mt-0.5 text-xs text-[#587066] dark:text-[#8FA39A]">
              Active: {selectedDhikr.name} · {counter.count.toLocaleString()}
              {counter.target > 0 ? ` / ${counter.target.toLocaleString()}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Live Overview Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('goals')}
          className="glass-surface rounded-[22px] p-5 text-left transition-colors hover:border-[#A88B4A]/45"
        >
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Today's Progress</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
            {stats.todayCount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
            {goalPct}% of {dailyGoal.toLocaleString()} daily goal
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('statistics')}
          className="glass-surface rounded-[22px] p-5 text-left transition-colors hover:border-[#A88B4A]/45"
        >
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">All-Time Count</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {stats.totalAllTime.toLocaleString()}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
            Streak: {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('prayer')}
          className="glass-surface rounded-[22px] p-5 text-left transition-colors hover:border-[#A88B4A]/45"
        >
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Next Prayer</p>
          <p className="mt-2 text-2xl font-bold text-[#0D1F18] dark:text-[#F5F5F0]">
            {prayerSchedule.nextPrayerName}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
            {formatPrayerTime(prayerSchedule.nextPrayerTime, prayerSettings.use24Hour)} · in{' '}
            {prayerSchedule.countdownText}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('azkar')}
          className="glass-surface rounded-[22px] p-5 text-left transition-colors hover:border-[#A88B4A]/45"
        >
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Daily Azkar</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {azkarDoneToday} / {azkarTotalToday}
          </p>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            Morning &amp; Evening completed
          </p>
        </button>
      </div>

      {/* Quick Destinations Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            id: 'azkar' as SectionId,
            title: 'Morning & Evening Azkar',
            desc: 'Guided checklists with individual counters and authentic references.',
            Icon: Sunrise,
          },
          {
            id: 'dua' as SectionId,
            title: 'Daily Dua Library',
            desc: '9 everyday categories with Arabic, transliteration, English & Hindi.',
            Icon: BookOpen,
          },
          {
            id: 'favourites' as SectionId,
            title: `Favourites & Collections (${favouritesCount})`,
            desc: 'Organize custom Dhikr sets, targets, and saved favourites.',
            Icon: Heart,
          },
          {
            id: 'history' as SectionId,
            title: 'History & Calendar',
            desc: 'Browse monthly activity days, search logs, and review sessions.',
            Icon: Calendar,
          },
          {
            id: 'prayer' as SectionId,
            title: 'Salah Times',
            desc: `${prayerSettings.cityName} · Offline astronomical calculation.`,
            Icon: Clock,
          },
          {
            id: 'ramadan' as SectionId,
            title: 'Ramadan Mode',
            desc: 'Suhoor & Iftar timings, Ramadan Dhikr, and personal goals.',
            Icon: MoonStar,
          },
        ].map(({id, title, desc, Icon}) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="glass-surface group flex items-start gap-4 rounded-[22px] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#A88B4A]/45"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#064E3B]/10 text-[#064E3B] dark:bg-[#D8B66A]/12 dark:text-[#D8B66A]">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">{desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Daily Goal Quick Bar */}
      <div className="glass-surface flex flex-col items-start justify-between gap-4 rounded-[22px] p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <Target className="h-5 w-5 shrink-0 text-[#064E3B] dark:text-[#D8B66A]" />
          <div>
            <p className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              Daily Goal: {stats.todayCount.toLocaleString()} / {dailyGoal.toLocaleString()}
            </p>
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">
              {stats.todayCount >= dailyGoal
                ? 'Daily goal fulfilled — MashaAllah.'
                : `${(dailyGoal - stats.todayCount).toLocaleString()} remaining today.`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('goals')}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#A88B4A]/45 px-4 py-2 text-xs font-semibold text-[#064E3B] whitespace-nowrap dark:text-[#D8B66A]"
        >
          <span>Manage goals</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
