import { useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { useAuth } from '../../hooks/useAuth';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useIsDesktop } from '../../hooks/useCurrency';
import { glossary } from '../../data/marketGlossary';
import type { Coin, Currency } from '../../types/market';
import { CoinRow } from './CoinRow';
import { CoinCardMobile } from './CoinCardMobile';
import { InfoTooltip } from './InfoTooltip';
import { SkeletonCoinCards, SkeletonTableRows } from './Skeletons';

type SortKey = 'rank' | 'name' | 'price' | 'change1h' | 'change24h' | 'change7d' | 'volume24h' | 'marketCap';
type SortDir = 'asc' | 'desc';

interface Column {
  key: SortKey | null;
  label: string;
  info?: string;
  align: 'left' | 'right';
  /** Visually hidden header text (the star and Buy columns). */
  srOnly?: boolean;
}

const COLUMNS: Column[] = [
  { key: null, label: 'Watchlist', align: 'left', srOnly: true },
  { key: 'rank', label: '#', info: glossary.rank, align: 'right' },
  { key: 'name', label: 'Coin', align: 'left' },
  { key: 'price', label: 'Price', align: 'right' },
  { key: 'change1h', label: '1h', info: glossary.change1h, align: 'right' },
  { key: 'change24h', label: '24h', info: glossary.change24h, align: 'right' },
  { key: 'change7d', label: '7d', info: glossary.change7d, align: 'right' },
  { key: 'volume24h', label: '24h volume', info: glossary.volume, align: 'right' },
  { key: 'marketCap', label: 'Market cap', info: glossary.marketCap, align: 'right' },
  { key: null, label: 'Last 7 days', info: glossary.sparkline, align: 'left' },
  { key: null, label: 'Buy', align: 'right', srOnly: true },
];

function sortValue(coin: Coin, key: SortKey): number | string {
  if (key === 'name') return coin.name.toLowerCase();
  if (key === 'rank') return coin.rank ?? Number.MAX_SAFE_INTEGER;
  return coin[key] ?? Number.NEGATIVE_INFINITY;
}

interface MarketTableProps {
  coins: Coin[] | undefined;
  currency: Currency;
  loading: boolean;
  /** The last refresh failed. */
  error: boolean;
  onRetry: () => void;
  page: number;
  perPage: number;
  onPage: (page: number) => void;
  /** Total number of coins, if known ("of N"). */
  total: number | null;
  hasNext: boolean;
  /** Shown when there is nothing to list (empty watchlist, no search match). */
  emptyMessage: string;
}

/**
 * The market table. A real <table> on ≥ 768px; stacked cards below.
 * Sorting applies to the coins on the current page. Live price changes are
 * not announced (aria-live off): the "last updated" label does that once.
 * Sticky: on wide screens the header row sticks below the site header; on
 * narrower screens the table scrolls sideways and the Coin column sticks.
 */
