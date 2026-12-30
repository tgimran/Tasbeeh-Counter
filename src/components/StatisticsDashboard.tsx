import React, {useState} from 'react';
import {Download, FileText} from 'lucide-react';
import {ComputedStats, SavedSession} from '../types/tasbeeh';
import {exportHistoryPdf, exportStatsCsv} from '../utils/export';
import {formatDateShort, formatDateTime} from '../utils/storage';

interface StatisticsDashboardProps {
  stats: ComputedStats;
  dailyGoal: number;
  history: SavedSession[];
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const HEATMAP_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#064E3B]/7 dark:bg-[#F5F5F0]/6',
  1: 'bg-[#064E3B]/25 dark:bg-[#0E4E3B]/70',
  2: 'bg-[#064E3B]/48 dark:bg-[#A88B4A]/45',
  3: 'bg-[#064E3B]/75 dark:bg-[#D8B66A]/65',
  4: 'bg-[#A88B4A] dark:bg-[#E2C57E]',
};

export const StatisticsDashboard: React.FC<StatisticsDashboardProps> = ({
  stats,
  dailyGoal,
  history,
  onNotify,
}) => {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const goalPct = dailyGoal > 0 ? Math.min(100, Math.round((stats.todayCount / dailyGoal) * 100)) : 0;
  const maxWeekly = Math.max(10, ...stats.weeklySeries.map((d) => d.count));
  const maxDhikr = Math.max(1, ...stats.dhikrBreakdown.map((d) => d.count));
  const activeHovered = stats.weeklySeries.find((d) => d.dateKey === hoveredDay) ?? stats.weeklySeries[6];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Analytics &amp; Statistics
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            Calculated exclusively from your saved local activity on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportStatsCsv(stats, history);
              onNotify('Downloaded statistics CSV.', 'success');
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#064E3B]/18 px-3.5 py-2 text-xs font-medium text-[#0D1F18] whitespace-nowrap dark:border-[#D8B66A]/22 dark:text-[#F5F5F0]"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportHistoryPdf(stats, history);
              onNotify('Downloaded PDF report.', 'success');
            }}
            className="btn-gold-metallic inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-surface rounded-[22px] p-5">
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Total Dhikr counted</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {stats.totalAllTime.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            {stats.activeDays} active {stats.activeDays === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="glass-surface rounded-[22px] p-5">
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Today / Weekly / Monthly</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
            {stats.todayCount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
            7d: {stats.weekTotal.toLocaleString()} · 30d: {stats.monthTotal.toLocaleString()}
          </p>
        </div>

        <div className="glass-surface rounded-[22px] p-5">
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Completed sessions</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {stats.totalCompletedSessions.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            Daily goal: {goalPct}%
          </p>
        </div>

        <div className="glass-surface rounded-[22px] p-5">
          <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Most recited Dhikr</p>
          <p className="mt-2 truncate text-xl font-bold text-[#0D1F18] dark:text-[#F5F5F0]">
            {stats.favouriteDhikr ? stats.favouriteDhikr.dhikr.name : '—'}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
            {stats.favouriteDhikr ? `${stats.favouriteDhikr.count.toLocaleString()} total` : 'No counts yet'}
          </p>
        </div>
      </div>

      {/* Weekly Chart + 30-Day Calendar Heatmap */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-surface flex flex-col justify-between rounded-[24px] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                Weekly Activity
              </h2>
              <p className="text-xs text-[#587066] dark:text-[#8FA39A]">Last 7 days</p>
            </div>
            {activeHovered && (
              <p className="text-sm font-medium tabular-nums text-[#064E3B] dark:text-[#D8B66A]">
                {activeHovered.dateLabel}: {activeHovered.count.toLocaleString()}
              </p>
            )}
          </div>

          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-2 sm:gap-3" role="group" aria-label="Weekly Dhikr activity chart">
            {stats.weeklySeries.map((day) => {
              const heightPct = day.count > 0 ? Math.max(8, Math.round((day.count / maxWeekly) * 100)) : 3;
              const isSelected = hoveredDay === day.dateKey || (!hoveredDay && day.isToday);
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => setHoveredDay(day.dateKey)}
                  onMouseEnter={() => setHoveredDay(day.dateKey)}
                  onFocus={() => setHoveredDay(day.dateKey)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex h-full flex-col items-center justify-end gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] rounded-lg"
                >
                  <span className="text-[11px] font-medium tabular-nums text-[#587066] dark:text-[#8FA39A]">
                    {day.count}
                  </span>
                  <div className="flex h-full w-full items-end overflow-hidden rounded-xl bg-[#064E3B]/6 dark:bg-[#F5F5F0]/6">
                    <div
                      className={`w-full rounded-xl transition-all duration-300 ${
                        day.count > 0
                          ? isSelected
                            ? 'bg-gradient-to-t from-[#064E3B] via-[#A88B4A] to-[#E2C57E]'
                            : 'bg-[#064E3B]/75 dark:bg-[#D8B66A]/65'
                          : 'bg-[#064E3B]/10 dark:bg-[#F5F5F0]/10'
                      }`}
                      style={{height: `${heightPct}%`}}
                    />
                  </div>
                  <span className={`text-xs font-medium ${day.isToday ? 'text-[#064E3B] dark:text-[#D8B66A]' : 'text-[#587066] dark:text-[#8FA39A]'}`}>
                    {day.dayLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 30-Day Activity Heatmap */}
        <div className="glass-surface flex flex-col justify-between rounded-[24px] p-6 lg:col-span-5">
          <div>
            <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              30-Day Calendar Heatmap
            </h2>
            <p className="text-xs text-[#587066] dark:text-[#8FA39A]">
              Intensity of daily remembrance over the past month
            </p>
          </div>

          <div className="mt-5 grid grid-cols-10 gap-1.5">
            {stats.monthlyHeatmap.map((cell) => (
              <div
                key={cell.dateKey}
                title={`${formatDateShort(cell.dateKey)}: ${cell.count.toLocaleString()} Dhikr`}
                className={`flex aspect-square items-center justify-center rounded-md text-[10px] tabular-nums transition-transform hover:scale-110 ${HEATMAP_STYLES[cell.level]} ${
                  cell.level === 3
                    ? 'text-[#F5F5F0] font-semibold dark:text-[#071610]'
                    : cell.level === 4
                      ? 'text-[#071610] font-semibold'
                      : 'text-[#587066] dark:text-[#C6D1CC]'
                }`}
              >
                {cell.dayNum}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-[#587066] dark:text-[#8FA39A]">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lv) => (
              <span key={lv} className={`h-3 w-3 rounded-sm ${HEATMAP_STYLES[lv as 0 | 1 | 2 | 3 | 4]}`} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Per-Dhikr Breakdown & Last Session */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-surface rounded-[24px] p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            Dhikr Breakdown
          </h2>
          {stats.totalAllTime === 0 ? (
            <p className="mt-4 text-sm text-[#587066] dark:text-[#8FA39A]">
              Begin counting in the Tasbeeh Counter to populate your real breakdown chart.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {stats.dhikrBreakdown
                .filter((b) => b.count > 0)
                .slice(0, 8)
                .map(({dhikr, count, share}) => (
                  <div key={dhikr.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-[#0D1F18] dark:text-[#F5F5F0]">
                        {dhikr.name}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
                        {count.toLocaleString()} · {share}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#064E3B]/8 dark:bg-[#F5F5F0]/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#064E3B] to-[#D8B66A] origin-left"
                        style={{transform: `scaleX(${Math.max(0.03, count / maxDhikr)})`}}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="glass-surface rounded-[24px] p-6 lg:col-span-5">
          <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            Previous Session
          </h2>
          {stats.lastSession ? (
            <div className="mt-4">
              <p className="arabic-text text-right text-2xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                {stats.lastSession.arabic}
              </p>
              <p className="mt-2 font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                {stats.lastSession.dhikrName}
              </p>
              <p className="mt-1 text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">
                {stats.lastSession.count.toLocaleString()} / {stats.lastSession.target > 0 ? stats.lastSession.target.toLocaleString() : 'Unlimited'} ·{' '}
                {stats.lastSession.completed ? 'Target completed' : 'Saved'}
              </p>
              <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
                {formatDateTime(stats.lastSession.timestamp)}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#587066] dark:text-[#8FA39A]">
              No saved sessions yet. Your latest completed or manually saved round appears here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
