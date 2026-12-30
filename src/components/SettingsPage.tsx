import React, {useEffect, useRef, useState} from 'react';
import {
  Bell,
  Download,
  FileText,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {
  AnimationIntensity,
  AppSettings,
  ArabicFontChoice,
  BackupPayload,
  ComputedStats,
  LanguageMode,
  LayoutDensity,
  ReminderItem,
  SavedSession,
  ThemeMode,
  ThemePreset,
} from '../types/tasbeeh';
import {exportHistoryPdf, exportJsonBackup, exportStatsCsv, parseAndValidateBackup} from '../utils/export';
import {isVibrationSupported} from '../utils/feedback';
import {isValidTarget} from '../utils/storage';

interface SettingsPageProps {
  settings: AppSettings;
  reminders: ReminderItem[];
  stats: ComputedStats;
  history: SavedSession[];
  buildBackupPayload: () => BackupPayload;
  onImportBackup: (payload: BackupPayload) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddReminder: (label: string, time: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onRequestResetCounter: () => void;
  onRequestResetAllData: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const THEME_PRESETS: Array<{id: ThemePreset; label: string; swatch: string}> = [
  {id: 'emerald-gold', label: 'Emerald Gold', swatch: '#064E3B'},
  {id: 'midnight-black', label: 'Midnight Black', swatch: '#0A0A0D'},
  {id: 'pearl-white', label: 'Pearl White', swatch: '#F5F4EF'},
  {id: 'royal-green', label: 'Royal Green', swatch: '#094031'},
  {id: 'liquid-glass', label: 'Liquid Glass', swatch: '#24463F'},
];

const ACCENT_SWATCHES = ['#D8B66A', '#10B981', '#C8A97E', '#38BDF8', '#E5B970'];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  reminders,
  stats,
  history,
  buildBackupPayload,
  onImportBackup,
  onUpdateSettings,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onRequestResetCounter,
  onRequestResetAllData,
  onNotify,
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [goalDraft, setGoalDraft] = useState(String(settings.dailyGoal));
  const [remLabel, setRemLabel] = useState('');
  const [remTime, setRemTime] = useState('07:00');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const vibrationAvailable = isVibrationSupported();

  useEffect(() => {
    setGoalDraft(String(settings.dailyGoal));
  }, [settings.dailyGoal]);

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      onNotify('Browser notifications are not supported on this device.', 'warning');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      onNotify(
        result === 'granted'
          ? 'Notifications enabled for your reminders.'
          : 'Notification permission was not granted.',
        result === 'granted' ? 'success' : 'info'
      );
    } catch {
      onNotify('Unable to request notification permission.', 'warning');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const validated = parseAndValidateBackup(text);
      onImportBackup(validated);
      onNotify('Backup restored successfully.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid backup file.', 'warning');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
          Settings &amp; Appearance
        </h1>
        <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
          Personalize themes, Arabic typography, feedback, reminders, backups, and privacy controls.
        </p>
      </div>

      {/* 5 Premium Themes & Appearance */}
      <section className="glass-surface rounded-[24px] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Themes &amp; Color Mode
        </h2>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {THEME_PRESETS.map((t) => {
            const active = settings.themePreset === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({themePreset: t.id})}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors ${
                  active
                    ? 'border-[#A88B4A] bg-[#D8B66A]/15'
                    : 'border-[#064E3B]/14 hover:border-[#A88B4A]/45 dark:border-[#D8B66A]/15'
                }`}
              >
                <span
                  className="h-7 w-7 rounded-full border border-black/15"
                  style={{backgroundColor: t.swatch}}
                />
                <span className="text-xs font-medium text-[#0D1F18] dark:text-[#F5F5F0]">
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">Base Mode</p>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#064E3B]/7 p-1.5 dark:bg-[#080D0B]/70">
              {(
                [
                  {v: 'dark', l: 'Dark', I: Moon},
                  {v: 'light', l: 'Light', I: Sun},
                  {v: 'system', l: 'System', I: Monitor},
                ] as Array<{v: ThemeMode; l: string; I: React.FC<{className?: string}>}>
              ).map(({v, l, I}) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onUpdateSettings({theme: v})}
                  className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl text-xs font-medium ${
                    settings.theme === v
                      ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                      : 'text-[#3A5248] dark:text-[#C6D1CC]'
                  }`}
                >
                  <I className="h-3.5 w-3.5" />
                  <span>{l}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Accent Color
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onUpdateSettings({accentColor: hex})}
                  aria-label={`Select accent color ${hex}`}
                  className={`h-9 w-9 rounded-full border-2 transition-transform ${
                    settings.accentColor === hex
                      ? 'scale-110 border-[#0D1F18] dark:border-[#F5F5F0]'
                      : 'border-transparent'
                  }`}
                  style={{backgroundColor: hex}}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="arabic-font-select" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Arabic font
            </label>
            <select
              id="arabic-font-select"
              value={settings.arabicFont}
              onChange={(e) => onUpdateSettings({arabicFont: e.target.value as ArabicFontChoice})}
              className="min-h-[42px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            >
              <option value="amiri">Amiri (Classic Naskh)</option>
              <option value="scheherazade">Scheherazade New</option>
              <option value="noto-naskh">Noto Naskh Arabic</option>
            </select>
          </div>

          <div>
            <label htmlFor="motion-select" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Animation intensity
            </label>
            <select
              id="motion-select"
              value={settings.animationIntensity}
              onChange={(e) =>
                onUpdateSettings({
                  animationIntensity: e.target.value as AnimationIntensity,
                  animationsEnabled: e.target.value !== 'off',
                })
              }
              className="min-h-[42px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            >
              <option value="full">Full</option>
              <option value="subtle">Subtle</option>
              <option value="off">Reduced / Off</option>
            </select>
          </div>

          <div>
            <label htmlFor="density-select" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Layout spacing
            </label>
            <select
              id="density-select"
              value={settings.layoutDensity}
              onChange={(e) => onUpdateSettings({layoutDensity: e.target.value as LayoutDensity})}
              className="min-h-[42px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section className="glass-surface rounded-[24px] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Counter &amp; Language Preferences
        </h2>

        <ToggleRow
          label="Show Hindi translations"
          description="Display Hindi meaning beneath English in Counter, Library & Dua"
          checked={settings.showHindi}
          onChange={(v) => onUpdateSettings({showHindi: v})}
        />
        <ToggleRow
          label="Click sound feedback"
          description="Gentle synthesized wood bead click & completion chime"
          checked={settings.soundEnabled}
          onChange={(v) => onUpdateSettings({soundEnabled: v})}
        />
        <ToggleRow
          label="Haptic vibration"
          description={
            vibrationAvailable
              ? 'Tactile vibration pulse on every count (Android & supported devices)'
              : 'Not supported on this device or browser'
          }
          checked={settings.vibrationEnabled && vibrationAvailable}
          disabled={!vibrationAvailable}
          onChange={(v) => onUpdateSettings({vibrationEnabled: v})}
        />
        <ToggleRow
          label="Auto-save completed rounds"
          description="Save finished sessions automatically to History"
          checked={settings.autoSaveCompleted}
          onChange={(v) => onUpdateSettings({autoSaveCompleted: v})}
        />
        <ToggleRow
          label="Screen Wake Lock"
          description="Prevent display from dimming while counting (where supported)"
          checked={settings.wakeLockEnabled}
          onChange={(v) => onUpdateSettings({wakeLockEnabled: v})}
        />

        <div className="grid gap-4 border-t border-[#064E3B]/10 pt-4 sm:grid-cols-2 dark:border-[#D8B66A]/12">
          <div>
            <p className="mb-1.5 text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Navigation label style
            </p>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#064E3B]/7 p-1 dark:bg-[#080D0B]/70">
              {(['en', 'ar', 'translit'] as LanguageMode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({language: lang})}
                  className={`min-h-[38px] rounded-xl text-xs font-medium ${
                    settings.language === lang
                      ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                      : 'text-[#3A5248] dark:text-[#C6D1CC]'
                  }`}
                >
                  {lang === 'en' ? 'English' : lang === 'ar' ? 'العربية' : 'Translit'}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = Number(goalDraft.trim());
              if (!Number.isFinite(num) || !isValidTarget(Math.floor(num))) {
                onNotify('Enter a whole number between 1 and 99,999.', 'warning');
                return;
              }
              onUpdateSettings({dailyGoal: Math.floor(num)});
              onNotify(`Daily goal updated to ${Math.floor(num).toLocaleString()}.`, 'success');
            }}
          >
            <label htmlFor="settings-goal" className="mb-1.5 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Daily goal target
            </label>
            <div className="flex gap-2">
              <input
                id="settings-goal"
                type="number"
                min={1}
                max={99999}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="min-h-[42px] flex-1 rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
              <button type="submit" className="btn-gold-metallic min-h-[42px] rounded-xl px-4 text-xs font-semibold">
                Save
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Smart Reminders */}
      <section className="glass-surface rounded-[24px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
              <Bell className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" />
              <span>Smart Reminders</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#587066] dark:text-[#8FA39A]">
              Notifications are sent only with your explicit browser permission ({notifPermission}).
            </p>
          </div>
          {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={handleRequestNotifications}
              className="btn-gold-metallic min-h-[40px] rounded-xl px-4 text-xs font-semibold whitespace-nowrap"
            >
              Allow notifications
            </button>
          )}
        </div>

        <ul className="divide-y divide-[#064E3B]/10 dark:divide-[#D8B66A]/12">
          {reminders.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-[#0D1F18] dark:text-[#F5F5F0]">{r.label}</p>
                <p className="text-xs tabular-nums text-[#587066] dark:text-[#8FA39A]">{r.time}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={r.enabled}
                  aria-label={`Toggle ${r.label} reminder`}
                  onClick={() => onToggleReminder(r.id)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    r.enabled ? 'bg-[#064E3B] dark:bg-[#D8B66A]' : 'bg-[#064E3B]/18 dark:bg-[#F5F5F0]/18'
                  }`}
                >
                  <span
                    className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                      r.enabled ? 'translate-x-5 dark:bg-[#080D0B]' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReminder(r.id)}
                  aria-label={`Delete ${r.label} reminder`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#587066] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!remLabel.trim()) return;
            onAddReminder(remLabel.trim(), remTime);
            setRemLabel('');
          }}
          className="flex flex-wrap items-center gap-2 pt-2"
        >
          <input
            type="text"
            value={remLabel}
            onChange={(e) => setRemLabel(e.target.value)}
            placeholder="Custom reminder label..."
            aria-label="Custom reminder label"
            className="min-h-[42px] flex-1 min-w-[160px] rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
          />
          <input
            type="time"
            value={remTime}
            onChange={(e) => setRemTime(e.target.value)}
            aria-label="Custom reminder time"
            className="min-h-[42px] rounded-xl border border-[#064E3B]/20 bg-white px-3 text-sm tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
          />
          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#A88B4A]/45 px-4 text-xs font-semibold text-[#064E3B] dark:text-[#D8B66A]"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Export, Backup & Import */}
      <section className="glass-surface rounded-[24px] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Export &amp; Backup
        </h2>
        <p className="text-xs text-[#587066] dark:text-[#8FA39A]">
          Back up all your sessions, custom collections, and settings locally, or export reports.
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportJsonBackup(buildBackupPayload());
              onNotify('JSON backup downloaded.', 'success');
            }}
            className="btn-gold-metallic inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>Export JSON backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#064E3B]/18 px-4 text-xs font-medium text-[#0D1F18] dark:border-[#D8B66A]/22 dark:text-[#F5F5F0]"
          >
            <Upload className="h-4 w-4" />
            <span>Import JSON backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              exportHistoryPdf(stats, history);
              onNotify('PDF report downloaded.', 'success');
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#064E3B]/18 px-4 text-xs font-medium text-[#0D1F18] dark:border-[#D8B66A]/22 dark:text-[#F5F5F0]"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportStatsCsv(stats, history);
              onNotify('CSV report downloaded.', 'success');
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#064E3B]/18 px-4 text-xs font-medium text-[#0D1F18] dark:border-[#D8B66A]/22 dark:text-[#F5F5F0]"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      {/* Install PWA */}
      {!isInstalled && (isInstallable || isIOS) && (
        <section className="glass-surface rounded-[24px] p-6">
          <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            Install Application
          </h2>
          <p className="mt-1 text-xs text-[#587066] dark:text-[#8FA39A]">
            Install Tasbeeh Counter on your device for instant full-screen offline use.
          </p>
          {isInstallable ? (
            <button
              type="button"
              onClick={async () => {
                const ok = await install();
                if (ok) onNotify('Tasbeeh Counter installed.', 'success');
              }}
              className="btn-gold-metallic mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Install App</span>
            </button>
          ) : (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowIOSGuide((v) => !v)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#A88B4A]/45 px-4 text-xs font-semibold text-[#7F6020] dark:text-[#D8B66A]"
              >
                <Download className="h-4 w-4" />
                <span>Add to iPhone / iPad Home Screen</span>
              </button>
              {showIOSGuide && (
                <p className="mt-2 rounded-xl bg-[#064E3B]/6 p-3 text-xs text-[#3A5248] dark:bg-[#D8B66A]/10 dark:text-[#C6D1CC]">
                  Tap the Safari <strong>Share</strong> button and choose{' '}
                  <strong>Add to Home Screen</strong>.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Privacy & Data Reset */}
      <section className="glass-surface rounded-[24px] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Privacy &amp; Data Reset
        </h2>
        <p className="text-xs leading-relaxed text-[#587066] dark:text-[#8FA39A]">
          No account registration, no analytics trackers, no ads, and no cloud uploads. Your Dhikr
          history, favourites, collections, and location preferences remain strictly on this device.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onRequestResetCounter}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#064E3B]/18 px-4 text-xs font-medium text-[#0D1F18] dark:border-[#D8B66A]/22 dark:text-[#F5F5F0]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset current counter</span>
          </button>
          <button
            type="button"
            onClick={onRequestResetAllData}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-500/35 px-4 text-xs font-medium text-red-700 hover:bg-red-500/10 dark:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Reset all application data</span>
          </button>
        </div>
      </section>
    </div>
  );
};

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  disabled = false,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-sm font-medium text-[#0D1F18] dark:text-[#F5F5F0]">{label}</p>
      <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-45 ${
        checked ? 'bg-[#064E3B] dark:bg-[#D8B66A]' : 'bg-[#064E3B]/18 dark:bg-[#F5F5F0]/18'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5 dark:bg-[#080D0B]' : ''
        }`}
      />
    </button>
  </div>
);