export function MarketTable({
  coins,
  currency,
  loading,
  error,
  onRetry,
  page,
  perPage,
  onPage,
  total,
  hasNext,
  emptyMessage,
}: MarketTableProps) {
  const { user } = useAuth();
  const { has, toggle } = useWatchlist();
  const isDesktop = useIsDesktop();
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: 'rank', dir: 'asc' });
  const root = useRef<HTMLDivElement>(null);
  // TODO: point logged-in users at the real buy flow when it exists.
  const buyTo = user ? '/buy' : '/signup';

  const sorted = useMemo(() => {
    if (!coins) return [];
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...coins].sort((a, b) => {
      const va = sortValue(a, sort.key);
      const vb = sortValue(b, sort.key);
      return (va < vb ? -1 : va > vb ? 1 : 0) * dir;
    });
  }, [coins, sort]);

  const sortBy = (key: SortKey): void => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' || key === 'rank' ? 'asc' : 'desc' }));
  };

  // Rows stagger in on the first load only, not on every refetch.
  const staggered = useRef(false);
  const hasRows = sorted.length > 0;
  useGSAP(
    () => {
      if (!hasRows || staggered.current) return;
      staggered.current = true;
      if (prefersReducedMotion()) return;
      gsap.from('[data-coin-row]', { y: 12, opacity: 0, duration: 0.45, stagger: 0.025, ease: EASE.out });
    },
    { scope: root, dependencies: [hasRows, isDesktop] },
  );

  const first = (page - 1) * perPage + 1;
  const last = (page - 1) * perPage + sorted.length;

  return (
    <div ref={root}>
      {error && coins && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-milk p-4 text-lg">
          <AlertCircle aria-hidden="true" className="h-6 w-6 shrink-0 text-subtle" strokeWidth={1.8} />
          <p className="flex-1 font-bold">Prices may be out of date. We couldn't refresh them just now.</p>
          <button type="button" onClick={onRetry} className="inline-flex min-h-12 items-center rounded-full border-2 border-ink px-5 font-bold hover:bg-ink hover:text-white">
            Try again
          </button>
        </div>
      )}

      {error && !coins ? (
        <div role="alert" className="rounded-3xl border border-line bg-white p-10 text-center">
          <p className="text-xl font-bold">We can't load prices right now.</p>
          <p className="mt-2 text-lg text-subtle">This is usually brief. Please try again in a moment.</p>
          <button type="button" onClick={onRetry} className="btn-primary mt-6">
            Try again
          </button>
        </div>
      ) : isDesktop ? (
        <div className="relative overflow-x-auto rounded-3xl border border-line bg-white xl:overflow-visible">
          <table aria-live="off" className="w-full min-w-[1100px] border-collapse">
            <caption className="sr-only">
              Cryptocurrency prices in {currency.toUpperCase()}, sorted by {sort.key === 'rank' ? 'market cap rank' : sort.key}{' '}
              ({sort.dir === 'asc' ? 'ascending' : 'descending'})
            </caption>
            <thead className="xl:sticky xl:top-20 xl:z-20">
              <tr className="border-b border-line bg-white text-base text-subtle">
                {COLUMNS.map((col) => {
                  const active = col.key !== null && sort.key === col.key;
                  const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : col.key ? 'none' : undefined;
                  const Icon = active ? (sort.dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                  return (
                    <th
                      key={col.label}
                      scope="col"
                      aria-sort={ariaSort}
                      className={`bg-white px-3 py-2 font-bold first:rounded-tl-3xl last:rounded-tr-3xl ${col.align === 'right' ? 'text-right' : 'text-left'} ${
                        col.key === 'name' ? 'sticky left-0 z-10' : ''
                      }`}
                    >
                      {col.srOnly ? (
                        <span className="sr-only">{col.label}</span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 ${col.align === 'right' ? 'flex-row-reverse' : ''}`}>
                          {col.info && <InfoTooltip label={`What is ${col.label}?`} text={col.info} align={col.align} />}
                          {col.key ? (
                            <button
                              type="button"
                              onClick={() => sortBy(col.key as SortKey)}
                              className={`inline-flex min-h-12 items-center gap-1 whitespace-nowrap rounded-lg px-1 ${active ? 'text-charcoal' : 'hover:text-charcoal'}`}
                            >
                              {col.label}
                              <Icon aria-hidden="true" className={`h-4 w-4 ${active ? '' : 'opacity-40'}`} strokeWidth={2} />
                            </button>
                          ) : (
                            <span className="whitespace-nowrap">{col.label}</span>
                          )}
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {loading && !coins ? (
                <SkeletonTableRows columns={COLUMNS.length} />
              ) : sorted.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="px-6 py-12 text-center text-lg text-subtle">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                sorted.map((coin) => (
                  <CoinRow
                    key={coin.id}
                    coin={coin}
                    currency={currency}
                    watched={has(coin.id)}
                    onToggleWatch={() => toggle(coin.id)}
                    buyTo={buyTo}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : loading && !coins ? (
        <SkeletonCoinCards />
      ) : sorted.length === 0 ? (
        <p className="rounded-3xl border border-line p-8 text-center text-lg text-subtle">{emptyMessage}</p>
      ) : (
        <ul aria-label={`Cryptocurrency prices in ${currency.toUpperCase()}`} className="grid grid-cols-1 gap-3">
          {sorted.map((coin) => (
            <CoinCardMobile
              key={coin.id}
              coin={coin}
              currency={currency}
              watched={has(coin.id)}
              onToggleWatch={() => toggle(coin.id)}
              buyTo={buyTo}
            />
          ))}
        </ul>
      )}

      {/* Pagination */}
      {sorted.length > 0 && (page > 1 || hasNext) && (
        <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg text-subtle tabular-nums">
            Showing {first}–{last}
            {total !== null ? ` of ${total.toLocaleString('en-US')}` : ''}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onPage(page - 1)}
              disabled={page <= 1}
              className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-line bg-white px-6 text-lg font-bold transition-colors duration-200 hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => onPage(page + 1)}
              disabled={!hasNext}
              className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-line bg-white px-6 text-lg font-bold transition-colors duration-200 hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </nav>
      )}
      {sorted.length > 0 && !(page > 1 || hasNext) && (
        <p className="mt-6 text-lg text-subtle tabular-nums">
          Showing {first}–{last}
          {total !== null ? ` of ${total.toLocaleString('en-US')}` : ''}
        </p>
      )}
    </div>
  );
}
