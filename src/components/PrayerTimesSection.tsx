import React, {useEffect, useRef, useState} from 'react';
import {Clock, MapPin, Navigation} from 'lucide-react';
import {PrayerMethodKey, PrayerSettings} from '../types/tasbeeh';
import {
  CALCULATION_METHODS,
  calculatePrayerSchedule,
  formatPrayerTime,
  getHijriDateInfo,
  WORLD_CITIES,
} from '../utils/prayer';

interface PrayerTimesSectionProps {
  prayerSettings: PrayerSettings;
  onUpdatePrayerSettings: (patch: Partial<PrayerSettings>) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const PrayerTimesSection: React.FC<PrayerTimesSectionProps> = ({
  prayerSettings,
  onUpdatePrayerSettings,
  onNotify,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [locating, setLocating] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => {
      mountedRef.current = false;
      window.clearInterval(id);
    };
  }, []);

  const schedule = calculatePrayerSchedule(prayerSettings, now);
  const hijri = getHijriDateInfo(now);
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone';

  const rows = [
    {name: 'Fajr', time: schedule.fajr, note: 'Dawn prayer'},
    {name: 'Sunrise', time: schedule.sunrise, note: 'Shuruq (reference)'},
    {name: 'Dhuhr', time: schedule.dhuhr, note: 'Midday prayer'},
    {name: 'Asr', time: schedule.asr, note: prayerSettings.useHanafiAsr ? 'Hanafi method' : 'Shafi / standard'},
    {name: 'Maghrib', time: schedule.maghrib, note: 'Sunset prayer'},
    {name: 'Isha', time: schedule.isha, note: 'Night prayer'},
  ];

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      onNotify('Geolocation is not supported in this browser. Choose a city manually.', 'warning');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!mountedRef.current) return;
        setLocating(false);
        onUpdatePrayerSettings({
          cityName: `Current Location (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          lastUpdatedSource: 'geolocation',
        });
        onNotify('Location updated locally on this device.', 'success');
      },
      () => {
        if (!mountedRef.current) return;
        setLocating(false);
        onNotify('Location permission declined. Please select a city manually.', 'info');
      },
      {timeout: 10000}
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
          Salah Times
        </h1>
        <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
          {hijri.formatted} · {localTz} · Calculated offline on your device.
        </p>
      </div>

      {/* Next Prayer Hero Card */}
      <div className="glass-surface flex flex-col justify-between gap-4 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#7F6020] dark:text-[#D8B66A]">
            Next prayer · {prayerSettings.cityName}
          </p>
          <h2 className="mt-1 font-display text-4xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            {schedule.nextPrayerName}
          </h2>
          <p className="mt-1 text-sm tabular-nums text-[#3A5248] dark:text-[#C6D1CC]">
            {formatPrayerTime(schedule.nextPrayerTime, prayerSettings.use24Hour)} · in{' '}
            {schedule.countdownText}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseLocation}
          disabled={locating}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-[#A88B4A]/45 bg-[#D8B66A]/14 px-4 py-2 text-xs font-semibold text-[#7F6020] whitespace-nowrap sm:self-auto dark:text-[#D8B66A]"
        >
          <Navigation className="h-4 w-4" />
          <span>{locating ? 'Locating...' : 'Use my location'}</span>
        </button>
      </div>

      {/* Daily Schedule List */}
      <div className="glass-surface overflow-hidden rounded-[24px]">
        <ul className="divide-y divide-[#064E3B]/10 dark:divide-[#D8B66A]/12">
          {rows.map((row) => {
            const isNext = row.name === schedule.nextPrayerName;
            return (
              <li
                key={row.name}
                className={`flex items-center justify-between gap-4 px-5 py-4 sm:px-6 ${
                  isNext ? 'bg-[#D8B66A]/12' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Clock className={`h-4 w-4 ${isNext ? 'text-[#7F6020] dark:text-[#D8B66A]' : 'text-[#587066] dark:text-[#8FA39A]'}`} />
                  <div>
                    <p className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                      {row.name}
                      {isNext && (
                        <span className="ml-2 text-xs font-medium text-[#7F6020] dark:text-[#D8B66A]">
                          (Next)
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{row.note}</p>
                  </div>
                </div>
                <span className="text-lg font-semibold tabular-nums text-[#0D1F18] dark:text-[#F5F5F0]">
                  {formatPrayerTime(row.time, prayerSettings.use24Hour)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Location & Calculation Settings */}
      <div className="glass-surface rounded-[24px] p-6 space-y-5">
        <h2 className="flex items-center gap-2 text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          <MapPin className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" />
          <span>City &amp; Calculation Method</span>
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="city-select" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Manual city selection
            </label>
            <select
              id="city-select"
              value={WORLD_CITIES.find((c) => c.name === prayerSettings.cityName)?.name ?? ''}
              onChange={(e) => {
                const city = WORLD_CITIES.find((c) => c.name === e.target.value);
                if (city) {
                  onUpdatePrayerSettings({
                    cityName: city.name,
                    latitude: city.latitude,
                    longitude: city.longitude,
                    method: city.defaultMethod,
                    lastUpdatedSource: 'manual',
                  });
                }
              }}
              className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            >
              <option value="" disabled>
                {prayerSettings.cityName}
              </option>
              {WORLD_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="method-select" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Calculation method
            </label>
            <select
              id="method-select"
              value={prayerSettings.method}
              onChange={(e) => onUpdatePrayerSettings({method: e.target.value as PrayerMethodKey})}
              className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            >
              {CALCULATION_METHODS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onUpdatePrayerSettings({useHanafiAsr: !prayerSettings.useHanafiAsr})}
            aria-pressed={prayerSettings.useHanafiAsr}
            className={`min-h-[40px] rounded-xl border px-4 text-xs font-medium ${
              prayerSettings.useHanafiAsr
                ? 'border-[#A88B4A] bg-[#D8B66A]/18 text-[#6F5219] dark:text-[#D8B66A]'
                : 'border-[#064E3B]/15 text-[#3A5248] dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]'
            }`}
          >
            Asr: {prayerSettings.useHanafiAsr ? 'Hanafi' : 'Shafi / Standard'}
          </button>

          <button
            type="button"
            onClick={() => onUpdatePrayerSettings({use24Hour: !prayerSettings.use24Hour})}
            aria-pressed={prayerSettings.use24Hour}
            className={`min-h-[40px] rounded-xl border px-4 text-xs font-medium ${
              prayerSettings.use24Hour
                ? 'border-[#A88B4A] bg-[#D8B66A]/18 text-[#6F5219] dark:text-[#D8B66A]'
                : 'border-[#064E3B]/15 text-[#3A5248] dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]'
            }`}
          >
            Format: {prayerSettings.use24Hour ? '24-hour' : '12-hour'}
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
          Calculated locally using astronomical formulas (adhan). Exact prayer timings may differ
          slightly depending on the selected calculation method and local mosque timetable. Location
          coordinates are never sent to any external server.
        </p>
      </div>
    </div>
  );
};
