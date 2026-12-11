import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../lib/gsap';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { TokenLogo } from '../components/swap/TokenLogo';
import { PriceChange } from '../components/markets/PriceChange';
import { PriceChart } from '../components/markets/PriceChart';
import { CoinStats } from '../components/markets/CoinStats';
import { Converter } from '../components/markets/Converter';
import { Sparkline } from '../components/markets/Sparkline';
import { SkeletonBlock } from '../components/markets/Skeletons';
import { useCoinDetail, useTopCoins } from '../hooks/useMarketQueries';
import { useCurrency } from '../hooks/useCurrency';
import { useAuth } from '../hooks/useAuth';
import { MarketHttpError } from '../types/market';
import { formatPrice } from '../utils/format';

const ABOUT_PREVIEW = 420;

/** /markets/:coinId: price, chart, stats, about, converter and related coins (MoonPay-style). */
export default function CoinDetailPage() {
  const { coinId = '' } = useParams();
  const [currency] = useCurrency();
  const { user } = useAuth();
  const detail = useCoinDetail(coinId, currency);
  const top = useTopCoins(currency);
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLElement>(null);
  const coin = detail.data;
  // TODO: point logged-in users at the real buy flow when it exists.
  const buyTo = user ? '/buy' : '/signup';

  // Related: the four coins ranked closest to this one.
  const related = useMemo(() => {
    const list = (top.data ?? []).filter((c) => c.id !== coinId);
    const rank = coin?.rank ?? 1;
    return [...list].sort((a, b) => Math.abs((a.rank ?? 999) - rank) - Math.abs((b.rank ?? 999) - rank)).slice(0, 4);
  }, [top.data, coinId, coin?.rank]);

  useGSAP(
    () => {
      if (!coin || prefersReducedMotion()) return;
      gsap.from('[data-detail-head] > *', { y: 16, opacity: 0, duration: 0.6, stagger: 0.08, ease: EASE.out });
    },
    { scope: root, dependencies: [Boolean(coin)] },
  );

  const notFound = detail.error instanceof MarketHttpError && detail.error.status === 404;
  const about = coin?.description ?? '';
  const longAbout = about.length > ABOUT_PREVIEW;

  return (
    <>
      <Header />
      <main ref={root} id="main-content" tabIndex={-1} className="bg-white outline-none">
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 md:px-10 md:pt-40">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-lg">
              <li>
                <Link to="/markets" className="inline-flex min-h-12 items-center font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal">
                  Markets
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-4 w-4 text-subtle" />
              </li>
              <li aria-current="page" className="text-subtle">
                {coin?.name ?? (notFound ? 'Not found' : 'Loading…')}
              </li>
            </ol>
          </nav>

          {detail.isPending ? (
            <div aria-hidden="true" className="grid gap-4">
              <SkeletonBlock className="h-12 w-64" />
              <SkeletonBlock className="h-14 w-80" />
              <SkeletonBlock className="mt-6 h-80 w-full rounded-3xl" />
            </div>
          ) : !coin ? (
            <div role="alert" className="rounded-3xl border border-line p-10 text-center">
              <p className="text-xl font-bold">{notFound ? "We couldn't find that coin." : "We can't load this coin right now."}</p>
              {!notFound && (
                <button type="button" onClick={() => void detail.refetch()} className="btn-primary mt-6">
                  Try again
                </button>
              )}
              <p className="mt-4">
                <Link to="/markets" className="inline-flex min-h-12 items-center text-lg font-bold underline underline-offset-4">
                  Back to all prices
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid gap-10">
              {detail.isError && (
                <p role="status" className="rounded-2xl border-2 border-line bg-milk p-4 text-lg font-bold">
                  Prices may be out of date. We couldn't refresh them just now.
                </p>
              )}

              <div data-detail-head className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <TokenLogo symbol={coin.symbol} src={coin.image} className="h-12 w-12" />
                    <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-none">{coin.name}</h1>
                    <span className="text-xl text-subtle">{coin.symbol}</span>
                    {coin.rank !== null && (
                      <span className="rounded-full bg-milk px-3 py-1 text-base font-bold" title="Position by market cap">
                        Rank #{coin.rank}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                      {formatPrice(coin.price, currency)}
                    </span>
                    <span className="text-xl">
                      <PriceChange value={coin.change24h} pill /> <span className="text-subtle">24h</span>
                    </span>
                  </p>
                </div>
                <Link to={buyTo} className="btn-primary w-full shrink-0 px-10 md:w-auto">
                  Buy {coin.symbol}
                </Link>
              </div>

              <PriceChart id={coin.id} name={coin.name} currency={currency} />

              <CoinStats coin={coin} currency={currency} />

              <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                {about && (
                  <section aria-labelledby="about-heading">
                    <h2 id="about-heading" className="font-display text-xl font-semibold tracking-[-0.02em]">
                      About {coin.name}
                    </h2>
                    <p id="about-text" className="mt-3 whitespace-pre-line text-lg leading-[1.7]">
                      {expanded || !longAbout ? about : `${about.slice(0, ABOUT_PREVIEW).trimEnd()}…`}
                    </p>
                    {longAbout && (
                      <button
                        type="button"
                        onClick={() => setExpanded((e) => !e)}
                        aria-expanded={expanded}
                        aria-controls="about-text"
                        className="mt-2 inline-flex min-h-12 items-center text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal"
                      >
                        {expanded ? 'Show less' : 'Read more'}
                      </button>
                    )}
                  </section>
                )}
                <Converter symbol={coin.symbol} price={coin.price} currency={currency} />
              </div>

              {related.length > 0 && (
                <section aria-labelledby="related-heading">
                  <h2 id="related-heading" className="mb-4 font-display text-xl font-semibold tracking-[-0.02em]">
                    Related coins
                  </h2>
                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {related.map((c) => (
                      <li key={c.id}>
                        <Link
                          to={`/markets/${c.id}`}
                          className="flex h-full flex-col gap-3 rounded-3xl border border-line bg-white p-5 transition-colors duration-200 hover:border-charcoal"
                        >
                          <span className="flex items-center gap-3">
                            <TokenLogo symbol={c.symbol} src={c.image} className="h-9 w-9" />
                            <span className="min-w-0">
                              <span className="block truncate text-lg font-bold leading-tight">{c.name}</span>
                              <span className="block text-base text-subtle">{c.symbol}</span>
                            </span>
                          </span>
                          <Sparkline data={c.sparkline} width={200} height={40} className="w-full" />
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="text-lg tabular-nums">{formatPrice(c.price, currency)}</span>
                            <PriceChange value={c.change24h} className="text-base" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <p className="rounded-3xl bg-milk p-5 text-lg">
                Crypto prices can go up and down quickly. Only invest what you're comfortable with.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
