import React, {useEffect, useState} from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CircleDot,
  Clock,
  Heart,
  Home,
  Info,
  Maximize2,
  Menu,
  Moon,
  MoonStar,
  Settings,
  Sun,
  Sunrise,
  Target,
  X,
} from 'lucide-react';
import {UILabels} from '../data/dhikr';
import {SectionId} from '../types/tasbeeh';
import {BrandLogo} from './BrandLogo';

interface AppShellProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  resolvedDark: boolean;
  onToggleTheme: () => void;
  onEnterFocusMode: () => void;
  labels: UILabels['nav'];
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  resolvedDark,
  onToggleTheme,
  onEnterFocusMode,
  labels,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const navItems: Array<{id: SectionId; label: string; Icon: React.FC<{className?: string}>}> = [
    {id: 'home', label: labels.home, Icon: Home},
    {id: 'tasbeeh', label: labels.tasbeeh, Icon: CircleDot},
    {id: 'dhikr', label: labels.dhikr, Icon: BookOpen},
    {id: 'azkar', label: labels.azkar, Icon: Sunrise},
    {id: 'dua', label: labels.dua, Icon: BookOpen},
    {id: 'goals', label: labels.goals, Icon: Target},
    {id: 'history', label: labels.history, Icon: Calendar},
    {id: 'statistics', label: labels.statistics, Icon: BarChart3},
    {id: 'prayer', label: labels.prayer, Icon: Clock},
    {id: 'ramadan', label: labels.ramadan, Icon: MoonStar},
    {id: 'favourites', label: labels.favourites, Icon: Heart},
    {id: 'settings', label: labels.settings, Icon: Settings},
    {id: 'about', label: labels.about, Icon: Info},
  ];

  const activeLabel = navItems.find((n) => n.id === activeSection)?.label ?? 'Tasbeeh Counter';

  const handleSelect = (id: SectionId) => {
    setDrawerOpen(false);
    onNavigate(id);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="app-canvas flex min-h-screen">
      {/* Desktop Persistent Sidebar */}
      <aside className="glass-nav sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#064E3B]/10 px-5 dark:border-[#D8B66A]/12">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <BrandLogo size="xs" priority />
            <span className="font-display text-xl font-bold tracking-tight text-[#0D1F18] dark:text-[#F5F5F0] whitespace-nowrap">
              Tasbeeh Counter
            </span>
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {navItems.map(({id, label, Icon}) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#064E3B] text-[#F5F5F0] shadow-sm dark:bg-[#D8B66A]/18 dark:text-[#D8B66A]'
                    : 'text-[#3A5248] hover:bg-[#064E3B]/7 hover:text-[#064E3B] dark:text-[#B5C4BD] dark:hover:bg-[#D8B66A]/10 dark:hover:text-[#F5F5F0]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#064E3B]/10 px-4 py-3 text-[11px] text-[#587066] dark:border-[#D8B66A]/12 dark:text-[#8FA39A]">
          Your Daily Dhikr Companion.
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Utility Header */}
        <header className="glass-nav sticky top-0 z-30 border-b pt-safe">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:h-16 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSelect('home')}
                className="flex shrink-0 items-center gap-2 lg:hidden"
                aria-label="Tasbeeh Counter Home"
              >
                <BrandLogo size="xs" priority />
              </button>
              <span className="truncate font-display text-xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                {activeLabel}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onEnterFocusMode}
                title="Open Focus Mode"
                aria-label="Open Focus Mode"
                className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[#A88B4A]/35 px-3 text-xs font-medium text-[#7F6020] whitespace-nowrap transition-colors hover:bg-[#D8B66A]/15 sm:inline-flex dark:text-[#D8B66A]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Focus</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={resolvedDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#3A5248] hover:bg-[#064E3B]/8 dark:text-[#D8B66A] dark:hover:bg-[#D8B66A]/10"
              >
                {resolvedDark ? <Sun className="h-[19px] w-[19px]" /> : <Moon className="h-[19px] w-[19px]" />}
              </button>
              <button
                type="button"
                onClick={() => handleSelect('settings')}
                aria-label="Open settings"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#3A5248] hover:bg-[#064E3B]/8 dark:text-[#C6D1CC] dark:hover:bg-[#D8B66A]/10"
              >
                <Settings className="h-[19px] w-[19px]" />
              </button>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="section-pad flex-1 px-4 pb-24 sm:px-6 lg:px-8 lg:pb-12">
          <div className="animate-fade-slide-up" key={activeSection}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (56px height, keeps sticky total under 15% cap) */}
      <nav
        className="glass-nav fixed bottom-0 left-0 right-0 z-30 border-t pb-safe lg:hidden"
        aria-label="Mobile bottom navigation"
      >
        <div className="grid h-14 grid-cols-5 items-center px-1">
          {(
            [
              {id: 'home', label: 'Home', Icon: Home},
              {id: 'tasbeeh', label: 'Tasbeeh', Icon: CircleDot},
              {id: 'dhikr', label: 'Library', Icon: BookOpen},
              {id: 'azkar', label: 'Azkar', Icon: Sunrise},
            ] as Array<{id: SectionId; label: string; Icon: React.FC<{className?: string}>}>
          ).map(({id, label, Icon}) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 ${
                  active ? 'text-[#064E3B] dark:text-[#D8B66A]' : 'text-[#587066] dark:text-[#8FA39A]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="text-[10px] font-medium leading-none">{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#587066] dark:text-[#8FA39A]"
            aria-label="Open all sections menu"
          >
            <Menu className="h-[19px] w-[19px]" />
            <span className="text-[10px] font-medium leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More Sections" Sheet */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All sections"
        >
          <div
            className="animate-fade-slide-up max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-[#D8B66A]/22 bg-[#F5F5F0] p-5 pb-safe dark:bg-[#0B1410]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="xs" />
                <span className="font-display text-xl font-bold text-[#0D1F18] dark:text-[#F5F5F0]">
                  Tasbeeh Counter
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#3A5248] dark:text-[#C6D1CC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {navItems.map(({id, label, Icon}) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium ${
                      active
                        ? 'border-[#A88B4A] bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A]/18 dark:text-[#D8B66A]'
                        : 'border-[#064E3B]/12 bg-white/60 text-[#0D1F18] dark:border-[#D8B66A]/14 dark:bg-[#080D0B]/45 dark:text-[#F5F5F0]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
