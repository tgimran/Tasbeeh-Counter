import {PrayerMethodKey, RamadanCountryCode} from '../types/tasbeeh';

export interface RamadanCity {
  name: string;
  latitude: number;
  longitude: number;
}

export interface RamadanCountryConfig {
  code: RamadanCountryCode;
  name: string;
  flag: string;
  timeZone: string;
  tzLabel: string;
  method: PrayerMethodKey;
  methodLabel: string;
  useHanafiAsr: boolean;
  utcOffsetHours: number;
  moonSightingAuthority: string;
  /** Offset in days relative to Saudi Arabia's Umm al-Qura start date for typical local sighting. */
  typicalOffsetFromSaudiDays: number;
  /** Expected 1 Ramadan 1448 AH (2027) start date (YYYY-MM-DD) based on official calendar / typical local sighting. */
  ramadan1448Start: string;
  /** Expected Eid al-Fitr (1 Shawwal 1448 AH) date (YYYY-MM-DD), subject to local moon sighting. */
  eid1448Expected: string;
  defaultCity: string;
  cities: RamadanCity[];
}

export const RAMADAN_COUNTRY_ORDER: RamadanCountryCode[] = ['IN', 'SA', 'PK'];

export const RAMADAN_COUNTRIES: Record<RamadanCountryCode, RamadanCountryConfig> = {
  IN: {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    timeZone: 'Asia/Kolkata',
    tzLabel: 'IST · UTC+5:30',
    method: 'Karachi',
    methodLabel: 'Karachi (South Asia standard)',
    useHanafiAsr: true,
    utcOffsetHours: 5.5,
    moonSightingAuthority: 'Regional crescent moon sighting (India)',
    typicalOffsetFromSaudiDays: 1,
    ramadan1448Start: '2027-02-09',
    eid1448Expected: '2027-03-10',
    defaultCity: 'Begusarai, Bihar',
    cities: [
      {name: 'Begusarai, Bihar', latitude: 25.4167, longitude: 86.1333},
    ],
  },
  SA: {
    code: 'SA',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    timeZone: 'Asia/Riyadh',
    tzLabel: 'AST · UTC+3:00',
    method: 'UmmAlQura',
    methodLabel: 'Umm al-Qura (Makkah)',
    useHanafiAsr: false,
    utcOffsetHours: 3,
    moonSightingAuthority: 'Supreme Court / Umm al-Qura Calendar',
    typicalOffsetFromSaudiDays: 0,
    ramadan1448Start: '2027-02-08',
    eid1448Expected: '2027-03-09',
    defaultCity: 'Makkah',
    cities: [
      {name: 'Makkah', latitude: 21.4225, longitude: 39.8262},
      {name: 'Madinah', latitude: 24.4672, longitude: 39.6112},
      {name: 'Riyadh', latitude: 24.7136, longitude: 46.6753},
      {name: 'Jeddah', latitude: 21.4858, longitude: 39.1925},
      {name: 'Dammam', latitude: 26.4207, longitude: 50.0888},
    ],
  },
  PK: {
    code: 'PK',
    name: 'Pakistan',
    flag: '🇵🇰',
    timeZone: 'Asia/Karachi',
    tzLabel: 'PKT · UTC+5:00',
    method: 'Karachi',
    methodLabel: 'Univ. of Islamic Sciences, Karachi',
    useHanafiAsr: true,
    utcOffsetHours: 5,
    moonSightingAuthority: 'Central Ruet-e-Hilal Committee',
    typicalOffsetFromSaudiDays: 1,
    ramadan1448Start: '2027-02-09',
    eid1448Expected: '2027-03-10',
    defaultCity: 'Karachi',
    cities: [
      {name: 'Karachi', latitude: 24.8607, longitude: 67.0011},
      {name: 'Lahore', latitude: 31.5497, longitude: 74.3436},
      {name: 'Islamabad', latitude: 33.6844, longitude: 73.0479},
      {name: 'Peshawar', latitude: 34.0151, longitude: 71.5249},
      {name: 'Quetta', latitude: 30.1798, longitude: 66.975},
      {name: 'Multan', latitude: 30.1575, longitude: 71.5249},
    ],
  },
};

export interface CalendarDateYMD {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export function parseYMD(ymd: string): CalendarDateYMD {
  const [y, m, d] = ymd.split('-').map(Number);
  return {year: y, month: m, day: d};
}

export function formatYMD(ymd: CalendarDateYMD): string {
  return `${ymd.year}-${String(ymd.month).padStart(2, '0')}-${String(ymd.day).padStart(2, '0')}`;
}

export function addDaysYMD(ymd: CalendarDateYMD, delta: number): CalendarDateYMD {
  const dt = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + delta));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function diffDaysYMD(from: CalendarDateYMD, to: CalendarDateYMD): number {
  const a = Date.UTC(from.year, from.month - 1, from.day);
  const b = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((b - a) / 86400000);
}

