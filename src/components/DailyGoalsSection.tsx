import React, {useEffect, useState} from 'react';
import {CheckCircle2, Play} from 'lucide-react';
import {DHIKR_COLLECTION} from '../data/dhikr';
import {ComputedStats, DhikrItem} from '../types/tasbeeh';
import {formatDateShort, isValidTarget} from '../utils/storage';

interface DailyGoalsSectionProps {
  stats: ComputedStats;
  dailyGoal: number;
  customGoals: Record<string, number>;
  customDhikr: DhikrItem[];
  onUpdateDailyGoal: (goal: number) => void;
  onUpdateCustomGoal: (dhikrId: string, goal: number) => void;
  onSelectDhikr: (dhikr: DhikrItem, targetOverride?: number) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const RING_SIZE = 180;
const STROKE = 11;
const RADIUS = (RING_SIZE - STROKE * 2) / 2;
const CIRC = 2 * Math.PI * RADIUS;

export const DailyGoalsSection: React.FC<DailyGoalsSectionProps> = ({
  stats,
  dailyGoal,
  customGoals,
  customDhikr,
  onUpdateDailyGoal,
  onUpdateCustomGoal,
  onSelectDhikr,
  onNotify,
}) => {
  const [goalInput, setGoalInput] = useState(String(dailyGoal));

  useEffect(() => {
    setGoalInput(String(dailyGoal));
  }, [dailyGoal]);

  const goalPct = dailyGoal > 0 ? Math.min(100, Math.round((stats.todayCount / dailyGoal) * 100)) : 0;
  const remaining = Math.max(0, dailyGoal - stats.todayCount);
  const goalMet = stats.todayCount >= dailyGoal && dailyGoal > 0;
  const offset = CIRC * (1 - Math.min(1, goalPct / 100));

  const allDhikr = [...DHIKR_COLLECTION.slice(0, 8), ...customDhikr];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(goalInput.trim());
    if (!Number.isFinite(num) || !isValidTarget(Math.floor(num))) {
      onNotify('Enter a whole number between 1 and 99,999.', 'warning');
      return;
    }
    onUpdateDailyGoal(Math.floor(num));
    onNotify(`Daily goal updated to ${Math.floor(num).toLocaleString()}.`, 'success');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
          Daily Dhikr Goals
        </h1>
        <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
          Set realistic daily remembrance goals and track real progress from your saved counts.
        </p>
      </div>

      {goalMet && (
        <div
          role="status"
          className="animate-fade-slide-up flex items-center gap-3 rounded-2xl border border-[#A88B4A]/50 bg-[#D8B66A]/15 px-5 py-4 text-sm font-medium text-[#6F5219] dark:text-[#F0D99C]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>
            Alhamdulillah — you reached today's goal of {dailyGoal.toLocaleString()} Dhikr.
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Progress Ring Card */}
        <div className="glass-surface flex flex-col items-center justify-center rounded-[28px] p-8 text-center lg:col-span-5">
          <div className="relative flex h-[180px] w-[180px] items-center justify-center">
            <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="goals-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F2DFAA" />
                  <stop offset="50%" stopColor="#D8B66A" />
                  <stop offset="100%" stopColor="#A88B4A" />
                </linearGradient>
              </defs>
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                className="stroke-[#064E3B]/12 dark:stroke-[#F5F5F0]/10"
                strokeWidth={STROKE}
              />
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="url(#goals-ring-grad)"
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                {goalPct}%
              </span>
              <span className="text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
                {stats.todayCount.toLocaleString()} / {dailyGoal.toLocaleString()}
              </span>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            {goalMet
              ? 'Goal fulfilled for today.'
              : `${remaining.toLocaleString()} Dhikr remaining today.`}
          </p>

          <form onSubmit={handleSave} className="mt-5 flex w-full max-w-xs items-center gap-2">
            <label htmlFor="goals-daily-input" className="sr-only">
              Daily Dhikr goal
            </label>
            <input
              id="goals-daily-input"
              type="number"
              min={1}
              max={99999}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="min-h-[44px] flex-1 rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            />
            <button type="submit" className="btn-gold-metallic min-h-[44px] rounded-xl px-4 text-sm font-semibold">
              Update
            </button>
          </form>
        </div>

        {/* Weekly / Monthly / Best Record Overview */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="glass-surface rounded-[22px] p-5">
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Weekly overview</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
              {stats.weekTotal.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">Last 7 days total</p>
          </div>
          <div className="glass-surface rounded-[22px] p-5">
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Monthly overview</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
              {stats.monthTotal.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">Last 30 days total</p>
          </div>
          <div className="glass-surface rounded-[22px] p-5">
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Best personal day</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
              {stats.bestDay ? stats.bestDay.count.toLocaleString() : '0'}
            </p>
            <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
              {stats.bestDay ? formatDateShort(stats.bestDay.dateKey) : 'No record yet'}
            </p>
          </div>
          <div className="glass-surface rounded-[22px] p-5">
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Current streak</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
              {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">Consecutive active days</p>
          </div>
        </div>
      </div>

      {/* Individual Dhikr Targets */}
      <div className="glass-surface rounded-[24px] p-6">
        <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Individual Dhikr Targets
        </h2>
        <div className="mt-4 divide-y divide-[#064E3B]/10 dark:divide-[#D8B66A]/12">
          {allDhikr.map((item) => {
            const target = customGoals[item.id] ?? item.defaultTarget;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0D1F18] dark:text-[#F5F5F0]">{item.name}</p>
                  <p className="arabic-text text-base text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                    {item.arabic}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <TargetNumberInput
                    value={target}
                    ariaLabel={`Target for ${item.name}`}
                    onCommit={(val) => onUpdateCustomGoal(item.id, val)}
                  />
                  <button
                    type="button"
                    onClick={() => onSelectDhikr(item, target)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#A88B4A]/45 px-3.5 text-xs font-semibold text-[#064E3B] dark:text-[#D8B66A]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Start</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface TargetNumberInputProps {
  value: number;
  ariaLabel: string;
  onCommit: (next: number) => void;
}

const TargetNumberInput: React.FC<TargetNumberInputProps> = ({value, ariaLabel, onCommit}) => {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  return (
    <input
      type="number"
      min={1}
      max={99999}
      value={draft}
      aria-label={ariaLabel}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (/^\d+$/.test(raw.trim())) {
          const val = Number(raw.trim());
          if (isValidTarget(val)) onCommit(val);
        }
      }}
      onBlur={() => {
        if (/^\d+$/.test(draft.trim())) {
          const val = Number(draft.trim());
          if (isValidTarget(val)) {
            onCommit(val);
            setDraft(String(val));
            return;
          }
        }
        setDraft(String(value));
      }}
      className="min-h-[40px] w-24 rounded-xl border border-[#064E3B]/18 bg-white px-3 text-right text-sm tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
    />
  );
};
