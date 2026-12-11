import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { usePriceFlash } from '../../hooks/usePriceFlash';
import type { Coin, Currency } from '../../types/market';
import { formatCompactMoney, formatFullMoney, formatPrice } from '../../utils/format';
import { TokenLogo } from '../swap/TokenLogo';
import { PriceChange } from './PriceChange';
import { Sparkline } from './Sparkline';

export function WatchStar({ coin, watched, onToggle }: { coin: Coin; watched: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={watched}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-200 hover:bg-milk"
    >
      <Star
        aria-hidden="true"
        className={`h-5 w-5 transition-colors duration-200 ${watched ? 'fill-accent text-accent' : 'text-subtle'}`}
        strokeWidth={1.8}
      />
      <span className="sr-only">
        {watched ? 'Remove' : 'Add'} {coin.name} {watched ? 'from' : 'to'} your watchlist
      </span>
    </button>
  );
}

interface CoinRowProps {
  coin: Coin;
  currency: Currency;
  watched: boolean;
  onToggleWatch: () => void;
  buyTo: string;
}

/** One row of the desktop market table. */
export function CoinRow({ coin, currency, watched, onToggleWatch, buyTo }: CoinRowProps) {
  const priceText = formatPrice(coin.price, currency);
  const { cellRef, textRef } = usePriceFlash(coin.price, priceText);
  const num = 'px-3 py-3 text-right tabular-nums';

  return (
    <tr data-coin-row className="group border-b border-line transition-colors duration-200 hover:bg-milk/60">
      <td className="pl-2 pr-0">
        <WatchStar coin={coin} watched={watched} onToggle={onToggleWatch} />
      </td>
      <td className="px-2 text-right text-lg tabular-nums text-subtle">{coin.rank ?? '—'}</td>
      <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-3 text-left font-normal group-hover:bg-milk">
        <Link to={`/markets/${coin.id}`} className="inline-flex min-h-12 items-center gap-3 rounded-xl pr-2">
          <TokenLogo symbol={coin.symbol} src={coin.image} className="h-8 w-8" />
          <span className="text-lg font-bold">{coin.name}</span>
          <span className="text-base text-subtle">{coin.symbol}</span>
        </Link>
      </th>
      <td ref={(el) => void (cellRef.current = el)} className={`${num} text-lg font-bold`}>
        <span key={priceText} ref={textRef}>
          {priceText}
        </span>
      </td>
      <td className={num}>
        <PriceChange value={coin.change1h} className="text-lg" />
      </td>
      <td className={num}>
        <PriceChange value={coin.change24h} className="text-lg" />
      </td>
      <td className={num}>
        <PriceChange value={coin.change7d} className="text-lg" />
      </td>
      <td className={`${num} text-lg`} title={formatFullMoney(coin.volume24h, currency)}>
        {formatCompactMoney(coin.volume24h, currency)}
      </td>
      <td className={`${num} text-lg`} title={formatFullMoney(coin.marketCap, currency)}>
        {formatCompactMoney(coin.marketCap, currency)}
      </td>
      <td className="px-3 py-3">
        <Sparkline data={coin.sparkline} label={`${coin.name}, last 7 days`} />
      </td>
      <td className="py-3 pl-3 pr-4 text-right">
        <Link
          to={buyTo}
          className="inline-flex min-h-12 items-center rounded-full border-2 border-ink px-5 text-lg font-bold transition-colors duration-200 hover:bg-ink hover:text-white"
        >
          Buy<span className="sr-only"> {coin.name}</span>
        </Link>
      </td>
    </tr>
  );
}
