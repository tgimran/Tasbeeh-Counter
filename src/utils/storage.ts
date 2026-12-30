import {DHIKR_COLLECTION, DEFAULT_DHIKR, getDhikrById} from '../data/dhikr';
import {RAMADAN_COUNTRIES} from '../data/ramadan';
import {
  AnimationIntensity,
  AppSettings,
  ArabicFontChoice,
  ArabicStudioVoiceId,
  AudioReciterMode,
  AzkarProgressMap,
  ComputedStats,
  CounterState,
  CustomCollection,
  DailyActivityMap,
  DhikrItem,
  LanguageMode,
  LayoutDensity,
  PrayerMethodKey,
  PrayerSettings,
  RamadanCountryCode,
  RamadanPreferences,
  ReminderItem,
  SavedSession,
  ThemeMode,
  ThemePreset,
} from '../types/tasbeeh';

export const STORAGE_KEYS = {
  counter: 'tasbeeh_counter_state_v1',
  history: 'tasbeeh_counter_history_v1',
  settings: 'tasbeeh_counter_settings_v1',
  daily: 'tasbeeh_counter_daily_v1',
  dhikrTotals: 'tasbeeh_counter_dhikr_totals_v1',
  favourites: 'tasbeeh_counter_favourites_v1',
  duaFavourites: 'tasbeeh_counter_dua_favs_v1',
  collections: 'tasbeeh_counter_collections_v1',
  customDhikr: 'tasbeeh_counter_custom_dhikr_v1',
  customGoals: 'tasbeeh_counter_custom_goals_v1',
  azkarProgress: 'tasbeeh_counter_azkar_progress_v1',
  prayerSettings: 'tasbeeh_counter_prayer_v1',
  reminders: 'tasbeeh_counter_reminders_v1',
  ramadanGoal: 'tasbeeh_counter_ramadan_goal_v1',
  ramadanPreferences: 'tasbeeh_counter_ramadan_prefs_v1',
} as const;

export const DEFAULT_COUNTER: CounterState = {
  selectedDhikrId: DEFAULT_DHIKR.id,
  count: 0,
  target: DEFAULT_DHIKR.defaultTarget,
  completedRounds: 0,
  autoCycle: false,
  sessionStartTime: null,
  lastSavedKey: null,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  themePreset: 'emerald-gold',
  accentColor: '#D8B66A',
  arabicFont: 'amiri',
  animationIntensity: 'full',
  layoutDensity: 'comfortable',
  showHindi: false,
  soundEnabled: true,
  vibrationEnabled: true,
  animationsEnabled: true,
  autoSaveCompleted: true,
  dailyGoal: 300,
  language: 'en',
  wakeLockEnabled: false,
  audioVolume: 0.9,
  audioRepeat: false,
  audioVoice: 'Charon',
  audioSpeed: 0.85,
  audioReciterMode: 'studio',
};

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  cityName: 'Makkah, Saudi Arabia',
  latitude: 21.4225,
  longitude: 39.8262,
  method: 'UmmAlQura',
  useHanafiAsr: false,
  use24Hour: false,
  lastUpdatedSource: 'manual',
};

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {id: 'rem-morning', label: 'Morning Azkar', time: '06:30', enabled: false, type: 'morning'},
  {id: 'rem-evening', label: 'Evening Azkar', time: '17:30', enabled: false, type: 'evening'},
];

export const DEFAULT_RAMADAN_PREFERENCES: RamadanPreferences = {
  country: 'IN',
  cityName: RAMADAN_COUNTRIES.IN.defaultCity,
};

export function safeRead<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getLocalDateKey(date: Date = new Date()): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidTarget(value: number, allowUnlimited = false): boolean {
  if (allowUnlimited && value === 0) return true;
  return Number.isInteger(value) && value >= 1 && value <= 99999;
}

