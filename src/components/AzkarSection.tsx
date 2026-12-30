import React, {useState} from 'react';
import {CheckCircle2, Moon, RotateCcw, Sunrise} from 'lucide-react';
import {AZKAR_ITEMS} from '../data/azkar';
import {AzkarProgressMap} from '../types/tasbeeh';
import {formatDateShort, getLocalDateKey} from '../utils/storage';

interface AzkarSectionProps {
  azkarProgress: AzkarProgressMap;
  onIncrementItem: (itemId: string, target: number) => void;
  onResetItem: (itemId: string) => void;
  onResetPeriod: (period: 'morning' | 'evening') => void;
}

export const AzkarSection: React.FC<AzkarSectionProps> = ({
  azkarProgress,
  onIncrementItem,
  onResetItem,
  onResetPeriod,
}) => {
  const [period, setPeriod] = useState<'morning' | 'evening'>(() =>
    new Date().getHours() < 15 ? 'morning' : 'evening'
  );

  const todayKey = getLocalDateKey();
  const todayMap = azkarProgress[todayKey] ?? {};

  const morningTotal = AZKAR_ITEMS.filter((i) => i.period === 'morning').length;
  const eveningTotal = AZKAR_ITEMS.filter((i) => i.period === 'evening').length;
  const items = AZKAR_ITEMS.filter((i) => i.period === period);
  const completedCount = items.filter((i) => (todayMap[i.id] ?? 0) >= i.target).length;
  const remainingCount = items.length - completedCount;
  const pct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  // Daily completion history (last 7 recorded dates)
  const historyDates = Object.keys(azkarProgress)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 7)
    .map((dateKey) => {
      const m = azkarProgress[dateKey] ?? {};
      const morningDone = AZKAR_ITEMS.filter((i) => i.period === 'morning' && (m[i.id] ?? 0) >= i.target).length;
      const eveningDone = AZKAR_ITEMS.filter((i) => i.period === 'evening' && (m[i.id] ?? 0) >= i.target).length;
      return {
        dateKey,
        label: dateKey === todayKey ? 'Today' : formatDateShort(dateKey),
        morningDone,
        eveningDone,
      };
    })
    .filter((d) => d.morningDone > 0 || d.eveningDone > 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Morning &amp; Evening Azkar
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            Structured authentic remembrance checklists with individual counters and automatic daily
            resume.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl bg-[#064E3B]/7 p-1.5 dark:bg-[#080D0B]/70">
          <button
            type="button"
            onClick={() => setPeriod('morning')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap ${
              period === 'morning'
                ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                : 'text-[#3A5248] dark:text-[#C6D1CC]'
            }`}
          >
            <Sunrise className="h-4 w-4" />
            <span>Morning</span>
          </button>
          <button
            type="button"
            onClick={() => setPeriod('evening')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap ${
              period === 'evening'
                ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                : 'text-[#3A5248] dark:text-[#C6D1CC]'
            }`}
          >
            <Moon className="h-4 w-4" />
            <span>Evening</span>
          </button>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="glass-surface flex flex-col justify-between gap-4 rounded-[24px] p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              {period === 'morning' ? 'Morning Azkar Progress' : 'Evening Azkar Progress'}
            </span>
            <span className="text-xs font-medium tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
              {completedCount} completed · {remainingCount} remaining ({pct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#064E3B]/10 dark:bg-[#F5F5F0]/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#064E3B] to-[#D8B66A] transition-transform duration-300 origin-left"
              style={{transform: `scaleX(${pct / 100})`}}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => onResetPeriod(period)}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-xl border border-[#064E3B]/15 px-3.5 py-2 text-xs font-medium text-[#3A5248] whitespace-nowrap sm:self-auto dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset checklist</span>
        </button>
      </div>

      {/* Checklist Cards */}
      <div className="space-y-4">
        {items.map((item) => {
          const current = todayMap[item.id] ?? 0;
          const done = current >= item.target;

          return (
            <article
              key={item.id}
              className={`glass-surface rounded-[24px] p-5 sm:p-6 transition-colors ${
                done ? 'border-[#A88B4A]/55' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {done && <CheckCircle2 className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" />}
                  <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    {item.title}
                  </h2>
                </div>
                <p className="text-xs text-[#587066] dark:text-[#8FA39A]">
                  {item.reference} · Target {item.target}
                </p>
              </div>

              <p className="arabic-text mt-4 text-right text-2xl leading-[2] text-[#064E3B] sm:text-[26px] dark:text-[#D8B66A]" lang="ar">
                {item.arabic}
              </p>
              <p className="mt-3 text-xs italic text-[#587066] dark:text-[#9FB0A8]">
                {item.transliteration}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
                {item.meaning}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#064E3B]/10 pt-4 dark:border-[#D8B66A]/12">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onResetItem(item.id)}
                    disabled={current === 0}
                    aria-label={`Reset ${item.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#064E3B]/15 text-[#587066] disabled:opacity-35 dark:border-[#D8B66A]/18 dark:text-[#8FA39A]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                    {current} / {item.target}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onIncrementItem(item.id, item.target)}
                  disabled={done}
                  className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold whitespace-nowrap transition-transform active:scale-95 ${
                    done
                      ? 'bg-[#064E3B]/12 text-[#064E3B] dark:bg-[#D8B66A]/16 dark:text-[#D8B66A]'
                      : 'btn-gold-metallic'
                  }`}
                >
                  {done ? 'Completed' : `Tap (${item.target - current} left)`}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Daily Azkar Completion History */}
      <div className="glass-surface rounded-[24px] p-6">
        <h3 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Recent Completion History
        </h3>
        {historyDates.length === 0 ? (
          <p className="mt-2 text-sm text-[#587066] dark:text-[#8FA39A]">
            Completed Morning and Evening Azkar sessions will be recorded here automatically.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#064E3B]/10 dark:divide-[#D8B66A]/12">
            {historyDates.map((d) => (
              <li key={d.dateKey} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="text-[#0D1F18] dark:text-[#F5F5F0]">{d.label}</span>
                <span className="text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
                  Morning: {d.morningDone}/{morningTotal} · Evening: {d.eveningDone}/{eveningTotal}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
