import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  Globe,
  MapPin,
  MoonStar,
  Play,
  Sparkles,
} from 'lucide-react';
import {getDhikrById, RAMADAN_DHIKR_IDS} from '../data/dhikr';
import {
  addDaysYMD,
  formatCalendarDate,
  formatYMD,
  getCityForCountry,
  getRamadanWindow,
  getTodayInTimeZone,
  localNoonUtcDate,
  RAMADAN_COUNTRIES,
  RAMADAN_COUNTRY_ORDER,
} from '../data/ramadan';
import {
  DhikrItem,
  PrayerSettings,
  RamadanCountryCode,
  RamadanPreferences,
} from '../types/tasbeeh';
import {calculatePrayerSchedule, formatPrayerTime} from '../utils/prayer';
import {isValidTarget} from '../utils/storage';

interface RamadanSectionProps {
  todayCount: number;
  ramadanGoal: number;
  prayerSettings: PrayerSettings;
  ramadanPreferences: RamadanPreferences;
  onUpdateRamadanGoal: (goal: number) => void;
  onUpdateRamadanPreferences: (next: RamadanPreferences) => void;
  onSelectDhikr: (dhikr: DhikrItem) => void;
  onAddReminder: (label: string, time: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

function formatTime24InZone(date: Date, timeZone: string): string {
  try {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '18:00';
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const h = parts.find((p) => p.type === 'hour')?.value ?? '18';
    const m = parts.find((p) => p.type === 'minute')?.value ?? '00';
    return `${h === '24' ? '00' : h}:${m}`;
  } catch {
    return '18:00';
  }
}

export const RamadanSection: React.FC<RamadanSectionProps> = ({
  todayCount,
  ramadanGoal,
  prayerSettings,
  ramadanPreferences,
  onUpdateRamadanGoal,
  onUpdateRamadanPreferences,
  onSelectDhikr,
  onAddReminder,
  onNotify,
}) => {
  const [goalDraft, setGoalDraft] = useState(String(ramadanGoal));
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [showAllDays, setShowAllDays] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setGoalDraft(String(ramadanGoal));
  }, [ramadanGoal]);