export function sanitizeCounterState(
  rawInput: unknown,
  customDhikr: DhikrItem[] = []
): CounterState {
  const raw =
    rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput)
      ? (rawInput as Partial<CounterState>)
      : {};
  const validDhikr = getDhikrById(
    typeof raw.selectedDhikrId === 'string' ? raw.selectedDhikrId : DEFAULT_DHIKR.id,
    customDhikr
  );
  const count =
    typeof raw.count === 'number' && Number.isFinite(raw.count) && raw.count >= 0
      ? Math.floor(raw.count)
      : 0;
  const target =
    typeof raw.target === 'number' &&
    Number.isFinite(raw.target) &&
    isValidTarget(Math.floor(raw.target), true)
      ? Math.floor(raw.target)
      : validDhikr.defaultTarget;
  const completedRounds =
    typeof raw.completedRounds === 'number' &&
    Number.isFinite(raw.completedRounds) &&
    raw.completedRounds >= 0
      ? Math.floor(raw.completedRounds)
      : 0;

  return {
    selectedDhikrId: validDhikr.id,
    count,
    target,
    completedRounds,
    autoCycle: typeof raw.autoCycle === 'boolean' ? raw.autoCycle : false,
    sessionStartTime: typeof raw.sessionStartTime === 'string' ? raw.sessionStartTime : null,
    lastSavedKey: typeof raw.lastSavedKey === 'string' ? raw.lastSavedKey : null,
  };
}

export function loadCounterState(customDhikr: DhikrItem[] = []): CounterState {
  return sanitizeCounterState(safeRead<unknown>(STORAGE_KEYS.counter, {}), customDhikr);
}

export function saveCounterState(state: CounterState): void {
  safeWrite(STORAGE_KEYS.counter, state);
}

export function sanitizeSettings(rawInput: unknown): AppSettings {
  const raw =
    rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput)
      ? (rawInput as Partial<AppSettings>)
      : {};
  const validThemes: ThemeMode[] = ['dark', 'light', 'system'];
  const validPresets: ThemePreset[] = [
    'emerald-gold',
    'midnight-black',
    'pearl-white',
    'royal-green',
    'liquid-glass',
  ];
  const validFonts: ArabicFontChoice[] = ['amiri', 'scheherazade', 'noto-naskh'];
  const validMotion: AnimationIntensity[] = ['off', 'subtle', 'full'];
  const validDensity: LayoutDensity[] = ['comfortable', 'compact'];
  const validLanguages: LanguageMode[] = ['en', 'ar', 'translit'];
  const validVoices: ArabicStudioVoiceId[] = ['Charon', 'Fenrir', 'Kore', 'Zephyr', 'Puck'];
  const validReciterModes: AudioReciterMode[] = ['studio', 'husary', 'alafasy', 'sudais'];
  const validSpeeds = [0.75, 0.85, 1, 1.25, 1.5];

  return {
    theme: validThemes.includes(raw.theme as ThemeMode)
      ? (raw.theme as ThemeMode)
      : DEFAULT_SETTINGS.theme,
    themePreset: validPresets.includes(raw.themePreset as ThemePreset)
      ? (raw.themePreset as ThemePreset)
      : DEFAULT_SETTINGS.themePreset,
    accentColor:
      typeof raw.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.accentColor)
        ? raw.accentColor
        : DEFAULT_SETTINGS.accentColor,
    arabicFont: validFonts.includes(raw.arabicFont as ArabicFontChoice)
      ? (raw.arabicFont as ArabicFontChoice)
      : DEFAULT_SETTINGS.arabicFont,
    animationIntensity: validMotion.includes(raw.animationIntensity as AnimationIntensity)
      ? (raw.animationIntensity as AnimationIntensity)
      : DEFAULT_SETTINGS.animationIntensity,
    layoutDensity: validDensity.includes(raw.layoutDensity as LayoutDensity)
      ? (raw.layoutDensity as LayoutDensity)
      : DEFAULT_SETTINGS.layoutDensity,
    showHindi: typeof raw.showHindi === 'boolean' ? raw.showHindi : DEFAULT_SETTINGS.showHindi,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    vibrationEnabled:
      typeof raw.vibrationEnabled === 'boolean'
        ? raw.vibrationEnabled
        : DEFAULT_SETTINGS.vibrationEnabled,
    animationsEnabled:
      typeof raw.animationsEnabled === 'boolean'
        ? raw.animationsEnabled
        : DEFAULT_SETTINGS.animationsEnabled,
    autoSaveCompleted:
      typeof raw.autoSaveCompleted === 'boolean'
        ? raw.autoSaveCompleted
        : DEFAULT_SETTINGS.autoSaveCompleted,
    dailyGoal:
      typeof raw.dailyGoal === 'number' &&
      Number.isFinite(raw.dailyGoal) &&
      isValidTarget(Math.floor(raw.dailyGoal))
        ? Math.floor(raw.dailyGoal)
        : DEFAULT_SETTINGS.dailyGoal,
    language: validLanguages.includes(raw.language as LanguageMode)
      ? (raw.language as LanguageMode)
      : DEFAULT_SETTINGS.language,
    wakeLockEnabled:
      typeof raw.wakeLockEnabled === 'boolean'
        ? raw.wakeLockEnabled
        : DEFAULT_SETTINGS.wakeLockEnabled,
    audioVolume:
      typeof raw.audioVolume === 'number' &&
      Number.isFinite(raw.audioVolume) &&
      raw.audioVolume >= 0 &&
      raw.audioVolume <= 1
        ? raw.audioVolume
        : DEFAULT_SETTINGS.audioVolume,
    audioRepeat:
      typeof raw.audioRepeat === 'boolean' ? raw.audioRepeat : DEFAULT_SETTINGS.audioRepeat,
    audioVoice: validVoices.includes(raw.audioVoice as ArabicStudioVoiceId)
      ? (raw.audioVoice as ArabicStudioVoiceId)
      : DEFAULT_SETTINGS.audioVoice,
    audioSpeed:
      typeof raw.audioSpeed === 'number' && validSpeeds.includes(raw.audioSpeed)
        ? raw.audioSpeed
        : DEFAULT_SETTINGS.audioSpeed,
    audioReciterMode: validReciterModes.includes(raw.audioReciterMode as AudioReciterMode)
      ? (raw.audioReciterMode as AudioReciterMode)
      : DEFAULT_SETTINGS.audioReciterMode,
  };
}

