export type ThemeMode = 'dark' | 'light' | 'system';

export type ThemePreset =
  | 'emerald-gold'
  | 'midnight-black'
  | 'pearl-white'
  | 'royal-green'
  | 'liquid-glass';

export type ArabicFontChoice = 'amiri' | 'scheherazade' | 'noto-naskh';

export type AnimationIntensity = 'off' | 'subtle' | 'full';

export type LayoutDensity = 'comfortable' | 'compact';

export type LanguageMode = 'en' | 'ar' | 'translit';

export type ArabicStudioVoiceId = 'Charon' | 'Fenrir' | 'Kore' | 'Zephyr' | 'Puck';

export type AudioReciterMode = 'studio' | 'husary' | 'alafasy' | 'sudais';

export type SectionId =
  | 'home'
  | 'tasbeeh'
  | 'dhikr'
  | 'azkar'
  | 'dua'
  | 'goals'
  | 'history'
  | 'statistics'
  | 'prayer'
  | 'ramadan'
  | 'favourites'
  | 'settings'
  | 'about';

export type DhikrCategory =
  | 'Core Tasbeeh'
  | 'Morning Azkar'
  | 'Evening Azkar'
  | 'After Salah Azkar'
  | 'Sleep Azkar'
  | 'General Dhikr';

export type DuaCategory =
  | 'Morning Dua'
  | 'Evening Dua'
  | 'Before Sleeping'
  | 'After Waking Up'
  | 'Before Eating'
  | 'After Eating'
  | 'Travel Dua'
  | 'Protection Dua'
  | 'Forgiveness Dua';

export interface DhikrItem {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  hindi: string;
  defaultTarget: number;
  recommendedLabel: string;
  category: DhikrCategory;
  reference: string;
  virtue: string;
  isCustom?: boolean;
}

export interface DuaItem {
  id: string;
  title: string;
  category: DuaCategory;
  arabic: string;
  transliteration: string;
  meaning: string;
  hindi: string;
  reference: string;
}

export interface AzkarItem {
  id: string;
  period: 'morning' | 'evening';
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  target: number;
  reference: string;
}

export interface CustomCollection {
  id: string;
  name: string;
  description: string;
  dhikrIds: string[];
  createdAt: string;
}

export interface CounterState {
  selectedDhikrId: string;
  count: number;
  target: number; // 0 represents unlimited counting
  completedRounds: number;
  autoCycle: boolean;
  sessionStartTime: string | null;
  lastSavedKey: string | null;
}

export interface SavedSession {
  id: string;
  dhikrId: string;
  dhikrName: string;
  arabic: string;
  count: number;
  target: number;
  completed: boolean;
  timestamp: string;
  saveKey: string;
}

export type PrayerMethodKey =
  | 'MuslimWorldLeague'
  | 'NorthAmerica'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'Karachi'
  | 'Singapore'
  | 'Tehran'
  | 'Turkey';

export interface PrayerSettings {
  cityName: string;
  latitude: number;
  longitude: number;
  method: PrayerMethodKey;
  useHanafiAsr: boolean;
  use24Hour: boolean;
  lastUpdatedSource: 'manual' | 'geolocation';
}

export type RamadanCountryCode = 'IN' | 'SA' | 'PK';

export interface RamadanPreferences {
  country: RamadanCountryCode;
  cityName: string;
}

export interface ReminderItem {
  id: string;
  label: string;
  time: string; // HH:mm
  enabled: boolean;
  type: 'morning' | 'evening' | 'custom';
}

export interface AppSettings {
  theme: ThemeMode;
  themePreset: ThemePreset;
  accentColor: string;
  arabicFont: ArabicFontChoice;
  animationIntensity: AnimationIntensity;
  layoutDensity: LayoutDensity;
  showHindi: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  animationsEnabled: boolean;
  autoSaveCompleted: boolean;
  dailyGoal: number;
  language: LanguageMode;
  wakeLockEnabled: boolean;
  audioVolume: number;
  audioRepeat: boolean;
  audioVoice: ArabicStudioVoiceId;
  audioSpeed: number;
  audioReciterMode: AudioReciterMode;
}

export type DailyActivityMap = Record<string, number>;

export type AzkarProgressMap = Record<string, Record<string, number>>; // dateKey -> { itemId: count }

export interface ComputedStats {
  totalAllTime: number;
  todayCount: number;
  weekTotal: number;
  monthTotal: number;
  totalCompletedSessions: number;
  activeDays: number;
  currentStreak: number;
  bestDay: {dateKey: string; count: number} | null;
  favouriteDhikr: {dhikr: DhikrItem; count: number} | null;
  lastSession: SavedSession | null;
  weeklySeries: Array<{
    dateKey: string;
    dayLabel: string;
    dateLabel: string;
    count: number;
    isToday: boolean;
  }>;
  monthlyHeatmap: Array<{
    dateKey: string;
    dayNum: number;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
  }>;
  dhikrBreakdown: Array<{
    dhikr: DhikrItem;
    count: number;
    sessions: number;
    share: number;
  }>;
  recentDailyLogs: Array<{
    dateKey: string;
    label: string;
    count: number;
  }>;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface BackupPayload {
  app: 'Tasbeeh Counter';
  schemaVersion: 2;
  exportedAt: string;
  counter: CounterState;
  settings: AppSettings;
  history: SavedSession[];
  dailyActivity: DailyActivityMap;
  dhikrTotals: Record<string, number>;
  favourites: string[];
  duaFavourites: string[];
  collections: CustomCollection[];
  customDhikr: DhikrItem[];
  customGoals: Record<string, number>;
  azkarProgress: AzkarProgressMap;
  prayerSettings: PrayerSettings;
  reminders: ReminderItem[];
  ramadanGoal: number;
  ramadanPreferences?: RamadanPreferences;
}
