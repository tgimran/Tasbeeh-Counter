import React, {useMemo, useState} from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Trash2,
} from 'lucide-react';
import {DHIKR_COLLECTION} from '../data/dhikr';
import {DailyActivityMap, SavedSession} from '../types/tasbeeh';
import {formatDateTime, getLocalDateKey} from '../utils/storage';

interface HistorySectionProps {
  history: SavedSession[];
  dailyActivity: DailyActivityMap;
  currentCount: number;
  onSaveCurrent: () => void;
  onDeleteSession: (id: string) => void;
  onRequestClearAll: () => void;
  onGoToCounter: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HistorySection: React.FC<HistorySectionProps> = ({
  history,
  dailyActivity,
  currentCount,
  onSaveCurrent,
  onDeleteSession,
  onRequestClearAll,
  onGoToCounter,
}) => {
  const [filterId, setFilterId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayKey = getLocalDateKey();

  const calendarCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{dateKey: string; day: number; count: number} | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({dateKey, day, count: dailyActivity[dateKey] ?? 0});
    }
    return cells;
  }, [monthCursor, dailyActivity]);

  const monthLabel = monthCursor.toLocaleDateString(undefined, {month: 'long', year: 'numeric'});

  const filterOptions = useMemo(() => {
    const map = new Map<string, string>();
    DHIKR_COLLECTION.slice(0, 8).forEach((d) => map.set(d.id, d.name));
    history.forEach((h) => {
      if (!map.has(h.dhikrId)) map.set(h.dhikrId, h.dhikrName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({id, name}));
  }, [history]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (filterId !== 'all' && item.dhikrId !== filterId) return false;
      if (selectedDateKey) {
        const parsed = new Date(item.timestamp);
        if (Number.isNaN(parsed.getTime())) return false;
        const itemDate = getLocalDateKey(parsed);
        if (itemDate !== selectedDateKey) return false;
      }
      if (q && !item.dhikrName.toLowerCase().includes(q) && !item.arabic.includes(q)) return false;
      return true;
    });
  }, [history, filterId, selectedDateKey, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            History &amp; Calendar
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            Select any highlighted day on the calendar to inspect your remembrance activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveCurrent}
            disabled={currentCount === 0}
            className="btn-gold-metallic inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-45"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>Save current ({currentCount})</span>
          </button>
          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={history.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064E3B]/18 px-4 py-2 text-xs font-medium text-[#0D1F18] whitespace-nowrap hover:border-red-500/45 hover:text-red-700 disabled:opacity-40 dark:border-[#D8B66A]/20 dark:text-[#F5F5F0] dark:hover:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear history</span>
          </button>
        </div>
      </div>

      {/* Interactive Monthly Calendar */}
      <div className="glass-surface rounded-[24px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">{monthLabel}</h2>
          <div className="flex items-center gap-1.5">
            {selectedDateKey && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(null)}
                className="mr-2 text-xs font-medium text-[#064E3B] underline underline-offset-2 dark:text-[#D8B66A]"
              >
                Clear day filter
              </button>
            )}
            <button
              type="button"
              onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#064E3B]/15 dark:border-[#D8B66A]/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#064E3B]/15 dark:border-[#D8B66A]/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#587066] dark:text-[#8FA39A]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">{w}</div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, i) => {
            if (!cell) return <div key={`blank-${i}`} />;
            const isToday = cell.dateKey === todayKey;
            const isSelected = cell.dateKey === selectedDateKey;
            const hasActivity = cell.count > 0;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(isSelected ? null : cell.dateKey)}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border p-1 transition-colors ${
                  isSelected
                    ? 'border-[#A88B4A] bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                    : hasActivity
                      ? 'border-[#A88B4A]/35 bg-[#D8B66A]/14 text-[#0D1F18] dark:text-[#F5F5F0]'
                      : isToday
                        ? 'border-[#064E3B]/35 bg-transparent text-[#0D1F18] dark:border-[#D8B66A]/35 dark:text-[#F5F5F0]'
                        : 'border-transparent bg-[#064E3B]/4 text-[#587066] dark:bg-[#F5F5F0]/4 dark:text-[#8FA39A]'
                }`}
              >
                <span className="text-xs font-semibold tabular-nums">{cell.day}</span>
                {hasActivity && (
                  <span className="text-[10px] tabular-nums opacity-85">{cell.count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#587066] dark:text-[#8FA39A]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved sessions..."
            className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/18 bg-white/80 pl-10 pr-4 text-sm text-[#0D1F18] focus:border-[#A88B4A] focus:outline-none dark:border-[#D8B66A]/20 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterId('all')}
            className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              filterId === 'all'
                ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                : 'bg-[#064E3B]/6 text-[#3A5248] dark:bg-[#123A2D]/40 dark:text-[#C6D1CC]'
            }`}
          >
            All ({history.length})
          </button>
          {filterOptions.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setFilterId(d.id)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                filterId === d.id
                  ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                  : 'bg-[#064E3B]/6 text-[#3A5248] dark:bg-[#123A2D]/40 dark:text-[#C6D1CC]'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="glass-surface overflow-hidden rounded-[24px]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              {history.length === 0 ? 'No saved sessions yet' : 'No matching sessions'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#587066] dark:text-[#8FA39A]">
              {history.length === 0
                ? 'Complete a round or tap Save in the Tasbeeh Counter to record your remembrance.'
                : 'Try clearing the day filter or search query above.'}
            </p>
            <button
              type="button"
              onClick={
                history.length === 0
                  ? onGoToCounter
                  : () => {
                      setFilterId('all');
                      setQuery('');
                      setSelectedDateKey(null);
                    }
              }
              className="mt-5 min-h-[42px] rounded-xl border border-[#A88B4A]/45 px-5 text-sm font-medium text-[#064E3B] dark:text-[#D8B66A]"
            >
              {history.length === 0 ? 'Open Tasbeeh Counter' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#064E3B]/10 dark:divide-[#D8B66A]/12">
            {filtered.map((session) => (
              <li
                key={session.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                      {session.dhikrName}
                    </h3>
                    <span className="arabic-text text-lg text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                      {session.arabic}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#587066] dark:text-[#8FA39A]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#0D1F18] dark:text-[#D8B66A]">
                      {session.completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                      {session.completed ? 'Completed' : 'Saved'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {session.count.toLocaleString()} / {session.target > 0 ? session.target.toLocaleString() : 'Unlimited'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateTime(session.timestamp)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSession(session.id)}
                  aria-label={`Delete ${session.dhikrName} session`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl text-[#587066] hover:bg-red-500/10 hover:text-red-700 sm:self-center dark:text-[#8FA39A] dark:hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
