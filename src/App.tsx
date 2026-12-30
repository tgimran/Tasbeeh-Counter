import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {AppShell} from './components/AppShell';
import {AzkarSection} from './components/AzkarSection';
import {CollectionsSection} from './components/CollectionsSection';
import {ConfirmModal} from './components/ConfirmModal';
import {DailyDuaSection} from './components/DailyDuaSection';
import {DailyGoalsSection} from './components/DailyGoalsSection';
import {DhikrCollection} from './components/DhikrCollection';
import {FocusModeOverlay} from './components/FocusModeOverlay';
import {Footer} from './components/Footer';
import {HistorySection} from './components/HistorySection';
import {HomeDashboard} from './components/HomeDashboard';
import {OfflineBanner} from './components/OfflineBanner';
import {PrayerTimesSection} from './components/PrayerTimesSection';
import {RamadanSection} from './components/RamadanSection';
import {SettingsPage} from './components/SettingsPage';
import {SplashScreen} from './components/SplashScreen';
import {StatisticsDashboard} from './components/StatisticsDashboard';
import {TasbeehCounter} from './components/TasbeehCounter';
import {ToastContainer} from './components/ToastContainer';
import {AZKAR_ITEMS} from './data/azkar';
import {DHIKR_COLLECTION, getDhikrById, UI_LABELS} from './data/dhikr';
import {
  AppSettings,
  AzkarProgressMap,
  BackupPayload,
  CounterState,
  CustomCollection,
  DailyActivityMap,
  DhikrItem,
  PrayerSettings,
  RamadanPreferences,
  ReminderItem,
  SavedSession,
  SectionId,
  ToastMessage,
} from './types/tasbeeh';
import {
  cancelVibration,
  isVibrationSupported,
  playCompletionSound,
  playTapSound,
  triggerCompletionVibration,
  triggerTapVibration,
} from './utils/feedback';
import {
  clearAllAppData,
  computeStatistics,
  DEFAULT_COUNTER,
  DEFAULT_PRAYER_SETTINGS,
  DEFAULT_RAMADAN_PREFERENCES,
  DEFAULT_REMINDERS,
  DEFAULT_SETTINGS,
  getLocalDateKey,
  loadAzkarProgress,
  loadCollections,
  loadCounterState,
  loadCustomDhikr,
  loadCustomGoals,
  loadDailyActivity,
  loadDhikrTotals,
  loadHistory,
  loadPrayerSettings,
  loadRamadanGoal,
  loadRamadanPreferences,
  loadReminders,
  loadSettings,
  loadStringList,
  safeWrite,
  sanitizeAzkarProgress,
  sanitizeCollections,
  sanitizeCounterState,
  sanitizeCustomDhikr,
  sanitizeCustomGoals,
  sanitizeDailyActivity,
  sanitizeDhikrTotals,
  sanitizeHistory,
  sanitizePrayerSettings,
  sanitizeRamadanGoal,
  sanitizeRamadanPreferences,
  sanitizeReminders,
  sanitizeSettings,
  sanitizeStringList,
  saveCounterState,
  saveDailyActivity,
  saveDhikrTotals,
  saveHistory,
  saveSettings,
  STORAGE_KEYS,
} from './utils/storage';

type ConfirmAction =
  | null
  | {type: 'reset-counter'}
  | {type: 'clear-history'}
  | {type: 'reset-all'};

interface WakeLockSentinelLike extends EventTarget {
  release: () => Promise<void>;
}

