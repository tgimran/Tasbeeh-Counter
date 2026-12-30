import React, {useEffect, useState} from 'react';
import {ArrowDown, ArrowUp, Heart, Play, Plus, Trash2, X} from 'lucide-react';
import {DHIKR_COLLECTION, getDhikrById} from '../data/dhikr';
import {CustomCollection, DhikrItem} from '../types/tasbeeh';
import {isValidTarget} from '../utils/storage';

interface CollectionsSectionProps {
  favourites: string[];
  collections: CustomCollection[];
  customDhikr: DhikrItem[];
  customGoals: Record<string, number>;
  onSelectDhikr: (dhikr: DhikrItem, targetOverride?: number) => void;
  onToggleFavourite: (id: string) => void;
  onCreateCollection: (name: string, description: string, dhikrIds: string[]) => void;
  onDeleteCollection: (id: string) => void;
  onReorderCollection: (index: number, direction: 'up' | 'down') => void;
  onUpdateCollectionItems: (collectionId: string, dhikrIds: string[]) => void;
  onUpdateCustomGoal: (dhikrId: string, target: number) => void;
}

export const CollectionsSection: React.FC<CollectionsSectionProps> = ({
  favourites,
  collections,
  customDhikr,
  customGoals,
  onSelectDhikr,
  onToggleFavourite,
  onCreateCollection,
  onDeleteCollection,
  onReorderCollection,
  onUpdateCollectionItems,
  onUpdateCustomGoal,
}) => {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [pickedIds, setPickedIds] = useState<string[]>(['subhanallah', 'alhamdulillah', 'allahu-akbar']);

  const allItems = [...DHIKR_COLLECTION, ...customDhikr];
  const favItems = favourites.map((id) => getDhikrById(id, customDhikr));

  const togglePick = (id: string) => {
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateCollection(name.trim(), desc.trim(), pickedIds);
    setName('');
    setDesc('');
    setCreating(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
            Favourites &amp; Collections
          </h1>
          <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
            Save favourite Dhikr, create custom counting collections, reorder them, and set personal
            targets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="btn-gold-metallic inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap sm:self-auto"
        >
          {creating ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{creating ? 'Cancel' : 'New collection'}</span>
        </button>
      </div>

      {/* Create Collection Form */}
      {creating && (
        <form onSubmit={handleCreate} className="glass-surface animate-fade-slide-up rounded-[24px] p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="collection-name-input" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Collection name
              </label>
              <input
                id="collection-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., After Fajr Routine"
                className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
            <div>
              <label htmlFor="collection-desc-input" className="mb-1 block text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
                Short note (optional)
              </label>
              <input
                id="collection-desc-input"
                type="text"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Quiet daily remembrance sequence"
                className="min-h-[44px] w-full rounded-xl border border-[#064E3B]/20 bg-white px-3.5 text-sm text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#3A5248] dark:text-[#C6D1CC]">
              Include Dhikr items ({pickedIds.length} selected)
            </p>
            <div className="flex flex-wrap gap-2">
              {allItems.map((item) => {
                const selected = pickedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => togglePick(item.id)}
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#A88B4A] bg-[#D8B66A]/20 text-[#6F5219] dark:text-[#F0D99C]'
                        : 'border-[#064E3B]/15 text-[#3A5248] dark:border-[#D8B66A]/18 dark:text-[#C6D1CC]'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-gold-metallic min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold">
              Create collection
            </button>
          </div>
        </form>
      )}

      {/* Favourites Section */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Favourites ({favItems.length})
        </h2>
        {favItems.length === 0 ? (
          <div className="glass-surface rounded-[22px] p-8 text-center text-sm text-[#587066] dark:text-[#8FA39A]">
            No favourite Dhikr saved yet. Tap the heart icon on any entry in the Dhikr Library or
            Tasbeeh Counter.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favItems.map((item) => {
              const target = customGoals[item.id] ?? item.defaultTarget;
              return (
                <article key={item.id} className="glass-surface flex flex-col justify-between rounded-[22px] p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(item.id)}
                        aria-label={`Remove ${item.name} from favourites`}
                        className="text-[#B48F40] dark:text-[#D8B66A]"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </button>
                    </div>
                    <p className="arabic-text mt-2 text-right text-xl text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                      {item.arabic}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#587066] dark:text-[#8FA39A]">
                      <span>Personal target</span>
                      <CollectionTargetInput
                        value={target}
                        ariaLabel={`Target for ${item.name}`}
                        onCommit={(v) => onUpdateCustomGoal(item.id, v)}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectDhikr(item, target)}
                    className="btn-gold-metallic mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Resume counting</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Personal Collections */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
          Personal Collections ({collections.length})
        </h2>
        {collections.length === 0 ? (
          <div className="glass-surface rounded-[22px] p-8 text-center text-sm text-[#587066] dark:text-[#8FA39A]">
            Create a personal collection above to group your preferred morning, evening, or post-Salah
            remembrances.
          </div>
        ) : (
          <div className="space-y-4">
            {collections.map((col, idx) => (
              <div key={col.id} className="glass-surface rounded-[24px] p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                      {col.name}
                    </h3>
                    {col.description && (
                      <p className="mt-0.5 text-xs text-[#587066] dark:text-[#8FA39A]">
                        {col.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onReorderCollection(idx, 'up')}
                      aria-label={`Move ${col.name} up`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#064E3B]/15 text-[#3A5248] disabled:opacity-30 dark:border-[#D8B66A]/20 dark:text-[#C6D1CC]"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === collections.length - 1}
                      onClick={() => onReorderCollection(idx, 'down')}
                      aria-label={`Move ${col.name} down`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#064E3B]/15 text-[#3A5248] disabled:opacity-30 dark:border-[#D8B66A]/20 dark:text-[#C6D1CC]"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCollection(col.id)}
                      aria-label={`Delete ${col.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#587066] hover:text-red-600 dark:text-[#8FA39A] dark:hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {col.dhikrIds.length === 0 ? (
                    <p className="text-xs text-[#587066] dark:text-[#8FA39A]">No items yet.</p>
                  ) : (
                    col.dhikrIds.map((id) => {
                      const item = getDhikrById(id, customDhikr);
                      return (
                        <div
                          key={id}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#064E3B]/15 bg-white/60 pl-3 pr-1.5 py-1.5 text-xs dark:border-[#D8B66A]/20 dark:bg-[#080D0B]/60"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDhikr(item, customGoals[item.id] ?? item.defaultTarget)}
                            className="font-medium text-[#0D1F18] hover:text-[#064E3B] dark:text-[#F5F5F0] dark:hover:text-[#D8B66A]"
                          >
                            {item.name}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCollectionItems(
                                col.id,
                                col.dhikrIds.filter((x) => x !== id)
                              )
                            }
                            aria-label={`Remove ${item.name} from ${col.name}`}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-[#587066] hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface CollectionTargetInputProps {
  value: number;
  ariaLabel: string;
  onCommit: (next: number) => void;
}

const CollectionTargetInput: React.FC<CollectionTargetInputProps> = ({value, ariaLabel, onCommit}) => {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  return (
    <input
      type="number"
      min={1}
      max={99999}
      value={draft}
      aria-label={ariaLabel}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (/^\d+$/.test(raw.trim())) {
          const val = Number(raw.trim());
          if (isValidTarget(val)) onCommit(val);
        }
      }}
      onBlur={() => {
        if (/^\d+$/.test(draft.trim())) {
          const val = Number(draft.trim());
          if (isValidTarget(val)) {
            onCommit(val);
            setDraft(String(val));
            return;
          }
        }
        setDraft(String(value));
      }}
      className="w-20 rounded-lg border border-[#064E3B]/18 bg-white/80 px-2 py-1 text-right tabular-nums text-[#0D1F18] dark:border-[#D8B66A]/22 dark:bg-[#080D0B] dark:text-[#F5F5F0]"
    />
  );
};
