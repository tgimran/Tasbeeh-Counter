import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
} from 'adhan';
import {PrayerMethodKey, PrayerSettings} from '../types/tasbeeh';

export interface CityPreset {
  name: string;
  latitude: number;
  longitude: number;
  defaultMethod: PrayerMethodKey;
}

export const WORLD_CITIES: CityPreset[] = [
  {name: 'Makkah, Saudi Arabia', latitude: 21.4225, longitude: 39.8262, defaultMethod: 'UmmAlQura'},
  {name: 'Madinah, Saudi Arabia', latitude: 24.4672, longitude: 39.6112, defaultMethod: 'UmmAlQura'},
  {name: 'Delhi, India', latitude: 28.6139, longitude: 77.209, defaultMethod: 'Karachi'},
  {name: 'Mumbai, India', latitude: 19.076, longitude: 72.8777, defaultMethod: 'Karachi'},
  {name: 'Hyderabad, India', latitude: 17.385, longitude: 78.4867, defaultMethod: 'Karachi'},
  {name: 'Karachi, Pakistan', latitude: 24.8607, longitude: 67.0011, defaultMethod: 'Karachi'},
  {name: 'Lahore, Pakistan', latitude: 31.5497, longitude: 74.3436, defaultMethod: 'Karachi'},
  {name: 'Dhaka, Bangladesh', latitude: 23.8103, longitude: 90.4125, defaultMethod: 'Karachi'},
  {name: 'Dubai, UAE', latitude: 25.2048, longitude: 55.2708, defaultMethod: 'MuslimWorldLeague'},
  {name: 'Istanbul, Turkey', latitude: 41.0082, longitude: 28.9784, defaultMethod: 'Turkey'},
  {name: 'Cairo, Egypt', latitude: 30.0444, longitude: 31.2357, defaultMethod: 'Egyptian'},
  {name: 'Kuala Lumpur, Malaysia', latitude: 3.139, longitude: 101.6869, defaultMethod: 'Singapore'},
  {name: 'Jakarta, Indonesia', latitude: -6.2088, longitude: 106.8456, defaultMethod: 'Singapore'},
  {name: 'London, United Kingdom', latitude: 51.5074, longitude: -0.1278, defaultMethod: 'MuslimWorldLeague'},
  {name: 'Toronto, Canada', latitude: 43.6532, longitude: -79.3832, defaultMethod: 'NorthAmerica'},
  {name: 'New York, USA', latitude: 40.7128, longitude: -74.006, defaultMethod: 'NorthAmerica'},
  {name: 'Sydney, Australia', latitude: -33.8688, longitude: 151.2093, defaultMethod: 'MuslimWorldLeague'},
];

export const CALCULATION_METHODS: Array<{key: PrayerMethodKey; label: string}> = [
  {key: 'MuslimWorldLeague', label: 'Muslim World League (MWL)'},
  {key: 'UmmAlQura', label: 'Umm al-Qura (Makkah)'},
  {key: 'Karachi', label: 'University of Islamic Sciences, Karachi'},
  {key: 'NorthAmerica', label: 'ISNA (North America)'},
  {key: 'Egyptian', label: 'Egyptian General Authority'},
  {key: 'Singapore', label: 'MUIS (Singapore / SE Asia)'},
  {key: 'Turkey', label: 'Diyanet (Turkey)'},
  {key: 'Tehran', label: 'Institute of Geophysics, Tehran'},
];

function buildParams(key: PrayerMethodKey, useHanafiAsr: boolean) {
  let params;
  switch (key) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Tehran':
      params = CalculationMethod.Tehran();
      break;
    case 'MuslimWorldLeague':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }
  params.madhab = useHanafiAsr ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export interface ComputedPrayerSchedule {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  nextPrayerName: string;
  nextPrayerTime: Date;
  countdownText: string;
}

export function calculatePrayerSchedule(
  settings: PrayerSettings,
  referenceDate: Date = new Date()
): ComputedPrayerSchedule {
  const safeLat =
    Number.isFinite(settings.latitude) && settings.latitude >= -90 && settings.latitude <= 90
      ? settings.latitude
      : 21.4225;
  const safeLon =
    Number.isFinite(settings.longitude) && settings.longitude >= -180 && settings.longitude <= 180
      ? settings.longitude
      : 39.8262;
  const safeDate = Number.isNaN(referenceDate.getTime()) ? new Date() : referenceDate;

  const coords = new Coordinates(safeLat, safeLon);
  const params = buildParams(settings.method, settings.useHanafiAsr);
  const times = new PrayerTimes(coords, safeDate, params);

  const sequence: Array<{name: string; time: Date}> = [
    {name: 'Fajr', time: times.fajr},
    {name: 'Dhuhr', time: times.dhuhr},
    {name: 'Asr', time: times.asr},
    {name: 'Maghrib', time: times.maghrib},
    {name: 'Isha', time: times.isha},
  ].filter((p) => !Number.isNaN(p.time.getTime()));

  let next = sequence.find((p) => p.time.getTime() > safeDate.getTime());
  if (!next) {
    const tomorrow = new Date(safeDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tTimes = new PrayerTimes(coords, tomorrow, params);
    next = {name: 'Fajr', time: tTimes.fajr};
  }

  const diffMs = Number.isNaN(next.time.getTime())
    ? 0
    : Math.max(0, next.time.getTime() - safeDate.getTime());
  const totalMins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const countdownText = Number.isNaN(next.time.getTime())
    ? '--'
    : hrs > 0
      ? `${hrs}h ${mins}m`
      : `${mins}m`;

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    nextPrayerName: next.name,
    nextPrayerTime: next.time,
    countdownText,
  };
}

export function formatPrayerTime(date: Date, use24Hour: boolean, timeZone?: string): string {
  try {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '--:--';
    const opts: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: !use24Hour,
    };
    if (timeZone) opts.timeZone = timeZone;
    return date.toLocaleTimeString('en-US', opts);
  } catch {
    return '--:--';
  }
}

export function getHijriDateInfo(date: Date = new Date()): {
  formatted: string;
  monthNumber: number;
  dayNumber: number;
  isRamadan: boolean;
} {
  try {
    const formatted = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);

    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
    }).formatToParts(date);

    const monthNumber = Number(parts.find((p) => p.type === 'month')?.value ?? 0);
    const dayNumber = Number(parts.find((p) => p.type === 'day')?.value ?? 0);

    return {
      formatted,
      monthNumber,
      dayNumber,
      isRamadan: monthNumber === 9,
    };
  } catch {
    return {
      formatted: date.toDateString(),
      monthNumber: 0,
      dayNumber: 0,
      isRamadan: false,
    };
  }
}