export function loadSettings(): AppSettings {
  return sanitizeSettings(safeRead<unknown>(STORAGE_KEYS.settings, {}));
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(STORAGE_KEYS.settings, settings);
}

export function sanitizeHistory(raw: unknown): SavedSession[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Partial<SavedSession> => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
      const candidate = item as Partial<SavedSession>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.dhikrId === 'string' &&
        typeof candidate.dhikrName === 'string' &&
        typeof candidate.count === 'number' &&
        Number.isFinite(candidate.count) &&
        candidate.count > 0 &&
        typeof candidate.target === 'number' &&
        Number.isFinite(candidate.target) &&
        candidate.target >= 0 &&
        typeof candidate.timestamp === 'string'
      );
    })
    .map((candidate) => ({
      id: candidate.id as string,
      dhikrId: candidate.dhikrId as string,
      dhikrName: candidate.dhikrName as string,
      arabic: typeof candidate.arabic === 'string' ? candidate.arabic : '',
      count: Math.floor(candidate.count as number),
      target: Math.floor(candidate.target as number),
      completed: typeof candidate.completed === 'boolean' ? candidate.completed : false,
      timestamp: candidate.timestamp as string,
      saveKey:
        typeof candidate.saveKey === 'string'
          ? candidate.saveKey
          : `${candidate.dhikrId}:${candidate.timestamp}:${Math.floor(candidate.count as number)}`,
    }))
    .slice(0, 1000);
}

export function loadHistory(): SavedSession[] {
  return sanitizeHistory(safeRead<unknown>(STORAGE_KEYS.history, []));
}

export function saveHistory(sessions: SavedSession[]): void {
  safeWrite(STORAGE_KEYS.history, sessions.slice(0, 1000));
}

export function sanitizeDailyActivity(raw: unknown): DailyActivityMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: DailyActivityMap = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      result[k] = Math.floor(v);
    }
  }
  return result;
}

export function loadDailyActivity(): DailyActivityMap {
  return sanitizeDailyActivity(safeRead<unknown>(STORAGE_KEYS.daily, {}));
}

export function saveDailyActivity(map: DailyActivityMap): void {
  safeWrite(STORAGE_KEYS.daily, map);
}

