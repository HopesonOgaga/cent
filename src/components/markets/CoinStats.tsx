import type { ReactNode } from 'react';
import { glossary } from '../../data/marketGlossary';
import type { CoinDetail, Currency } from '../../types/market';
import { formatCompactMoney, formatCompactNumber, formatDate, formatFullMoney, formatPrice } from '../../utils/format';
import { InfoTooltip } from './InfoTooltip';
import { PriceChange } from './PriceChange';

function Stat({ label, info, children, title }: { label: string; info: string; children: ReactNode; title?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-5">
      <dt className="flex items-center gap-2 text-lg text-subtle">
        {label}
        <InfoTooltip label={`What is ${label.toLowerCase()}?`} text={info} />
      </dt>
      <dd className="mt-2 text-2xl font-bold tabular-nums" title={title}>
        {children}
      </dd>
    </div>
  );
}

/** Key numbers for one coin, each with a plain-English explanation. */
export function CoinStats({ coin, currency }: { coin: CoinDetail; currency: Currency }) {
  const { high24h: high, low24h: low } = coin;
  const position = high !== null && low !== null && high > low ? Math.min(100, Math.max(0, ((coin.price - low) / (high - low)) * 100)) : null;

  return (
    <section aria-labelledby="stats-heading">
      <h2 id="stats-heading" className="mb-4 font-display text-xl font-semibold tracking-[-0.02em]">
        Market stats
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Market cap" info={glossary.marketCap} title={formatFullMoney(coin.marketCap, currency)}>
          {formatCompactMoney(coin.marketCap, currency)}
        </Stat>
        <Stat label="24h volume" info={glossary.volume} title={formatFullMoney(coin.volume24h, currency)}>
          {formatCompactMoney(coin.volume24h, currency)}
        </Stat>
        <Stat label="Circulating supply" info={glossary.circulatingSupply}>
          {coin.circulatingSupply !== null ? `${formatCompactNumber(coin.circulatingSupply)} ${coin.symbol}` : '—'}
        </Stat>
        <Stat label="Max supply" info={glossary.maxSupply}>
          {coin.maxSupply !== null ? `${formatCompactNumber(coin.maxSupply)} ${coin.symbol}` : 'No limit'}
        </Stat>
        <Stat label="All-time high" info={glossary.ath}>
          {coin.ath !== null ? formatPrice(coin.ath, currency) : '—'}
          {coin.athDate && <span className="mt-1 block text-base font-normal text-subtle">on {formatDate(coin.athDate)}</span>}
          {coin.athChange !== null && (
            <span className="block text-base font-normal">
              <PriceChange value={coin.athChange} /> <span className="text-subtle">from the high</span>
            </span>
          )}
        </Stat>
        <Stat label="24h range" info={glossary.range24h}>
          {low !== null && high !== null ? (
            <>
              <span className="flex justify-between text-base font-normal tabular-nums">
                <span>
                  <span className="sr-only">Low </span>
                  {formatPrice(low, currency)}
                </span>
                <span>
                  <span className="sr-only">High </span>
                  {formatPrice(high, currency)}
                </span>
              </span>
              {position !== null && (
                <span className="relative mt-2 block h-2 rounded-full bg-milk" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-accent/25" style={{ width: `${position}%` }} />
                  <span
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-accent"
                    style={{ left: `${position}%` }}
                  />
                </span>
              )}
            </>
          ) : (
            '—'
          )}
        </Stat>
      </dl>
    </section>
  );
}