  // Close country dropdown on outside click or Escape key
  useEffect(() => {
    if (!countryMenuOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCountryMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCountryMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [countryMenuOpen]);

  const country = RAMADAN_COUNTRIES[ramadanPreferences.country] ?? RAMADAN_COUNTRIES.IN;
  const city = getCityForCountry(country, ramadanPreferences.cityName);

  const todayInCountry = getTodayInTimeZone(country.timeZone);
  const todayYMDKey = formatYMD(todayInCountry);
  const windowInfo = useMemo(
    () => getRamadanWindow(country, todayInCountry),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [country.code, todayYMDKey]
  );

  // Isolated local prayer configuration so switching Ramadan country/city never alters global prayerSettings
  const localPrayerCfg = useMemo<PrayerSettings>(
    () => ({
      cityName: `${city.name}, ${country.name}`,
      latitude: city.latitude,
      longitude: city.longitude,
      method: country.method,
      useHanafiAsr: country.useHanafiAsr,
      use24Hour: prayerSettings.use24Hour,
      lastUpdatedSource: 'manual',
    }),
    [city.latitude, city.longitude, city.name, country.method, country.name, country.useHanafiAsr, prayerSettings.use24Hour]
  );

  const todaySchedule = useMemo(() => {
    const noonUtc = localNoonUtcDate(todayInCountry, country.utcOffsetHours);
    return calculatePrayerSchedule(localPrayerCfg, noonUtc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localPrayerCfg, todayYMDKey, country.utcOffsetHours]);

  const calendarDays = useMemo(() => {
    return Array.from({length: 30}).map((_, idx) => {
      const ymd = addDaysYMD(windowInfo.startDate, idx);
      const ymdKey = formatYMD(ymd);
      const noonUtc = localNoonUtcDate(ymd, country.utcOffsetHours);
      const times = calculatePrayerSchedule(localPrayerCfg, noonUtc);
      return {
        dayNumber: idx + 1,
        key: `${country.code}-${city.name}-${ymdKey}`,
        ymdKey,
        isToday: ymdKey === todayYMDKey,
        gregorian: formatCalendarDate(ymd, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        sehriEnds: formatPrayerTime(times.fajr, prayerSettings.use24Hour, country.timeZone),
        iftar: formatPrayerTime(times.maghrib, prayerSettings.use24Hour, country.timeZone),
      };
    });
  }, [
    city.name,
    country.code,
    country.timeZone,
    country.utcOffsetHours,
    localPrayerCfg,
    prayerSettings.use24Hour,
    todayYMDKey,
    windowInfo.startDate,
  ]);

  const visibleDays = showAllDays ? calendarDays : calendarDays.slice(0, 10);
  const pct = ramadanGoal > 0 ? Math.min(100, Math.round((todayCount / ramadanGoal) * 100)) : 0;

  const startDateLabel = formatCalendarDate(windowInfo.startDate, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const eidDateLabel = formatCalendarDate(windowInfo.expectedEidDate, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const todayLocalLabel = formatCalendarDate(todayInCountry, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const handleSelectCountry = (code: RamadanCountryCode) => {
    const nextCfg = RAMADAN_COUNTRIES[code];
    setCountryMenuOpen(false);
    triggerRef.current?.focus();
    if (code === ramadanPreferences.country) return;
    onUpdateRamadanPreferences({
      country: code,
      cityName: nextCfg.defaultCity,
    });
    onNotify(`Switched Ramadan schedule to ${nextCfg.flag} ${nextCfg.name} (${nextCfg.defaultCity}).`, 'success');
  };

  const handleSelectCity = (cityName: string) => {
    if (cityName === city.name) return;
    onUpdateRamadanPreferences({
      country: country.code,
      cityName,
    });
    onNotify(`Updated timings for ${cityName}, ${country.name}.`, 'info');
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(goalDraft.trim());
    if (!Number.isFinite(num) || !isValidTarget(Math.floor(num))) {
      onNotify('Enter a whole number between 1 and 99,999.', 'warning');
      return;
    }
    onUpdateRamadanGoal(Math.floor(num));
    onNotify(`Ramadan daily target updated to ${Math.floor(num).toLocaleString()}.`, 'success');
  };

  const statusSubtitle =
    windowInfo.status === 'active'
      ? `Ramadan Mubarak · Day ${windowInfo.currentDayNumber} of 30 · ${country.flag} ${country.name}`
      : windowInfo.status === 'upcoming'
        ? `Ramadan ${windowInfo.hijriYear} AH begins in ${windowInfo.daysUntilStart} ${windowInfo.daysUntilStart === 1 ? 'day' : 'days'} · Expected ${startDateLabel}`
        : `Plan Sehri, Iftar, and daily Dhikr goals for ${country.flag} ${country.name}.`;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header + Country Selector beside Ramadan Mode */}
      <div className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Ramadan Mode
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            {statusSubtitle}
          </p>
        </div>

        {/* Apple-inspired Glassmorphic Country Selector Dropdown */}
        <div ref={dropdownRef} className="relative w-full sm:w-auto sm:min-w-[248px]">
          <span className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-medium tracking-wide text-[#7F6020] uppercase dark:text-[#D8B66A]">
            <Globe className="h-3.5 w-3.5" />
            <span>Select Country</span>
          </span>

          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={countryMenuOpen}
            aria-label={`Select Country. Currently selected ${country.name}`}
            onClick={() => setCountryMenuOpen((prev) => !prev)}
            className={`glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]/60 ${
              countryMenuOpen
                ? 'border-[#A88B4A]/65 shadow-[0_10px_30px_rgba(6,78,59,0.16)] dark:border-[#D8B66A]/55 dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]'
                : 'border-[#064E3B]/15 hover:border-[#A88B4A]/45 dark:border-[#D8B66A]/20 dark:hover:border-[#D8B66A]/45'
            }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#064E3B]/8 text-xl leading-none dark:bg-[#D8B66A]/12">
                {country.flag}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                  {country.name}
                </span>
                <span className="block truncate text-[11px] text-[#587066] dark:text-[#9FB0A8]">
                  {country.tzLabel}
                </span>
              </span>
            </span>

            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#064E3B]/6 text-[#064E3B] transition-colors group-hover:bg-[#064E3B]/12 dark:bg-[#D8B66A]/10 dark:text-[#D8B66A] dark:group-hover:bg-[#D8B66A]/18">
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ease-out ${
                  countryMenuOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </span>
          </button>

          {/* Animated Dropdown Panel */}
          <div
            role="listbox"
            aria-label="Ramadan schedule country"
            aria-hidden={!countryMenuOpen}
            className={`absolute right-0 mt-2 w-full min-w-[272px] origin-top-right overflow-hidden rounded-2xl border border-[#A88B4A]/35 bg-[#FBFBF7]/92 p-1.5 shadow-[0_20px_50px_rgba(6,78,59,0.2)] backdrop-blur-2xl transition-all duration-200 ease-out dark:border-[#D8B66A]/30 dark:bg-[#0B1713]/92 dark:shadow-[0_22px_54px_rgba(0,0,0,0.62)] ${
              countryMenuOpen
                ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
            }`}
          >
            {RAMADAN_COUNTRY_ORDER.map((code) => {
              const opt = RAMADAN_COUNTRIES[code];
              const isSelected = opt.code === country.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={countryMenuOpen ? 0 : -1}
                  onClick={() => handleSelectCountry(opt.code)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]/60 ${
                    isSelected
                      ? 'bg-[#064E3B]/10 dark:bg-[#D8B66A]/15'
                      : 'hover:bg-[#064E3B]/6 dark:hover:bg-white/6'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/75 text-xl leading-none shadow-sm ring-1 ring-[#064E3B]/8 dark:bg-[#080D0B]/70 dark:ring-[#D8B66A]/15">
                      {opt.flag}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 truncate text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                        <span>{opt.name}</span>
                      </span>
                      <span className="block truncate text-[11px] text-[#587066] dark:text-[#9FB0A8]">
                        {opt.tzLabel}
                      </span>
                      <span className="block truncate text-[10px] text-[#7F6020]/90 dark:text-[#D8B66A]/80">
                        {opt.moonSightingAuthority}
                      </span>
                    </span>
                  </span>

                  {isSelected && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#080D0B]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Country-Specific Ramadan Status Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="glass-surface rounded-[20px] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7F6020] dark:text-[#D8B66A]">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            <span>1 Ramadan {windowInfo.hijriYear}</span>
          </div>
          <p className="mt-1.5 text-sm font-semibold tabular-nums text-[#0D1F18] sm:text-base dark:text-[#F5F5F0]">
            {startDateLabel}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#587066] dark:text-[#8FA39A]">
            {country.flag} {city.name}, {country.name}
          </p>
        </div>

        <div className="glass-surface rounded-[20px] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7F6020] dark:text-[#D8B66A]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Expected Eid al-Fitr</span>
          </div>
          <p className="mt-1.5 text-sm font-semibold tabular-nums text-[#0D1F18] sm:text-base dark:text-[#F5F5F0]">
            {eidDateLabel}
          </p>
          <p className="mt-0.5 text-[11px] text-[#587066] dark:text-[#8FA39A]">
            Subject to moon sighting
          </p>
        </div>

        <div className="glass-surface rounded-[20px] p-4 sm:p-5">
          <p className="text-[11px] font-medium text-[#7F6020] dark:text-[#D8B66A]">
            {windowInfo.status === 'active'
              ? 'Ramadan Progress'
              : windowInfo.status === 'upcoming'
                ? 'Days Remaining'
                : 'Ramadan Status'}
          </p>
          <p className="mt-1.5 text-sm font-semibold tabular-nums text-[#064E3B] sm:text-base dark:text-[#D8B66A]">
            {windowInfo.status === 'active'
              ? `Day ${windowInfo.currentDayNumber} / 30`
              : windowInfo.status === 'upcoming'
                ? `${windowInfo.daysUntilStart} ${windowInfo.daysUntilStart === 1 ? 'day' : 'days'}`
                : '30 Days'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#587066] dark:text-[#8FA39A]">
            {windowInfo.status === 'active'
              ? `${windowInfo.daysRemainingInRamadan} ${windowInfo.daysRemainingInRamadan === 1 ? 'day' : 'days'} left in Ramadan`
              : windowInfo.status === 'upcoming'
                ? `Until 1 Ramadan (${country.name})`
                : 'Cycle completed'}
          </p>
        </div>

        <div className="glass-surface rounded-[20px] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7F6020] dark:text-[#D8B66A]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>Calendar Basis</span>
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-[#0D1F18] sm:text-base dark:text-[#F5F5F0]" title={`${city.name}, ${country.name}`}>
            {city.name}, {country.name}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#587066] dark:text-[#8FA39A]" title={country.moonSightingAuthority}>
            {country.moonSightingAuthority}
          </p>
        </div>
      </div>

      {/* Sehri & Iftar Highlight Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass-surface rounded-[24px] p-6">
          <p className="text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">
            Sehri ends (Fajr)
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {formatPrayerTime(todaySchedule.fajr, prayerSettings.use24Hour, country.timeZone)}
          </p>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            {city.name}, {country.name} · {todayLocalLabel} ({country.tzLabel})
          </p>
        </div>

        <div className="glass-surface rounded-[24px] p-6">
          <p className="text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">
            Iftar (Maghrib)
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {formatPrayerTime(todaySchedule.maghrib, prayerSettings.use24Hour, country.timeZone)}
          </p>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            {city.name}, {country.name} · {country.methodLabel}
          </p>
        </div>

        <div className="glass-surface rounded-[24px] p-6 sm:col-span-2 lg:col-span-1">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-medium text-[#587066] dark:text-[#8FA39A]">Ramadan daily goal</p>
            <span className="text-xs font-semibold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">{pct}%</span>
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
            {todayCount.toLocaleString()} / {ramadanGoal.toLocaleString()}
          </p>
          <form onSubmit={handleSaveGoal} className="mt-3 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={99999}
              value={goalDraft}
              onChange={(e) => setGoalDraft(e.target.value)}
              aria-label="Ramadan daily Dhikr goal"
              className="min-h-[38px] w-28 rounded-lg border border-[#064E3B]/18 bg-white px-2.5 text-xs tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            />
            <button type="submit" className="btn-gold-metallic min-h-[38px] rounded-lg px-3 text-xs font-semibold">
              Set
            </button>
          </form>
        </div>
      </div>

      {/* Authentic Iftar & Laylatul Qadr Duas */}
      <div className="grid gap-5 md:grid-cols-2">
        <article className="glass-surface rounded-[24px] p-6">
          <p className="text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">Breaking the fast (Iftar)</p>
          <p className="arabic-text mt-3 text-right text-2xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
            ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ
          </p>
          <p className="mt-2 text-xs italic text-[#587066] dark:text-[#9FB0A8]">
            Dhahaba adh-dhama’u wabtallatil-uruqu, wa thabatal-ajru in sha’ Allah.
          </p>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            The thirst has gone, the veins are moistened, and the reward is assured, if Allah wills.
          </p>
          <p className="mt-3 text-xs text-[#587066] dark:text-[#8FA39A]">Source: Sunan Abi Dawud 2357</p>
        </article>

        <article className="glass-surface rounded-[24px] p-6">
          <p className="text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">Laylatul Qadr Supplication</p>
          <p className="arabic-text mt-3 text-right text-2xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
            اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
          </p>
          <p className="mt-2 text-xs italic text-[#587066] dark:text-[#9FB0A8]">
            Allahumma innaka Afuwwun tuhibbul-afwa fa’fu anni.
          </p>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            O Allah, indeed You are Pardoning and love pardon, so pardon me.
          </p>
          <p className="mt-3 text-xs text-[#587066] dark:text-[#8FA39A]">Source: Jami at-Tirmidhi 3513</p>
        </article>
      </div>

      {/* Ramadan Dhikr Collection */}
      <div className="glass-surface rounded-[24px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            <MoonStar className="h-5 w-5 text-[#064E3B] dark:text-[#D8B66A]" />
            <span>Recommended Ramadan Dhikr</span>
          </h2>
          <button
            type="button"
            onClick={() => {
              const iftarTime = formatTime24InZone(todaySchedule.maghrib, country.timeZone);
              onAddReminder(`Iftar (${city.name})`, iftarTime);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#A88B4A]/40 px-3.5 text-xs font-medium text-[#7F6020] transition-colors hover:bg-[#A88B4A]/10 dark:text-[#D8B66A] dark:hover:bg-[#D8B66A]/10"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Add Iftar reminder</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RAMADAN_DHIKR_IDS.map((id) => {
            const d = getDhikrById(id);
            return (
              <div
                key={id}
                className="flex flex-col justify-between rounded-2xl border border-[#064E3B]/12 bg-white/45 p-4 dark:border-[#D8B66A]/15 dark:bg-[#080D0B]/40"
              >
                <div>
                  <p className="arabic-text text-right text-xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                    {d.arabic}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">{d.name}</p>
                  <p className="mt-0.5 text-xs text-[#587066] dark:text-[#8FA39A]">{d.reference}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDhikr(d)}
                  className="btn-gold-metallic mt-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Start Counting</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Country-Specific 30-Day Ramadan Calendar */}
      <div className="glass-surface rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0D1F18] sm:text-lg dark:text-[#F5F5F0]">
              {country.flag} Ramadan {windowInfo.hijriYear} AH — {city.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#587066] dark:text-[#8FA39A]">
              {city.name}, {country.name} · {country.tzLabel} ({country.timeZone})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* City Badge (single fixed city) or City Selector (multiple cities) */}
            {country.cities.length > 1 ? (
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7F6020] dark:text-[#D8B66A]" />
                <select
                  value={city.name}
                  onChange={(e) => handleSelectCity(e.target.value)}
                  aria-label={`Select city in ${country.name}`}
                  className="min-h-[38px] appearance-none rounded-xl border border-[#064E3B]/18 bg-white/80 py-1.5 pr-8 pl-8 text-xs font-medium text-[#0D1F18] transition-colors hover:border-[#A88B4A]/50 focus:border-[#A88B4A] focus:outline-none dark:border-[#D8B66A]/22 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]"
                >
                  {country.cities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#587066] dark:text-[#9FB0A8]" />
              </div>
            ) : (
              <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#064E3B]/18 bg-white/80 px-3 py-1.5 text-xs font-medium text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7F6020] dark:text-[#D8B66A]" />
                <span>{city.name}, {country.name}</span>
              </div>
            )}

            {/* 10 / 30 Days Toggle */}
            <div
              role="group"
              aria-label="Calendar range"
              className="inline-flex rounded-xl border border-[#064E3B]/14 bg-white/60 p-0.5 dark:border-[#D8B66A]/18 dark:bg-[#080D0B]/60"
            >
              <button
                type="button"
                onClick={() => setShowAllDays(false)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  !showAllDays
                    ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#080D0B]'
                    : 'text-[#3A5248] hover:text-[#0D1F18] dark:text-[#C6D1CC] dark:hover:text-[#F5F5F0]'
                }`}
              >
                First 10
              </button>
              <button
                type="button"
                onClick={() => setShowAllDays(true)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  showAllDays
                    ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A] dark:text-[#080D0B]'
                    : 'text-[#3A5248] hover:text-[#0D1F18] dark:text-[#C6D1CC] dark:hover:text-[#F5F5F0]'
                }`}
              >
                All 30
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="border-b border-[#064E3B]/12 text-xs text-[#587066] dark:border-[#D8B66A]/14 dark:text-[#8FA39A]">
              <tr>
                <th className="py-2.5 pr-4 font-medium">Ramadan Day</th>
                <th className="py-2.5 pr-4 font-medium">Date</th>
                <th className="py-2.5 pr-4 font-medium">Sehri ends (Fajr)</th>
                <th className="py-2.5 font-medium">Iftar (Maghrib)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#064E3B]/8 dark:divide-[#D8B66A]/10">
              {visibleDays.map((row) => (
                <tr
                  key={row.key}
                  className={
                    row.isToday
                      ? 'bg-[#064E3B]/8 transition-colors dark:bg-[#D8B66A]/12'
                      : 'transition-colors hover:bg-[#064E3B]/4 dark:hover:bg-white/4'
                  }
                >
                  <td className="py-2.5 pr-4 font-medium text-[#0D1F18] dark:text-[#F5F5F0]">
                    <span className="inline-flex items-center gap-2">
                      <span className="tabular-nums">
                        {row.dayNumber} Ramadan{row.dayNumber === 30 ? '*' : ''}
                      </span>
                      {row.isToday && (
                        <span className="rounded-full bg-[#064E3B] px-2 py-0.5 text-[10px] font-semibold text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#080D0B]">
                          Today
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-[#3A5248] dark:text-[#C6D1CC]">{row.gregorian}</td>
                  <td className="py-2.5 pr-4 tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">{row.sehriEnds}</td>
                  <td className="py-2.5 font-semibold tabular-nums text-[#064E3B] dark:text-[#D8B66A]">{row.iftar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 border-t border-[#064E3B]/10 pt-3 text-xs text-[#587066] dark:border-[#D8B66A]/12 dark:text-[#8FA39A]">
          *If Ramadan is 29 days, Eid al-Fitr (1 Shawwal {windowInfo.hijriYear} AH) is expected on{' '}
          <span className="font-medium text-[#0D1F18] dark:text-[#F5F5F0]">{eidDateLabel}</span>; if 30 days, the following day.
          Based on {country.moonSightingAuthority}; final start and Eid dates are subject to official moon sighting.
        </p>
      </div>
    </div>
  );
};
