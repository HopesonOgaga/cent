import { useRef, useState } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../lib/gsap';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { MarketHeader } from '../components/markets/MarketHeader';
import { GlobalStats } from '../components/markets/GlobalStats';
import { HighlightCards } from '../components/markets/HighlightCards';
import { MarketToolbar } from '../components/markets/MarketToolbar';
import { MarketTable } from '../components/markets/MarketTable';
import { BeginnerCorner } from '../components/markets/BeginnerCorner';
import { useCoinSearch, useCoins, useGlobalStats } from '../hooks/useMarketQueries';
import { useWatchlist } from '../hooks/useWatchlist';
import { useCurrency } from '../hooks/useCurrency';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { MarketCategory } from '../types/market';

const PER_PAGE = 50;

/** /markets: today's prices, global stats, highlights, the market table and a beginner corner. */
export default function MarketsPage() {
  const root = useRef<HTMLElement>(null);
  const [currency, setCurrency] = useCurrency();
  const [category, setCategory] = useState<MarketCategory>('all');
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query.trim(), 350);
  const searching = debounced.length >= 2;
  const watchlist = useWatchlist();

  const global = useGlobalStats(currency);
  const search = useCoinSearch(debounced);

  // Which coins the table asks for: search results, the watchlist, or a page of a category.
  const searchIds = searching ? (search.data ?? []).slice(0, PER_PAGE).map((r) => r.id) : undefined;
  const ids = searchIds ?? (watchlistOnly ? watchlist.ids : undefined);
  const coins = useCoins(
    { page: ids ? 1 : page, perPage: PER_PAGE, currency, category: ids ? 'all' : category, ids },
    !searching || search.isSuccess,
  );

  let rows = coins.data;
  // While searching with the watchlist switch on, show only watched matches.
  if (rows && searching && watchlistOnly) rows = rows.filter((c) => watchlist.ids.includes(c.id));

  const total = ids
    ? (rows?.length ?? null)
    : category === 'all'
      ? (global.data?.coinsTracked ?? null)
      : category === 'top10'
        ? 10
        : null;
  const hasNext = !ids && category !== 'top10' && (coins.data?.length ?? 0) === PER_PAGE;

  const emptyMessage = searching
    ? `No coins match "${debounced}".`
    : watchlistOnly
      ? 'Your watchlist is empty. Tap the ☆ next to a coin to add it.'
      : 'No coins to show.';

  const changePage = (next: number): void => {
    setPage(next);
    document.getElementById('market-table')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const refresh = (): void => {
    void global.refetch();
    void coins.refetch();
  };

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-market-head] > *', { y: 16, opacity: 0, duration: 0.7, stagger: 0.1, ease: EASE.out });
    },
    { scope: root },
  );

  return (
    <>
      <Header />
      <main ref={root} id="main-content" tabIndex={-1} className="bg-white outline-none">
        {/* grid-cols-1 is minmax(0,1fr): without it the wide chip row stretches the column past the screen on mobile. */}
        <div className="mx-auto grid max-w-[90rem] grid-cols-1 gap-12 px-5 pb-24 pt-32 md:gap-16 md:px-10 md:pt-40">
          <MarketHeader
            stats={global.data}
            currency={currency}
            updatedAt={coins.dataUpdatedAt}
            onRefresh={refresh}
            refreshing={coins.isFetching || global.isFetching}
          />

          <GlobalStats stats={global.data} currency={currency} />

          <HighlightCards currency={currency} />

          <section id="market-table" aria-labelledby="market-table-heading" className="scroll-mt-28">
            <h2 id="market-table-heading" className="mb-6 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-semibold leading-[1.05]">
              All coins
            </h2>
            <MarketToolbar
              query={query}
              onQuery={(v) => {
                setQuery(v);
                setPage(1);
              }}
              category={category}
              onCategory={(c) => {
                setCategory(c);
                setPage(1);
              }}
              currency={currency}
              onCurrency={setCurrency}
              watchlistOnly={watchlistOnly}
              onWatchlistOnly={(v) => {
                setWatchlistOnly(v);
                setPage(1);
              }}
              watchCount={watchlist.ids.length}
            />
            <div className="mt-6">
              <MarketTable
                coins={rows}
                currency={currency}
                loading={coins.isPending || (searching && search.isPending)}
                error={coins.isError || search.isError}
                onRetry={() => {
                  void search.refetch();
                  void coins.refetch();
                }}
                page={ids ? 1 : page}
                perPage={PER_PAGE}
                onPage={changePage}
                total={total}
                hasNext={hasNext}
                emptyMessage={emptyMessage}
              />
            </div>
          </section>

          <BeginnerCorner />
        </div>
      </main>
      <Footer />
    </>
  );
}
