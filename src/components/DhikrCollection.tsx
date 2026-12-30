import React, {useMemo, useState} from 'react';
import {Check, Heart, Plus, Search, Trash2, X} from 'lucide-react';
import {DHIKR_CATEGORIES, DHIKR_COLLECTION} from '../data/dhikr';
import {DhikrCategory, DhikrItem} from '../types/tasbeeh';
import {isValidTarget} from '../utils/storage';

interface DhikrCollectionProps {
  selectedDhikrId: string;
  dhikrTotals: Record<string, number>;
  favourites: string[];
  customDhikr: DhikrItem[];
  showHindi: boolean;
  onSelectDhikr: (dhikr: DhikrItem) => void;
  onToggleFavourite: (id: string) => void;
  onAddCustomDhikr: (item: DhikrItem) => void;
  onDeleteCustomDhikr: (id: string) => void;
}

export const DhikrCollection: React.FC<DhikrCollectionProps> = ({
  selectedDhikrId,
  dhikrTotals,
  favourites,
  customDhikr,
  showHindi,
  onSelectDhikr,
  onToggleFavourite,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
}) => {
  const [category, setCategory] = useState<'All' | 'Custom' | DhikrCategory>('All');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftArabic, setDraftArabic] = useState('');
  const [draftMeaning, setDraftMeaning] = useState('');
  const [draftTarget, setDraftTarget] = useState('33');
  const [formError, setFormError] = useState<string | null>(null);

  const allItems = useMemo(() => [...DHIKR_COLLECTION, ...customDhikr], [customDhikr]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (category === 'Custom' && !item.isCustom) return false;
      if (category !== 'All' && category !== 'Custom' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.arabic.includes(q) ||
        item.reference.toLowerCase().includes(q)
      );
    });
  }, [allItems, category, query]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftArabic.trim()) {
      setFormError('Please enter both a name/transliteration and Arabic text.');
      return;
    }
    const trimmedTarget = draftTarget.trim();
    const targetNum = Number(trimmedTarget);
    if (!/^\d+$/.test(trimmedTarget) || !isValidTarget(targetNum)) {
      setFormError('Default target must be a whole number between 1 and 99,999.');
      return;
    }
    const newItem: DhikrItem = {
      id: `custom-${Date.now()}`,
      name: draftName.trim(),
      arabic: draftArabic.trim(),
      meaning: draftMeaning.trim() || 'Personal remembrance entry.',
      hindi: '',
      defaultTarget: targetNum,
      recommendedLabel: `Custom target ${targetNum}`,
      category: 'General Dhikr',
      reference: 'Personal entry',
      virtue: 'Added by you to your local library.',
      isCustom: true,
    };
    onAddCustomDhikr(newItem);
    setDraftName('');
    setDraftArabic('');
    setDraftMeaning('');
    setDraftTarget('33');
    setFormError(null);
    setAdding(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Complete Dhikr Library
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            Authentic remembrances with verified primary references, Arabic script, English, and
            optional Hindi translations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="btn-gold-metallic inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap sm:self-auto"
        >
          {adding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{adding ? 'Close form' : 'Add custom Dhikr'}</span>
        </button>
      </div>

      {/* Add Custom Dhikr Form */}
      {adding && (
        <form onSubmit={handleCreate} className="glass-surface animate-fade-slide-up rounded-[24px] p-6">
          <h2 className="text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            New Personal Dhikr
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-dhikr-name" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Name / Transliteration
              </label>
              <input
                id="custom-dhikr-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="e.g., Ya Hayyu Ya Qayyum"
                className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
            <div>
              <label htmlFor="custom-dhikr-arabic" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Arabic Text
              </label>
              <input
                id="custom-dhikr-arabic"
                type="text"
                dir="rtl"
                value={draftArabic}
                onChange={(e) => setDraftArabic(e.target.value)}
                placeholder="يَا حَيُّ يَا قَيُّومُ"
                className="arabic-text min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-lg text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
            <div>
              <label htmlFor="custom-dhikr-meaning" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Meaning (optional)
              </label>
              <input
                id="custom-dhikr-meaning"
                type="text"
                value={draftMeaning}
                onChange={(e) => setDraftMeaning(e.target.value)}
                placeholder="O Ever-Living, O Sustainer"
                className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
            <div>
              <label htmlFor="custom-dhikr-target" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Default target
              </label>
              <input
                id="custom-dhikr-target"
                type="number"
                min={1}
                max={99999}
                value={draftTarget}
                onChange={(e) => {
                  setDraftTarget(e.target.value);
                  setFormError(null);
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
          </div>
          {formError && <p className="mt-3 text-xs text-red-700 dark:text-red-300">{formError}</p>}
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-gold-metallic min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold">
              Save to Library
            </button>
          </div>
        </form>
      )}

      {/* Search + Category Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#587066] dark:text-[#8FA39A]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Arabic, English, or reference..."
            className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/18 bg-white/80 pl-10 pr-4 text-sm text-[#0D1F18] focus:border-[#A88B4A] focus:outline-none dark:border-[#D8B66A]/20 dark:bg-[#080D0B]/70 dark:text-[#F5F5F0]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...DHIKR_CATEGORIES, 'Custom'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                    : 'bg-[#064E3B]/6 text-[#3A5248] hover:text-[#064E3B] dark:bg-[#123A2D]/40 dark:text-[#C6D1CC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="glass-surface rounded-[24px] p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            No matching Dhikr found
          </p>
          <p className="mt-1 text-sm text-[#587066] dark:text-[#8FA39A]">
            Try clearing your search term or selecting All categories.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const isSelected = item.id === selectedDhikrId;
            const isFav = favourites.includes(item.id);
            const recorded = dhikrTotals[item.id] ?? 0;

            return (
              <article
                key={item.id}
                className={`glass-surface flex flex-col justify-between rounded-[24px] p-6 transition-all ${
                  isSelected ? 'border-[#A88B4A]/70 shadow-[0_14px_40px_-16px_rgba(168,139,74,0.3)]' : 'hover:border-[#A88B4A]/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-[#587066] tabular-nums dark:text-[#8FA39A]">
                      {item.category} · {recorded.toLocaleString()} counted
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(item.id)}
                        aria-label={isFav ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
                        aria-pressed={isFav}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                          isFav
                            ? 'text-[#B48F40] dark:text-[#D8B66A]'
                            : 'text-[#587066] hover:text-[#B48F40] dark:text-[#8FA39A]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomDhikr(item.id)}
                          aria-label={`Delete custom Dhikr ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#587066] hover:text-red-600 dark:text-[#8FA39A] dark:hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="arabic-text mt-3 text-right text-2xl text-[#064E3B] sm:text-[26px] dark:text-[#D8B66A]" lang="ar">
                    {item.arabic}
                  </p>

                  <h3 className="mt-4 text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#3A5248] dark:text-[#C6D1CC]">{item.meaning}</p>
                  {showHindi && item.hindi && (
                    <p className="mt-1.5 text-xs text-[#587066] dark:text-[#9FB0A8]">{item.hindi}</p>
                  )}

                  <p className="mt-3 text-xs text-[#587066] dark:text-[#8FA39A]">
                    {item.recommendedLabel}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-medium text-[#3A5248] dark:text-[#C6D1CC]">{item.reference}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDhikr(item)}
                  className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'btn-gold-metallic'
                      : 'border border-[#064E3B]/18 bg-[#064E3B]/6 text-[#064E3B] hover:bg-[#064E3B] hover:text-[#F5F5F0] dark:border-[#D8B66A]/25 dark:bg-[#D8B66A]/10 dark:text-[#F5F5F0] dark:hover:bg-[#D8B66A] dark:hover:text-[#071610]'
                  }`}
                >
                  {isSelected && <Check className="h-4 w-4" />}
                  <span>{isSelected ? 'Counting Now' : 'Start Counting'}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