export default function App() {
  const [customDhikr, setCustomDhikr] = useState<DhikrItem[]>(() => loadCustomDhikr());
  const [counter, setCounter] = useState<CounterState>(() => loadCounterState(loadCustomDhikr()));
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<SavedSession[]>(() => loadHistory());
  const [dailyActivity, setDailyActivity] = useState<DailyActivityMap>(() => loadDailyActivity());
  const [dhikrTotals, setDhikrTotals] = useState<Record<string, number>>(() => loadDhikrTotals());
  const [favourites, setFavourites] = useState<string[]>(() => loadStringList(STORAGE_KEYS.favourites));
  const [duaFavourites, setDuaFavourites] = useState<string[]>(() => loadStringList(STORAGE_KEYS.duaFavourites));
  const [collections, setCollections] = useState<CustomCollection[]>(() => loadCollections());
  const [customGoals, setCustomGoals] = useState<Record<string, number>>(() => loadCustomGoals());
  const [azkarProgress, setAzkarProgress] = useState<AzkarProgressMap>(() => loadAzkarProgress());
  const [prayerSettings, setPrayerSettings] = useState<PrayerSettings>(() => loadPrayerSettings());
  const [reminders, setReminders] = useState<ReminderItem[]>(() => loadReminders());
  const [ramadanGoal, setRamadanGoal] = useState<number>(() => loadRamadanGoal());
  const [ramadanPreferences, setRamadanPreferences] = useState<RamadanPreferences>(() =>
    loadRamadanPreferences()
  );

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [focusMode, setFocusMode] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  const toastSeqRef = useRef(1);
  const savedKeysRef = useRef<Set<string>>(new Set(history.map((h) => h.saveKey)));
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  // Persist every state slice locally
  useEffect(() => saveCounterState(counter), [counter]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveDailyActivity(dailyActivity), [dailyActivity]);
  useEffect(() => saveDhikrTotals(dhikrTotals), [dhikrTotals]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.favourites, favourites);
  }, [favourites]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.duaFavourites, duaFavourites);
  }, [duaFavourites]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.collections, collections);
  }, [collections]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.customDhikr, customDhikr);
  }, [customDhikr]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.customGoals, customGoals);
  }, [customGoals]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.azkarProgress, azkarProgress);
  }, [azkarProgress]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.prayerSettings, prayerSettings);
  }, [prayerSettings]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.reminders, reminders);
  }, [reminders]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.ramadanGoal, ramadanGoal);
  }, [ramadanGoal]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.ramadanPreferences, ramadanPreferences);
  }, [ramadanPreferences]);

  useEffect(() => {
    savedKeysRef.current = new Set(history.map((h) => h.saveKey));
  }, [history]);

  // OS Theme listener (with legacy Safari < 14 addListener fallback)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    mq.addListener(handler);
    return () => mq.removeListener(handler);
  }, []);

  const resolvedDark =
    settings.themePreset === 'pearl-white'
      ? false
      : settings.theme === 'dark' || (settings.theme === 'system' && systemPrefersDark);

  // Apply theme preset, color mode, accent, font, motion & density on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedDark);
    root.setAttribute('data-theme', settings.themePreset);
    root.setAttribute('data-arabic-font', settings.arabicFont);
    root.setAttribute('data-motion', settings.animationIntensity);
    root.setAttribute('data-density', settings.layoutDensity);
    root.style.setProperty('--accent-gold', settings.accentColor);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', resolvedDark ? '#064E3B' : '#F5F5F0');
  }, [resolvedDark, settings.themePreset, settings.arabicFont, settings.animationIntensity, settings.layoutDensity, settings.accentColor]);

  // Screen Wake Lock management (re-acquires cleanly when tab becomes visible again)
  useEffect(() => {
    const shouldLock = settings.wakeLockEnabled || focusMode;
    let cancelled = false;

    const release = async () => {
      try {
        if (wakeLockRef.current) {
          const current = wakeLockRef.current;
          wakeLockRef.current = null;
          await current.release();
        }
      } catch {
        // Ignore
      }
      if (!cancelled) setWakeLockActive(false);
    };

    const request = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const nav = navigator as unknown as {
          wakeLock?: {request: (t: 'screen') => Promise<WakeLockSentinelLike>};
        };
        if (!nav.wakeLock) return;
        if (wakeLockRef.current) return;
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinel.addEventListener('release', () => {
          if (wakeLockRef.current === sentinel) {
            wakeLockRef.current = null;
          }
          if (!cancelled) setWakeLockActive(false);
        });
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    const onVisibilityChange = () => {
      if (!shouldLock) return;
      if (document.visibilityState === 'visible') {
        void request();
      }
    };

    if (shouldLock) {
      void request();
      document.addEventListener('visibilitychange', onVisibilityChange);
    } else {
      void release();
    }

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void release();
    };
  }, [settings.wakeLockEnabled, focusMode]);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = toastSeqRef.current++;
    setToasts((prev) => [...prev.slice(-2), {id, message, tone}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Smart reminder checker (never sends notification without explicit granted permission)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dayKey = getLocalDateKey(now);
      if (firedRemindersRef.current.size > 200) {
        firedRemindersRef.current = new Set(
          [...firedRemindersRef.current].filter((k) => k.includes(`-${dayKey}-`))
        );
      }

      reminders.forEach((rem) => {
        if (!rem.enabled || rem.time !== hhmm) return;
        const fireKey = `${rem.id}-${dayKey}-${hhmm}`;
        if (firedRemindersRef.current.has(fireKey)) return;
        firedRemindersRef.current.add(fireKey);

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('Tasbeeh Counter Reminder', {
              body: `Time for ${rem.label}.`,
              icon: '/pwa-192x192.png',
            });
          } catch {
            notify(`Reminder: ${rem.label}`, 'info');
          }
        } else {
          notify(`Reminder: ${rem.label}`, 'info');
        }
      });
    }, 20000);
    return () => window.clearInterval(timer);
  }, [reminders, notify]);

  const selectedDhikr = useMemo(
    () => getDhikrById(counter.selectedDhikrId, customDhikr),
    [counter.selectedDhikrId, customDhikr]
  );

  const stats = useMemo(
    () => computeStatistics(dailyActivity, dhikrTotals, history, customDhikr),
    [dailyActivity, dhikrTotals, history, customDhikr]
  );

  const labels = UI_LABELS[settings.language];
  const todayKey = getLocalDateKey();
  const todayAzkar = azkarProgress[todayKey] ?? {};
  const azkarDoneToday = AZKAR_ITEMS.filter((i) => (todayAzkar[i.id] ?? 0) >= i.target).length;

  const recordSession = useCallback(
    (snapshot: CounterState, completed: boolean, manual: boolean) => {
      if (snapshot.count <= 0) {
        if (manual) notify('Tap the counter at least once before saving.', 'warning');
        return false;
      }
      const dhikr = getDhikrById(snapshot.selectedDhikrId, customDhikr);
      const saveKey = `${snapshot.selectedDhikrId}:${snapshot.sessionStartTime ?? 'init'}:${snapshot.count}:${snapshot.target}`;
      if (savedKeysRef.current.has(saveKey)) {
        if (manual) notify('This session is already saved in History.', 'info');
        return false;
      }

      const newSession: SavedSession = {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dhikrId: dhikr.id,
        dhikrName: dhikr.name,
        arabic: dhikr.arabic,
        count: snapshot.count,
        target: snapshot.target,
        completed,
        timestamp: new Date().toISOString(),
        saveKey,
      };
      savedKeysRef.current.add(saveKey);
      setHistory((prev) => [newSession, ...prev]);
      setCounter((prev) => ({...prev, lastSavedKey: saveKey}));
      if (manual) notify(`Saved ${snapshot.count.toLocaleString()} ${dhikr.name}.`, 'success');
      return true;
    },
    [customDhikr, notify]
  );

  const handleIncrement = useCallback(() => {
    const key = getLocalDateKey();
    const startTime = counter.sessionStartTime ?? new Date().toISOString();
    const isUnlimited = counter.target === 0;
    const nextCount = counter.count + 1;
    const reachedTarget = !isUnlimited && nextCount === counter.target;

    // Trigger native vibration synchronously first inside the user gesture frame for Android reliability
    if (settings.vibrationEnabled) {
      if (reachedTarget) {
        triggerCompletionVibration();
      } else {
        triggerTapVibration();
      }
    }

    const updatedSnapshot: CounterState = {
      ...counter,
      count: nextCount,
      sessionStartTime: startTime,
      completedRounds: reachedTarget ? counter.completedRounds + 1 : counter.completedRounds,
    };

    setDailyActivity((prev) => ({...prev, [key]: (prev[key] ?? 0) + 1}));
    setDhikrTotals((prev) => ({
      ...prev,
      [counter.selectedDhikrId]: (prev[counter.selectedDhikrId] ?? 0) + 1,
    }));

    if (reachedTarget) {
      if (settings.soundEnabled) playCompletionSound();
      if (settings.autoSaveCompleted) {
        recordSession(updatedSnapshot, true, false);
      }

      if (counter.autoCycle) {
        // Wrap smoothly into the next counting cycle
        setCounter({
          ...updatedSnapshot,
          count: 0,
          sessionStartTime: null,
        });
        setJustCompleted(false);
        notify(`Cycle ${updatedSnapshot.completedRounds} completed — starting next cycle.`, 'success');
      } else {
        setCounter(updatedSnapshot);
        setJustCompleted(true);
        notify(`Target reached: ${counter.target.toLocaleString()} ${selectedDhikr.name}.`, 'success');
      }
    } else {
      setCounter(updatedSnapshot);
      if (settings.soundEnabled) playTapSound();
    }
  }, [counter, settings, selectedDhikr.name, recordSession, notify]);

  const handleUndo = useCallback(() => {
    if (counter.count <= 0) return;
    const key = getLocalDateKey();
    const wasTarget = counter.target > 0 && counter.count === counter.target;
    setCounter((prev) => ({
      ...prev,
      count: Math.max(0, prev.count - 1),
      completedRounds: wasTarget ? Math.max(0, prev.completedRounds - 1) : prev.completedRounds,
    }));
    setDailyActivity((prev) => ({...prev, [key]: Math.max(0, (prev[key] ?? 0) - 1)}));
    setDhikrTotals((prev) => ({
      ...prev,
      [counter.selectedDhikrId]: Math.max(0, (prev[counter.selectedDhikrId] ?? 0) - 1),
    }));
    if (wasTarget) setJustCompleted(false);
    notify('Previous count undone.', 'info');
  }, [counter.count, counter.target, counter.selectedDhikrId, notify]);

  const handleSelectDhikr = useCallback(
    (dhikr: DhikrItem, targetOverride?: number) => {
      setJustCompleted(false);
      const nextTarget = targetOverride ?? customGoals[dhikr.id] ?? dhikr.defaultTarget;
      setCounter((prev) =>
        prev.selectedDhikrId === dhikr.id && targetOverride === undefined
          ? prev
          : {
              ...prev,
              selectedDhikrId: dhikr.id,
              count: 0,
              target: nextTarget,
              completedRounds: 0,
              sessionStartTime: null,
              lastSavedKey: null,
            }
      );
      setActiveSection('tasbeeh');
      window.scrollTo({top: 0, behavior: 'smooth'});
      notify(`Loaded ${dhikr.name}.`, 'success');
    },
    [customGoals, notify]
  );

  const handleNextDhikr = useCallback(() => {
    const all = [...DHIKR_COLLECTION, ...customDhikr];
    const idx = all.findIndex((d) => d.id === counter.selectedDhikrId);
    handleSelectDhikr(all[(idx + 1) % all.length]);
  }, [counter.selectedDhikrId, customDhikr, handleSelectDhikr]);

  const handleToggleFavourite = useCallback(
    (id: string) => {
      setFavourites((prev) => {
        const exists = prev.includes(id);
        notify(exists ? 'Removed from favourites.' : 'Added to favourites.', 'info');
        return exists ? prev.filter((x) => x !== id) : [id, ...prev];
      });
    },
    [notify]
  );

  const handleToggleDuaFavourite = useCallback(
    (id: string) => {
      setDuaFavourites((prev) => {
        const exists = prev.includes(id);
        notify(exists ? 'Removed Dua from favourites.' : 'Saved Dua to favourites.', 'info');
        return exists ? prev.filter((x) => x !== id) : [id, ...prev];
      });
    },
    [notify]
  );

  const handleIncrementAzkar = useCallback(
    (itemId: string, target: number) => {
      if (settings.vibrationEnabled) triggerTapVibration();
      const key = getLocalDateKey();
      setAzkarProgress((prev) => {
        const dayMap = prev[key] ?? {};
        const nextVal = Math.min(target, (dayMap[itemId] ?? 0) + 1);
        return {...prev, [key]: {...dayMap, [itemId]: nextVal}};
      });
      setDailyActivity((prev) => ({...prev, [key]: (prev[key] ?? 0) + 1}));
      if (settings.soundEnabled) playTapSound();
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const handleAddReminder = useCallback(
    (label: string, time: string) => {
      setReminders((prev) => [
        ...prev,
        {id: `rem-${Date.now()}`, label, time, enabled: true, type: 'custom'},
      ]);
      notify(`Reminder "${label}" added.`, 'success');
    },
    [notify]
  );

  const buildBackupPayload = useCallback(
    (): BackupPayload => ({
      app: 'Tasbeeh Counter',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      counter,
      settings,
      history,
      dailyActivity,
      dhikrTotals,
      favourites,
      duaFavourites,
      collections,
      customDhikr,
      customGoals,
      azkarProgress,
      prayerSettings,
      reminders,
      ramadanGoal,
      ramadanPreferences,
    }),
    [
      counter,
      settings,
      history,
      dailyActivity,
      dhikrTotals,
      favourites,
      duaFavourites,
      collections,
      customDhikr,
      customGoals,
      azkarProgress,
      prayerSettings,
      reminders,
      ramadanGoal,
      ramadanPreferences,
    ]
  );

  const handleImportBackup = useCallback(
    (payload: BackupPayload) => {
      const nextCustomDhikr = Array.isArray(payload.customDhikr)
        ? sanitizeCustomDhikr(payload.customDhikr)
        : customDhikr;
      if (Array.isArray(payload.customDhikr)) setCustomDhikr(nextCustomDhikr);
      if (payload.counter) setCounter(sanitizeCounterState(payload.counter, nextCustomDhikr));
      if (payload.settings) setSettings(sanitizeSettings(payload.settings));
      if (Array.isArray(payload.history)) {
        const cleanHistory = sanitizeHistory(payload.history);
        savedKeysRef.current = new Set(cleanHistory.map((h) => h.saveKey));
        setHistory(cleanHistory);
      }
      if (payload.dailyActivity) setDailyActivity(sanitizeDailyActivity(payload.dailyActivity));
      if (payload.dhikrTotals) setDhikrTotals(sanitizeDhikrTotals(payload.dhikrTotals));
      if (Array.isArray(payload.favourites)) setFavourites(sanitizeStringList(payload.favourites));
      if (Array.isArray(payload.duaFavourites)) setDuaFavourites(sanitizeStringList(payload.duaFavourites));
      if (Array.isArray(payload.collections)) setCollections(sanitizeCollections(payload.collections));
      if (payload.customGoals) setCustomGoals(sanitizeCustomGoals(payload.customGoals));
      if (payload.azkarProgress) setAzkarProgress(sanitizeAzkarProgress(payload.azkarProgress));
      if (payload.prayerSettings) setPrayerSettings(sanitizePrayerSettings(payload.prayerSettings));
      if (Array.isArray(payload.reminders)) setReminders(sanitizeReminders(payload.reminders));
      if (typeof payload.ramadanGoal === 'number') {
        setRamadanGoal(sanitizeRamadanGoal(payload.ramadanGoal));
      }
      if (payload.ramadanPreferences) {
        setRamadanPreferences(sanitizeRamadanPreferences(payload.ramadanPreferences));
      }
      setJustCompleted(false);
    },
    [customDhikr]
  );

  const executeConfirmedAction = useCallback(() => {
    if (!confirmAction) return;
    if (confirmAction.type === 'reset-counter') {
      setJustCompleted(false);
      setCounter((prev) => ({
        ...prev,
        count: 0,
        completedRounds: 0,
        sessionStartTime: null,
        lastSavedKey: null,
      }));
      notify('Current counter reset.', 'info');
    } else if (confirmAction.type === 'clear-history') {
      savedKeysRef.current.clear();
      setHistory([]);
      notify('History cleared.', 'info');
    } else if (confirmAction.type === 'reset-all') {
      clearAllAppData();
      savedKeysRef.current.clear();
      setCounter(DEFAULT_COUNTER);
      setSettings(DEFAULT_SETTINGS);
      setHistory([]);
      setDailyActivity({});
      setDhikrTotals({});
      setFavourites([]);
      setDuaFavourites([]);
      setCollections([]);
      setCustomDhikr([]);
      setCustomGoals({});
      setAzkarProgress({});
      setPrayerSettings(DEFAULT_PRAYER_SETTINGS);
      setReminders(DEFAULT_REMINDERS);
      setRamadanGoal(1000);
      setRamadanPreferences(DEFAULT_RAMADAN_PREFERENCES);
      setJustCompleted(false);
      notify('All local data has been reset.', 'info');
    }
    setConfirmAction(null);
  }, [confirmAction, notify]);

  const confirmCopy =
    confirmAction?.type === 'reset-counter'
      ? {
          title: 'Reset current counter?',
          description: `Reset ${selectedDhikr.name} back to 0. Your saved history and statistics remain intact.`,
          confirmLabel: 'Reset counter',
        }
      : confirmAction?.type === 'clear-history'
        ? {
            title: 'Clear all saved history?',
            description: 'Permanently delete every saved session from this browser.',
            confirmLabel: 'Clear history',
          }
        : confirmAction?.type === 'reset-all'
          ? {
              title: 'Reset all application data?',
              description: 'Wipe counts, sessions, collections, goals, reminders, and settings from this device.',
              confirmLabel: 'Reset everything',
            }
          : null;

  const updateSettings = (patch: Partial<AppSettings>) => setSettings((prev) => ({...prev, ...patch}));

  const handleSetVibration = useCallback(
    (enabled: boolean) => {
      if (enabled) {
        if (!isVibrationSupported()) {
          updateSettings({vibrationEnabled: false});
          notify('Vibration is not supported on this device or browser.', 'warning');
          return;
        }
        const fired = triggerTapVibration();
        updateSettings({vibrationEnabled: true});
        notify(
          fired
            ? 'Vibration Mode ON.'
            : 'Vibration enabled, but blocked by browser or device settings.',
          fired ? 'success' : 'warning'
        );
      } else {
        cancelVibration();
        updateSettings({vibrationEnabled: false});
        notify('Vibration Mode OFF.', 'info');
      }
    },
    [notify]
  );

  const handleRequestResetCounter = useCallback(() => {
    setConfirmAction({type: 'reset-counter'});
  }, []);

  const handleSelectTarget = useCallback(
    (target: number) => {
      setJustCompleted(false);
      setCounter((prev) => ({...prev, target}));
      notify(target === 0 ? 'Unlimited counting enabled.' : `Target set to ${target.toLocaleString()}.`, 'info');
    },
    [notify]
  );

  const handleToggleAutoCycle = useCallback(() => {
    setCounter((prev) => {
      notify(!prev.autoCycle ? 'Auto-cycle enabled.' : 'Auto-cycle disabled.', 'info');
      return {...prev, autoCycle: !prev.autoCycle};
    });
  }, [notify]);

  const handleSaveCurrentSession = useCallback(
    (manual = true) =>
      recordSession(counter, counter.target > 0 && counter.count >= counter.target, manual),
    [counter, recordSession]
  );

  const handleContinueAfterComplete = useCallback(() => setJustCompleted(false), []);

  const handleStartFreshRound = useCallback(() => {
    setJustCompleted(false);
    setCounter((prev) => ({...prev, count: 0, sessionStartTime: null, lastSavedKey: null}));
  }, []);

  const handleToggleSound = useCallback(
    () => setSettings((prev) => ({...prev, soundEnabled: !prev.soundEnabled})),
    []
  );

  const handleToggleVibration = useCallback(
    () => handleSetVibration(!settings.vibrationEnabled),
    [handleSetVibration, settings.vibrationEnabled]
  );

  const handleToggleWakeLock = useCallback(
    () => setSettings((prev) => ({...prev, wakeLockEnabled: !prev.wakeLockEnabled})),
    []
  );

  const handleCounterError = useCallback((msg: string) => notify(msg, 'warning'), [notify]);

  return (
    <>
      <SplashScreen />

      <AppShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        resolvedDark={resolvedDark}
        onToggleTheme={() =>
          updateSettings({
            theme: resolvedDark ? 'light' : 'dark',
            themePreset:
              resolvedDark && settings.themePreset === 'midnight-black'
                ? 'emerald-gold'
                : !resolvedDark && settings.themePreset === 'pearl-white'
                  ? 'emerald-gold'
                  : settings.themePreset,
          })
        }
        onEnterFocusMode={() => setFocusMode(true)}
        labels={labels.nav}
      >
        {activeSection === 'home' && (
          <HomeDashboard
            counter={counter}
            selectedDhikr={selectedDhikr}
            stats={stats}
            dailyGoal={settings.dailyGoal}
            prayerSettings={prayerSettings}
            azkarDoneToday={azkarDoneToday}
            azkarTotalToday={AZKAR_ITEMS.length}
            favouritesCount={favourites.length}
            labels={labels.hero}
            onNavigate={(s) => {
              setActiveSection(s);
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
          />
        )}

        {activeSection === 'tasbeeh' && (
          <TasbeehCounter
            counter={counter}
            dhikr={selectedDhikr}
            settings={settings}
            labels={labels.counter}
            isFavourite={favourites.includes(selectedDhikr.id)}
            justCompleted={justCompleted}
            wakeLockActive={wakeLockActive}
            onIncrement={handleIncrement}
            onUndo={handleUndo}
            onRequestReset={handleRequestResetCounter}
            onSelectTarget={handleSelectTarget}
            onToggleAutoCycle={handleToggleAutoCycle}
            onToggleFavourite={handleToggleFavourite}
            onSaveSession={handleSaveCurrentSession}
            onContinueAfterComplete={handleContinueAfterComplete}
            onStartFreshRound={handleStartFreshRound}
            onNextDhikr={handleNextDhikr}
            onEnterFocusMode={() => setFocusMode(true)}
            onToggleSound={handleToggleSound}
            onToggleVibration={handleToggleVibration}
            onToggleWakeLock={handleToggleWakeLock}
            onUpdateAudioVolume={(vol) => updateSettings({audioVolume: vol})}
            onToggleAudioRepeat={() => updateSettings({audioRepeat: !settings.audioRepeat})}
            onUpdateAudioVoice={(voice) => updateSettings({audioVoice: voice})}
            onUpdateAudioSpeed={(speed) => updateSettings({audioSpeed: speed})}
            onUpdateAudioReciterMode={(mode) => updateSettings({audioReciterMode: mode})}
            onError={handleCounterError}
            keyboardDisabled={focusMode || !!confirmAction}
          />
        )}

        {activeSection === 'dhikr' && (
          <DhikrCollection
            selectedDhikrId={counter.selectedDhikrId}
            dhikrTotals={dhikrTotals}
            favourites={favourites}
            customDhikr={customDhikr}
            showHindi={settings.showHindi}
            onSelectDhikr={handleSelectDhikr}
            onToggleFavourite={handleToggleFavourite}
            onAddCustomDhikr={(item) => {
              setCustomDhikr((prev) => [item, ...prev]);
              notify(`Added "${item.name}" to your library.`, 'success');
            }}
            onDeleteCustomDhikr={(id) => {
              setCustomDhikr((prev) => prev.filter((d) => d.id !== id));
              setFavourites((prev) => prev.filter((x) => x !== id));
              setCollections((prev) =>
                prev.map((c) => ({...c, dhikrIds: c.dhikrIds.filter((x) => x !== id)}))
              );
              setCustomGoals((prev) => {
                if (!(id in prev)) return prev;
                const next = {...prev};
                delete next[id];
                return next;
              });
              if (counter.selectedDhikrId === id) {
                setJustCompleted(false);
                setCounter(DEFAULT_COUNTER);
              }
              notify('Deleted custom Dhikr.', 'info');
            }}
          />
        )}

        {activeSection === 'azkar' && (
          <AzkarSection
            azkarProgress={azkarProgress}
            onIncrementItem={handleIncrementAzkar}
            onResetItem={(itemId) => {
              setAzkarProgress((prev) => ({
                ...prev,
                [todayKey]: {...(prev[todayKey] ?? {}), [itemId]: 0},
              }));
            }}
            onResetPeriod={(period) => {
              setAzkarProgress((prev) => {
                const next = {...(prev[todayKey] ?? {})};
                AZKAR_ITEMS.filter((i) => i.period === period).forEach((i) => {
                  next[i.id] = 0;
                });
                return {...prev, [todayKey]: next};
              });
              notify(`${period === 'morning' ? 'Morning' : 'Evening'} Azkar checklist reset.`, 'info');
            }}
          />
        )}

        {activeSection === 'dua' && (
          <DailyDuaSection
            duaFavourites={duaFavourites}
            showHindi={settings.showHindi}
            onToggleDuaFavourite={handleToggleDuaFavourite}
            onNotify={notify}
          />
        )}

        {activeSection === 'goals' && (
          <DailyGoalsSection
            stats={stats}
            dailyGoal={settings.dailyGoal}
            customGoals={customGoals}
            customDhikr={customDhikr}
            onUpdateDailyGoal={(g) => updateSettings({dailyGoal: g})}
            onUpdateCustomGoal={(id, target) => setCustomGoals((prev) => ({...prev, [id]: target}))}
            onSelectDhikr={handleSelectDhikr}
            onNotify={notify}
          />
        )}

        {activeSection === 'history' && (
          <HistorySection
            history={history}
            dailyActivity={dailyActivity}
            currentCount={counter.count}
            onSaveCurrent={() =>
              recordSession(counter, counter.target > 0 && counter.count >= counter.target, true)
            }
            onDeleteSession={(id) => {
              setHistory((prev) => prev.filter((s) => s.id !== id));
              notify('Session removed.', 'info');
            }}
            onRequestClearAll={() => setConfirmAction({type: 'clear-history'})}
            onGoToCounter={() => setActiveSection('tasbeeh')}
          />
        )}

        {activeSection === 'statistics' && (
          <StatisticsDashboard
            stats={stats}
            dailyGoal={settings.dailyGoal}
            history={history}
            onNotify={notify}
          />
        )}

        {activeSection === 'prayer' && (
          <PrayerTimesSection
            prayerSettings={prayerSettings}
            onUpdatePrayerSettings={(patch) => setPrayerSettings((prev) => ({...prev, ...patch}))}
            onNotify={notify}
          />
        )}

        {activeSection === 'ramadan' && (
          <RamadanSection
            todayCount={stats.todayCount}
            ramadanGoal={ramadanGoal}
            prayerSettings={prayerSettings}
            ramadanPreferences={ramadanPreferences}
            onUpdateRamadanGoal={setRamadanGoal}
            onUpdateRamadanPreferences={setRamadanPreferences}
            onSelectDhikr={handleSelectDhikr}
            onAddReminder={handleAddReminder}
            onNotify={notify}
          />
        )}

        {activeSection === 'favourites' && (
          <CollectionsSection
            favourites={favourites}
            collections={collections}
            customDhikr={customDhikr}
            customGoals={customGoals}
            onSelectDhikr={handleSelectDhikr}
            onToggleFavourite={handleToggleFavourite}
            onCreateCollection={(name, description, dhikrIds) => {
              setCollections((prev) => [
                ...prev,
                {
                  id: `col-${Date.now()}`,
                  name,
                  description,
                  dhikrIds,
                  createdAt: new Date().toISOString(),
                },
              ]);
              notify(`Created collection "${name}".`, 'success');
            }}
            onDeleteCollection={(id) => {
              setCollections((prev) => prev.filter((c) => c.id !== id));
              notify('Collection deleted.', 'info');
            }}
            onReorderCollection={(index, dir) => {
              setCollections((prev) => {
                const next = [...prev];
                const swap = dir === 'up' ? index - 1 : index + 1;
                if (swap < 0 || swap >= next.length) return prev;
                [next[index], next[swap]] = [next[swap], next[index]];
                return next;
              });
            }}
            onUpdateCollectionItems={(collectionId, dhikrIds) => {
              setCollections((prev) =>
                prev.map((c) => (c.id === collectionId ? {...c, dhikrIds} : c))
              );
            }}
            onUpdateCustomGoal={(id, target) => setCustomGoals((prev) => ({...prev, [id]: target}))}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsPage
            settings={settings}
            reminders={reminders}
            stats={stats}
            history={history}
            buildBackupPayload={buildBackupPayload}
            onImportBackup={handleImportBackup}
            onUpdateSettings={(patch) => {
              if (typeof patch.vibrationEnabled === 'boolean') {
                const {vibrationEnabled, ...rest} = patch;
                if (Object.keys(rest).length > 0) updateSettings(rest);
                if (vibrationEnabled !== settings.vibrationEnabled) {
                  handleSetVibration(vibrationEnabled);
                }
                return;
              }
              updateSettings(patch);
            }}
            onAddReminder={handleAddReminder}
            onToggleReminder={(id) =>
              setReminders((prev) =>
                prev.map((r) => (r.id === id ? {...r, enabled: !r.enabled} : r))
              )
            }
            onDeleteReminder={(id) => setReminders((prev) => prev.filter((r) => r.id !== id))}
            onRequestResetCounter={() => setConfirmAction({type: 'reset-counter'})}
            onRequestResetAllData={() => setConfirmAction({type: 'reset-all'})}
            onNotify={notify}
          />
        )}

        {activeSection === 'about' && <AboutSection />}

        <Footer
          onNavigate={(s) => {
            setActiveSection(s);
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
        />
      </AppShell>

      <FocusModeOverlay
        open={focusMode}
        counter={counter}
        dhikr={selectedDhikr}
        settings={settings}
        labels={labels.counter}
        justCompleted={justCompleted}
        wakeLockActive={wakeLockActive}
        modalOpen={!!confirmAction}
        onExit={() => setFocusMode(false)}
        onIncrement={handleIncrement}
        onUndo={handleUndo}
        onRequestReset={handleRequestResetCounter}
        onSelectTarget={handleSelectTarget}
        onToggleAutoCycle={handleToggleAutoCycle}
        onSaveSession={handleSaveCurrentSession}
        onContinueAfterComplete={handleContinueAfterComplete}
        onStartFreshRound={handleStartFreshRound}
        onNextDhikr={handleNextDhikr}
        onToggleSound={handleToggleSound}
        onToggleVibration={handleToggleVibration}
        onToggleWakeLock={handleToggleWakeLock}
        onError={handleCounterError}
      />

      {confirmCopy && (
        <ConfirmModal
          open={!!confirmAction}
          title={confirmCopy.title}
          description={confirmCopy.description}
          confirmLabel={confirmCopy.confirmLabel}
          destructive
          onConfirm={executeConfirmedAction}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      <OfflineBanner />
      <ToastContainer toasts={toasts} />
    </>
  );
}