export function sanitizeDhikrTotals(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      result[k] = Math.floor(v);
    }
  }
  return result;
}

export function loadDhikrTotals(): Record<string, number> {
  return sanitizeDhikrTotals(safeRead<unknown>(STORAGE_KEYS.dhikrTotals, {}));
}

export function saveDhikrTotals(totals: Record<string, number>): void {
  safeWrite(STORAGE_KEYS.dhikrTotals, totals);
}

export function sanitizeStringList(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
}

export const loadStringList = (key: string): string[] => {
  return sanitizeStringList(safeRead<unknown>(key, []));
};

export function sanitizeCollections(raw: unknown): CustomCollection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (c): c is Partial<CustomCollection> =>
        !!c &&
        typeof c === 'object' &&
        !Array.isArray(c) &&
        typeof (c as CustomCollection).id === 'string' &&
        typeof (c as CustomCollection).name === 'string' &&
        Array.isArray((c as CustomCollection).dhikrIds)
    )
    .map((c) => ({
      id: c.id as string,
      name: (c.name as string).trim() || 'Untitled Collection',
      description: typeof c.description === 'string' ? c.description : '',
      dhikrIds: sanitizeStringList(c.dhikrIds),
      createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
    }));
}

export const loadCollections = (): CustomCollection[] => {
  return sanitizeCollections(safeRead<unknown>(STORAGE_KEYS.collections, []));
};

export function sanitizeCustomDhikr(raw: unknown): DhikrItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (d): d is Partial<DhikrItem> =>
        !!d &&
        typeof d === 'object' &&
        !Array.isArray(d) &&
        typeof (d as DhikrItem).id === 'string' &&
        typeof (d as DhikrItem).name === 'string' &&
        typeof (d as DhikrItem).arabic === 'string'
    )
    .map((d) => {
      const target =
        typeof d.defaultTarget === 'number' &&
        Number.isFinite(d.defaultTarget) &&
        isValidTarget(Math.floor(d.defaultTarget))
          ? Math.floor(d.defaultTarget)
          : 33;
      return {
        id: d.id as string,
        name: d.name as string,
        arabic: d.arabic as string,
        meaning: typeof d.meaning === 'string' ? d.meaning : 'Personal remembrance entry.',
        hindi: typeof d.hindi === 'string' ? d.hindi : '',
        defaultTarget: target,
        recommendedLabel:
          typeof d.recommendedLabel === 'string' ? d.recommendedLabel : `Custom target ${target}`,
        category: typeof d.category === 'string' ? d.category : 'General Dhikr',
        reference: typeof d.reference === 'string' ? d.reference : 'Personal entry',
        virtue: typeof d.virtue === 'string' ? d.virtue : 'Added by you to your local library.',
        isCustom: true,
      } as DhikrItem;
    });
}

export const loadCustomDhikr = (): DhikrItem[] => {
  return sanitizeCustomDhikr(safeRead<unknown>(STORAGE_KEYS.customDhikr, []));
};

export function sanitizeCustomGoals(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && isValidTarget(Math.floor(v))) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

export const loadCustomGoals = (): Record<string, number> => {
  return sanitizeCustomGoals(safeRead<unknown>(STORAGE_KEYS.customGoals, {}));
};

export function sanitizeAzkarProgress(raw: unknown): AzkarProgressMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: AzkarProgressMap = {};
  for (const [dateKey, dayRaw] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (!dayRaw || typeof dayRaw !== 'object' || Array.isArray(dayRaw)) continue;
    const dayMap: Record<string, number> = {};
    for (const [itemId, count] of Object.entries(dayRaw as Record<string, unknown>)) {
      if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
        dayMap[itemId] = Math.floor(count);
      }
    }
    out[dateKey] = dayMap;
  }
  return out;
}

export const loadAzkarProgress = (): AzkarProgressMap => {
  return sanitizeAzkarProgress(safeRead<unknown>(STORAGE_KEYS.azkarProgress, {}));
};

