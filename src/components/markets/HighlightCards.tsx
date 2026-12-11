import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Flame, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { useTopCoins, useTrending } from '../../hooks/useMarketQueries';
import { glossary } from '../../data/marketGlossary';
import type { Coin, Currency } from '../../types/market';
import { formatPrice } from '../../utils/format';
import { TokenLogo } from '../swap/TokenLogo';
import { InfoTooltip } from './InfoTooltip';
import { PriceChange } from './PriceChange';
import { Sparkline } from './Sparkline';
import { SkeletonListRows } from './Skeletons';

function HighlightCard({
  title,
  icon: Icon,
  info,
  coins,
  loading,
  failed,
  currency,
}: {
  title: string;
  icon: LucideIcon;
  info: string;
  coins: Coin[];
  loading: boolean;
  failed: boolean;
  currency: Currency;
}) {
  return (
    <section
      aria-label={title}
      className="w-[85%] shrink-0 snap-start rounded-3xl border border-line bg-white p-5 md:w-auto"
    >
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.02em]">
        <Icon aria-hidden="true" className="h-5 w-5 text-subtle" strokeWidth={1.8} />
        {title}
        <InfoTooltip label={`About ${title.toLowerCase()}`} text={info} align="right" />
      </h2>
      {loading ? (
        <SkeletonListRows />
      ) : failed && coins.length === 0 ? (
        <p className="py-6 text-lg text-subtle">Can't load this right now.</p>
      ) : (
        <ol>
          {coins.map((c) => (
            <li key={c.id} data-highlight-row>
              <Link
                to={`/markets/${c.id}`}
                className="-mx-2 flex min-h-14 items-center gap-3 rounded-2xl px-2 py-1.5 transition-colors duration-200 hover:bg-milk"
              >
                <TokenLogo symbol={c.symbol} src={c.image} className="h-8 w-8" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-bold leading-tight">{c.name}</span>
                  <span className="block text-base text-subtle">{c.symbol}</span>
                </span>
                <Sparkline data={c.sparkline} width={56} height={24} className="hidden sm:block" />
                <span className="text-right">
                  <span className="block text-base tabular-nums">{formatPrice(c.price, currency)}</span>
                  <PriceChange value={c.change24h} className="text-base" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Trending, top gainers and top losers. Swipeable on mobile, three columns on desktop. */
export function HighlightCards({ currency }: { currency: Currency }) {
  const root = useRef<HTMLDivElement>(null);
  const trending = useTrending(currency);
  const top = useTopCoins(currency);

  const { gainers, losers } = useMemo(() => {
    const withChange = (top.data ?? []).filter((c) => c.change24h !== null);
    const sorted = [...withChange].sort((a, b) => (b.change24h ?? 0) - (a.change24h ?? 0));
    return { gainers: sorted.slice(0, 5), losers: sorted.slice(-5).reverse() };
  }, [top.data]);

  // Rows stagger in once, when data first arrives.
  const staggered = useRef(false);
  const ready = Boolean(trending.data || top.data);
  useGSAP(
    () => {
      if (!ready || staggered.current) return;
      staggered.current = true;
      if (prefersReducedMotion()) return;
      gsap.from('[data-highlight-row]', { y: 12, opacity: 0, duration: 0.5, stagger: 0.04, ease: EASE.out });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <div
      ref={root}
      // relative: the sr-only spans in the off-screen cards are absolutely positioned; without a
      // positioned scroller they escape its clipping and widen the whole page on mobile.
      className="relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0"
    >
      <HighlightCard
        title="Trending"
        icon={Flame}
        info={glossary.trending}
        coins={trending.data ?? []}
        loading={trending.isPending}
        failed={trending.isError}
        currency={currency}
      />
      <HighlightCard
        title="Top gainers"
        icon={TrendingUp}
        info={glossary.gainers}
        coins={gainers}
        loading={top.isPending}
        failed={top.isError}
        currency={currency}
      />
      <HighlightCard
        title="Top losers"
        icon={TrendingDown}
        info={glossary.losers}
        coins={losers}
        loading={top.isPending}
        failed={top.isError}
        currency={currency}
      />
    </div>
  );
}
