import { useEffect, useRef } from 'react';
import { Search, Star, X } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { categoryInfo } from '../../data/marketGlossary';
import { CURRENCIES, type Currency, type MarketCategory } from '../../types/market';
import { CURRENCY_LABEL } from '../../utils/format';

const CATEGORIES = Object.keys(categoryInfo) as MarketCategory[];

interface MarketToolbarProps {
  query: string;
  onQuery: (value: string) => void;
  category: MarketCategory;
  onCategory: (value: MarketCategory) => void;
  currency: Currency;
  onCurrency: (value: Currency) => void;
  watchlistOnly: boolean;
  onWatchlistOnly: (value: boolean) => void;
  watchCount: number;
}

/** Search, category chips (the active pill slides), currency and a "Watchlist only" switch. */
export function MarketToolbar({
  query,
  onQuery,
  category,
  onCategory,
  currency,
  onCurrency,
  watchlistOnly,
  onWatchlistOnly,
  watchCount,
}: MarketToolbarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const measure = (): { x: number; width: number } | null => {
    const chip = trackRef.current?.querySelector<HTMLElement>(`[data-chip="${category}"]`);
    return chip ? { x: chip.offsetLeft, width: chip.offsetWidth } : null;
  };

  // The active pill slides between chips.
  useGSAP(
    () => {
      const pill = pillRef.current;
      const target = measure();
      if (!pill || !target) return;
      if (!placed.current || prefersReducedMotion()) {
        gsap.set(pill, { ...target, autoAlpha: 1 });
        placed.current = true;
      } else {
        gsap.to(pill, { ...target, duration: 0.4, ease: EASE.out });
      }
    },
    { scope: trackRef, dependencies: [category], revertOnUpdate: false },
  );

  // Re-measure when fonts load or the row resizes.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const place = (): void => {
      const target = measure();
      if (target && pillRef.current) gsap.set(pillRef.current, target);
    };
    const observer = new ResizeObserver(place);
    observer.observe(track);
    void document.fonts?.ready.then(place);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">Search coins</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search Bitcoin, ETH…"
            autoComplete="off"
            className="h-14 w-full rounded-2xl border-2 border-line bg-white pl-12 pr-12 text-lg text-charcoal outline-none transition-colors duration-200 placeholder:text-subtle focus:border-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQuery('')}
              className="absolute right-1 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full hover:bg-milk"
            >
              <X aria-hidden="true" className="h-5 w-5" />
              <span className="sr-only">Clear search</span>
            </button>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-lg">
            <span className="text-subtle">Currency</span>
            <select
              value={currency}
              onChange={(e) => onCurrency(e.target.value as Currency)}
              className="h-12 rounded-full border-2 border-line bg-white px-4 text-lg font-bold text-charcoal outline-none focus:border-accent"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {CURRENCY_LABEL[c]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            role="switch"
            aria-checked={watchlistOnly}
            onClick={() => onWatchlistOnly(!watchlistOnly)}
            className={`inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 text-lg font-bold transition-colors duration-200 ${
              watchlistOnly ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-charcoal'
            }`}
          >
            <Star aria-hidden="true" className={`h-5 w-5 ${watchlistOnly ? 'fill-current' : ''}`} strokeWidth={1.8} />
            Watchlist only
            <span className="font-normal tabular-nums">({watchCount})</span>
          </button>
        </div>
      </div>

      {/* Category chips: horizontal scroll on small screens. */}
      <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0">
        <div ref={trackRef} role="group" aria-label="Show coins by type" className="relative inline-flex gap-1 rounded-full bg-milk p-1">
          <span
            ref={pillRef}
            aria-hidden="true"
            className="invisible absolute bottom-1 left-0 top-1 rounded-full bg-white shadow-[0_2px_10px_-2px_rgb(17_17_17/0.18)]"
          />
          {CATEGORIES.map((id) => {
            const active = id === category;
            const tipId = `chip-tip-${id}`;
            return (
              <span key={id} className="group relative">
                <button
                  type="button"
                  data-chip={id}
                  aria-pressed={active}
                  aria-describedby={tipId}
                  onClick={() => onCategory(id)}
                  className={`relative z-10 inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-4 text-lg transition-colors duration-300 ${
                    active ? 'font-bold text-charcoal' : 'text-subtle hover:text-charcoal'
                  }`}
                >
                  {categoryInfo[id].label}
                </button>
                <span
                  id={tipId}
                  role="tooltip"
                  className="pointer-events-none invisible absolute left-1/2 top-full z-30 mt-2 hidden w-56 md:block -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-center text-base text-white opacity-0 transition-opacity duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
                >
                  {categoryInfo[id].tip}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      {/* Touch screens can't hover: explain the selected category in a line instead. */}
      <p className="-mt-1 text-base text-subtle md:hidden">{categoryInfo[category].tip}</p>
    </div>
  );
}