/**
 * Returns today's calendar date (Y/M/D) inside the given IANA timezone.
 */
export function getTodayInTimeZone(timeZone: string, now: Date = new Date()): CalendarDateYMD {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(now);
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (year && month && day) return {year, month, day};
  } catch {
    // Fallback below
  }
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

/**
 * Creates a UTC Date corresponding to local solar noon in the target country's timezone,
 * ensuring astronomical prayer calculations match the exact calendar date regardless of browser timezone.
 */
export function localNoonUtcDate(ymd: CalendarDateYMD, utcOffsetHours: number): Date {
  const utcMs = Date.UTC(ymd.year, ymd.month - 1, ymd.day, 12, 0, 0) - utcOffsetHours * 3600000;
  return new Date(utcMs);
}

export function formatCalendarDate(
  ymd: CalendarDateYMD,
  options: Intl.DateTimeFormatOptions = {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'}
): string {
  const dt = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day, 12, 0, 0));
  return dt.toLocaleDateString('en-US', {...options, timeZone: 'UTC'});
}

/**
 * Finds the start date of the relevant Ramadan for the selected country:
 * - Uses verified expected 1448 AH (2027) country start dates through the end of Ramadan 1448 AH.
 * - Thereafter dynamically estimates the next 1 Ramadan via Umm al-Qura plus the country's typical offset.
 */
export function getRamadanWindow(
  country: RamadanCountryConfig,
  todayInCountry: CalendarDateYMD
): {
  hijriYear: number;
  startDate: CalendarDateYMD;
  expectedEidDate: CalendarDateYMD;
  status: 'upcoming' | 'active' | 'ended';
  currentDayNumber: number; // 1-30 when active, 0 otherwise
  daysUntilStart: number; // >0 when upcoming
  daysRemainingInRamadan: number; // 0-29 when active
} {
  const baseStart = parseYMD(country.ramadan1448Start);
  const baseEid = parseYMD(country.eid1448Expected);
  const baseEnd = addDaysYMD(baseStart, 29);

  if (diffDaysYMD(todayInCountry, baseEnd) >= 0) {
    const daysSinceStart = diffDaysYMD(baseStart, todayInCountry);
    if (daysSinceStart < 0) {
      return {
        hijriYear: 1448,
        startDate: baseStart,
        expectedEidDate: baseEid,
        status: 'upcoming',
        currentDayNumber: 0,
        daysUntilStart: Math.abs(daysSinceStart),
        daysRemainingInRamadan: 30,
      };
    }
    const dayNum = daysSinceStart + 1;
    return {
      hijriYear: 1448,
      startDate: baseStart,
      expectedEidDate: baseEid,
      status: 'active',
      currentDayNumber: dayNum,
      daysUntilStart: 0,
      daysRemainingInRamadan: Math.max(0, 30 - dayNum),
    };
  }

  // Fallback for dates after Ramadan 1448 AH: find next 1 Ramadan using Umm al-Qura
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
    });
    for (let offset = 1; offset <= 390; offset += 1) {
      const candidate = addDaysYMD(todayInCountry, offset);
      const dt = new Date(Date.UTC(candidate.year, candidate.month - 1, candidate.day, 12, 0, 0));
      const parts = fmt.formatToParts(dt);
      const m = Number(parts.find((p) => p.type === 'month')?.value ?? 0);
      const d = Number(parts.find((p) => p.type === 'day')?.value ?? 0);
      const y = Number(parts.find((p) => p.type === 'year')?.value ?? 0);
      if (m === 9 && d === 1) {
        const adjusted = addDaysYMD(candidate, country.typicalOffsetFromSaudiDays);
        const daysUntil = diffDaysYMD(todayInCountry, adjusted);
        return {
          hijriYear: y || 1449,
          startDate: adjusted,
          expectedEidDate: addDaysYMD(adjusted, 29),
          status: daysUntil > 0 ? 'upcoming' : 'active',
          currentDayNumber: daysUntil > 0 ? 0 : Math.min(30, Math.abs(daysUntil) + 1),
          daysUntilStart: Math.max(0, daysUntil),
          daysRemainingInRamadan: daysUntil > 0 ? 30 : Math.max(0, 30 - (Math.abs(daysUntil) + 1)),
        };
      }
    }
  } catch {
    // Ignore Intl errors
  }

  return {
    hijriYear: 1448,
    startDate: baseStart,
    expectedEidDate: baseEid,
    status: 'ended',
    currentDayNumber: 0,
    daysUntilStart: 0,
    daysRemainingInRamadan: 0,
  };
}

export function getCityForCountry(country: RamadanCountryConfig, cityName: string): RamadanCity {
  return country.cities.find((c) => c.name === cityName) ?? country.cities[0];
}