export function sanitizePrayerSettings(rawInput: unknown): PrayerSettings {
  const raw =
    rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput)
      ? (rawInput as Partial<PrayerSettings>)
      : {};
  const validMethods: PrayerMethodKey[] = [
    'MuslimWorldLeague',
    'NorthAmerica',
    'UmmAlQura',
    'Egyptian',
    'Karachi',
    'Singapore',
    'Tehran',
    'Turkey',
  ];
  return {
    cityName:
      typeof raw.cityName === 'string' && raw.cityName.trim()
        ? raw.cityName
        : DEFAULT_PRAYER_SETTINGS.cityName,
    latitude:
      typeof raw.latitude === 'number' &&
      Number.isFinite(raw.latitude) &&
      raw.latitude >= -90 &&
      raw.latitude <= 90
        ? raw.latitude
        : DEFAULT_PRAYER_SETTINGS.latitude,
    longitude:
      typeof raw.longitude === 'number' &&
      Number.isFinite(raw.longitude) &&
      raw.longitude >= -180 &&
      raw.longitude <= 180
        ? raw.longitude
        : DEFAULT_PRAYER_SETTINGS.longitude,
    method: validMethods.includes(raw.method as PrayerMethodKey)
      ? (raw.method as PrayerMethodKey)
      : DEFAULT_PRAYER_SETTINGS.method,
    useHanafiAsr: typeof raw.useHanafiAsr === 'boolean' ? raw.useHanafiAsr : false,
    use24Hour: typeof raw.use24Hour === 'boolean' ? raw.use24Hour : false,
    lastUpdatedSource: raw.lastUpdatedSource === 'geolocation' ? 'geolocation' : 'manual',
  };
}

export const loadPrayerSettings = (): PrayerSettings => {
  return sanitizePrayerSettings(safeRead<unknown>(STORAGE_KEYS.prayerSettings, {}));
};

export function sanitizeReminders(raw: unknown): ReminderItem[] {
  if (!Array.isArray(raw)) return DEFAULT_REMINDERS;
  const validTypes: ReminderItem['type'][] = ['morning', 'evening', 'custom'];
  return raw
    .filter(
      (r): r is Partial<ReminderItem> =>
        !!r &&
        typeof r === 'object' &&
        !Array.isArray(r) &&
        typeof (r as ReminderItem).id === 'string' &&
        typeof (r as ReminderItem).label === 'string' &&
        typeof (r as ReminderItem).time === 'string' &&
        /^\d{2}:\d{2}$/.test((r as ReminderItem).time)
    )
    .map((r) => ({
      id: r.id as string,
      label: (r.label as string).trim() || 'Reminder',
      time: r.time as string,
      enabled: typeof r.enabled === 'boolean' ? r.enabled : false,
      type: validTypes.includes(r.type as ReminderItem['type'])
        ? (r.type as ReminderItem['type'])
        : 'custom',
    }));
}

export const loadReminders = (): ReminderItem[] => {
  return sanitizeReminders(safeRead<unknown>(STORAGE_KEYS.reminders, DEFAULT_REMINDERS));
};

export function sanitizeRamadanGoal(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && isValidTarget(Math.floor(raw))) {
    return Math.floor(raw);
  }
  return 1000;
}

export const loadRamadanGoal = (): number => {
  return sanitizeRamadanGoal(safeRead<unknown>(STORAGE_KEYS.ramadanGoal, 1000));
};

export function sanitizeRamadanPreferences(rawInput: unknown): RamadanPreferences {
  const raw =
    rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput)
      ? (rawInput as Partial<RamadanPreferences>)
      : {};
  const validCodes: RamadanCountryCode[] = ['IN', 'SA', 'PK'];
  const country: RamadanCountryCode = validCodes.includes(raw.country as RamadanCountryCode)
    ? (raw.country as RamadanCountryCode)
    : DEFAULT_RAMADAN_PREFERENCES.country;
  const cfg = RAMADAN_COUNTRIES[country];
  const cityExists =
    typeof raw.cityName === 'string' && cfg.cities.some((c) => c.name === raw.cityName);
  return {
    country,
    cityName: cityExists ? (raw.cityName as string) : cfg.defaultCity,
  };
}

