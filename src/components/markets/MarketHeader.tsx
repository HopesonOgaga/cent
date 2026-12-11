import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Currency, GlobalStats } from '../../types/market';
import { formatCompactMoney, formatFullMoney, timeAgo } from '../../utils/format';
import { PriceChange } from './PriceChange';
import { SkeletonBlock } from './Skeletons';

interface MarketHeaderProps {
  stats?: GlobalStats;
  currency: Currency;
  /** When the table data was last fetched (ms), 0 if never. */
  updatedAt: number;
  onRefresh: () => void;
  refreshing: boolean;
}

/** Serif headline, a one-line plain summary, and "Last updated 12s ago" with a refresh button. */
export function MarketHeader({ stats, currency, updatedAt, onRefresh, refreshing }: MarketHeaderProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div data-market-head className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.01em]">
          Today's crypto prices
        </h1>
        <p className="mt-4 text-xl leading-[1.6] text-charcoal">
          {stats ? (
            <>
              The global crypto market is worth{' '}
              <strong className="tabular-nums" title={formatFullMoney(stats.totalMarketCap, currency)}>
                {formatCompactMoney(stats.totalMarketCap, currency)}
              </strong>
              , <PriceChange value={stats.marketCapChange24h} className="font-bold" /> in the last 24 hours.
            </>
          ) : (
            <SkeletonBlock className="h-7 w-full max-w-xl" />
          )}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <p className="flex items-center gap-2 text-lg text-subtle">
          <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-50 motion-reduce:hidden" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-up" />
          </span>
          <span aria-hidden="true">{updatedAt ? `Last updated ${timeAgo(updatedAt, now)}` : 'Loading prices…'}</span>
        </p>
        {/* Announced once per refresh, not every second. */}
        <p className="sr-only" aria-live="polite">
          {updatedAt ? `Prices updated at ${new Date(updatedAt).toLocaleTimeString()}` : ''}
        </p>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 text-lg font-bold transition-colors duration-200 hover:border-charcoal disabled:cursor-wait disabled:opacity-70"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-5 w-5 ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`}
            strokeWidth={2}
          />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
    </div>
  );
}
