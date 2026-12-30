import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, Copy, Heart} from 'lucide-react';
import {DAILY_DUAS, DUA_CATEGORIES} from '../data/duas';
import {DuaCategory} from '../types/tasbeeh';

interface DailyDuaSectionProps {
  duaFavourites: string[];
  showHindi: boolean;
  onToggleDuaFavourite: (id: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const DailyDuaSection: React.FC<DailyDuaSectionProps> = ({
  duaFavourites,
  showHindi,
  onToggleDuaFavourite,
  onNotify,
}) => {
  const [category, setCategory] = useState<'All' | 'Favourites' | DuaCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const filtered = useMemo(() => {
    if (category === 'All') return DAILY_DUAS;
    if (category === 'Favourites') return DAILY_DUAS.filter((d) => duaFavourites.includes(d.id));
    return DAILY_DUAS.filter((d) => d.category === category);
  }, [category, duaFavourites]);

  const handleCopy = async (id: string, text: string) => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedId(id);
      onNotify('Dua copied to clipboard.', 'success');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopiedId(null);
      }, 1600);
    } else {
      onNotify('Clipboard unavailable in this browser.', 'warning');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0D1F18] sm:text-4xl dark:text-[#F5F5F0]">
          Daily Dua Library
        </h1>
        <p className="mt-1.5 text-sm text-[#3A5248] dark:text-[#C6D1CC]">
          Authentic everyday supplications with Arabic, transliteration, English meaning, optional
          Hindi translation, and verified references.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Favourites', ...DUA_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#064E3B] text-[#F5F5F0] dark:bg-[#D8B66A] dark:text-[#071610]'
                  : 'bg-[#064E3B]/6 text-[#3A5248] dark:bg-[#123A2D]/40 dark:text-[#C6D1CC]'
              }`}
            >
              {cat === 'Favourites' ? `Favourites (${duaFavourites.length})` : cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-[24px] p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
            No favourite Duas yet
          </p>
          <p className="mt-1 text-sm text-[#587066] dark:text-[#8FA39A]">
            Tap the heart icon on any Dua card to save it here for quick reading.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((dua) => {
            const isFav = duaFavourites.includes(dua.id);
            const copied = copiedId === dua.id;
            const copyPayload = `${dua.title}\n${dua.arabic}\n${dua.transliteration}\n${dua.meaning}\n(${dua.reference})`;

            return (
              <article key={dua.id} className="glass-surface flex flex-col justify-between rounded-[24px] p-6">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#587066] dark:text-[#8FA39A]">{dua.category}</p>
                      <h2 className="mt-0.5 text-base font-semibold text-[#0D1F18] dark:text-[#F5F5F0]">
                        {dua.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(dua.id, copyPayload)}
                        aria-label={`Copy ${dua.title}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-[#587066] hover:text-[#064E3B] dark:text-[#8FA39A] dark:hover:text-[#D8B66A]"
                      >
                        {copied ? <Check className="h-4 w-4 text-[#064E3B] dark:text-[#D8B66A]" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleDuaFavourite(dua.id)}
                        aria-label={isFav ? 'Remove Dua from favourites' : 'Save Dua to favourites'}
                        aria-pressed={isFav}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          isFav ? 'text-[#B48F40] dark:text-[#D8B66A]' : 'text-[#587066] dark:text-[#8FA39A]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p className="arabic-text mt-4 text-right text-2xl leading-[2] text-[#064E3B] dark:text-[#D8B66A]" lang="ar">
                    {dua.arabic}
                  </p>
                  <p className="mt-3 text-xs italic leading-relaxed text-[#587066] dark:text-[#9FB0A8]">
                    {dua.transliteration}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#3A5248] dark:text-[#C6D1CC]">
                    {dua.meaning}
                  </p>
                  {showHindi && (
                    <p className="mt-2 text-xs leading-relaxed text-[#587066] dark:text-[#9FB0A8]">
                      {dua.hindi}
                    </p>
                  )}
                </div>

                <p className="mt-4 border-t border-[#064E3B]/10 pt-3 text-xs font-medium text-[#587066] dark:border-[#D8B66A]/12 dark:text-[#8FA39A]">
                  Source: {dua.reference}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