export const loadRamadanPreferences = (): RamadanPreferences => {
  return sanitizeRamadanPreferences(
    safeRead<unknown>(STORAGE_KEYS.ramadanPreferences, DEFAULT_RAMADAN_PREFERENCES)
  );
};

export function clearAllAppData(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage removal errors
  }
}

export function formatDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function formatDateShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'});
}

export function computeStatistics(
  dailyActivity: DailyActivityMap,
  dhikrTotals: Record<string, number>,
  history: SavedSession[],
  customDhikr: DhikrItem[] = []
): ComputedStats {
  const allDhikr = [...DHIKR_COLLECTION, ...customDhikr];
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  const dailyValues = Object.values(dailyActivity);
  const dailyTotal = dailyValues.reduce((acc, v) => acc + v, 0);
  const dhikrSum = Object.values(dhikrTotals).reduce((acc, v) => acc + v, 0);
  const totalAllTime = Math.max(dailyTotal, dhikrSum);

  const todayCount = dailyActivity[todayKey] ?? 0;
  const totalCompletedSessions = history.filter((s) => s.completed).length;

  const activeDayKeys = Object.entries(dailyActivity)
    .filter(([, value]) => value > 0)
    .map(([key]) => key)
    .sort((a, b) => b.localeCompare(a));

  let bestDay: {dateKey: string; count: number} | null = null;
  for (const [key, count] of Object.entries(dailyActivity)) {
    if (count > 0 && (!bestDay || count > bestDay.count)) {
      bestDay = {dateKey: key, count};
    }
  }

  let currentStreak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if ((dailyActivity[todayKey] ?? 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const key = getLocalDateKey(cursor);
    if ((dailyActivity[key] ?? 0) > 0) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Last 7 days
  const weeklySeries: ComputedStats['weeklySeries'] = [];
  let weekTotal = 0;
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = getLocalDateKey(d);
    const count = dailyActivity[key] ?? 0;
    weekTotal += count;
    weeklySeries.push({
      dateKey: key,
      dayLabel: d.toLocaleDateString(undefined, {weekday: 'short'}),
      dateLabel: d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'}),
      count,
      isToday: key === todayKey,
    });
  }

  // Last 30 days heatmap & monthly total
  const last30Counts: Array<{dateKey: string; dayNum: number; count: number}> = [];
  let monthTotal = 0;
  let max30 = 0;
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = getLocalDateKey(d);
    const count = dailyActivity[key] ?? 0;
    monthTotal += count;
    if (count > max30) max30 = count;
    last30Counts.push({dateKey: key, dayNum: d.getDate(), count});
  }

  const monthlyHeatmap: ComputedStats['monthlyHeatmap'] = last30Counts.map((item) => {
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (item.count > 0 && max30 > 0) {
      const ratio = item.count / max30;
      if (ratio >= 0.75) level = 4;
      else if (ratio >= 0.5) level = 3;
      else if (ratio >= 0.25) level = 2;
      else level = 1;
    }
    return {...item, level};
  });

  const dhikrBreakdown = allDhikr
    .map((dhikr) => {
      const count = dhikrTotals[dhikr.id] ?? 0;
      const sessions = history.filter((s) => s.dhikrId === dhikr.id).length;
      const share = totalAllTime > 0 ? Math.round((count / totalAllTime) * 100) : 0;
      return {dhikr, count, sessions, share};
    })
    .sort((a, b) => b.count - a.count);

  const top = dhikrBreakdown[0];
  const favouriteDhikr = top && top.count > 0 ? {dhikr: top.dhikr, count: top.count} : null;

  const recentDailyLogs = activeDayKeys.slice(0, 7).map((key) => ({
    dateKey: key,
    label: key === todayKey ? 'Today' : formatDateShort(key),
    count: dailyActivity[key] ?? 0,
  }));

  return {
    totalAllTime,
    todayCount,
    weekTotal,
    monthTotal,
    totalCompletedSessions,
    activeDays: activeDayKeys.length,
    currentStreak,
    bestDay,
    favouriteDhikr,
    lastSession: history[0] ?? null,
    weeklySeries,
    monthlyHeatmap,
    dhikrBreakdown,
    recentDailyLogs,
  };
}
