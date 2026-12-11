import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import type { Coin, Currency } from '../../types/market';
import { formatCompactMoney, formatFullMoney, formatPrice } from '../../utils/format';
import { TokenLogo } from '../swap/TokenLogo';
import { PriceChange } from './PriceChange';
import { Sparkline } from './Sparkline';
import { usePriceFlash } from '../../hooks/usePriceFlash';
import { WatchStar } from './CoinRow';

interface CoinCardMobileProps {
  coin: Coin;
  currency: Currency;
  watched: boolean;
  onToggleWatch: () => void;
  buyTo: string;
}

/** The mobile (< 768px) version of a table row: the essentials, with the rest behind "More details". */
export function CoinCardMobile({ coin, currency, watched, onToggleWatch, buyTo }: CoinCardMobileProps) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const priceText = formatPrice(coin.price, currency);
  const { cellRef, textRef } = usePriceFlash(coin.price, priceText);

  return (
    <li data-coin-row className="rounded-3xl border border-line bg-white p-4">
      <div className="flex items-center gap-2">
        <WatchStar coin={coin} watched={watched} onToggle={onToggleWatch} />
        <Link to={`/markets/${coin.id}`} className="flex min-h-12 min-w-0 flex-1 items-center gap-3">
          <TokenLogo symbol={coin.symbol} src={coin.image} className="h-10 w-10" />
          <span className="min-w-0">
            <span className="block truncate text-lg font-bold leading-tight">{coin.name}</span>
            <span className="block text-base text-subtle">
              #{coin.rank ?? '—'} · {coin.symbol}
            </span>
          </span>
        </Link>
        <div className="text-right">
          <p ref={(el) => void (cellRef.current = el)} className="rounded-md px-1 text-lg font-bold tabular-nums">
            <span key={priceText} ref={textRef}>
              {priceText}
            </span>
          </p>
          <PriceChange value={coin.change24h} className="text-base" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <Sparkline data={coin.sparkline} width={140} height={36} label={`${coin.name}, last 7 days`} />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="inline-flex min-h-12 items-center gap-1 rounded-full px-3 text-base font-bold hover:bg-milk"
        >
          {open ? 'Fewer details' : 'More details'}
          <ChevronDown
            aria-hidden="true"
            className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      <div
        id={detailsId}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-base">
            <dt className="text-subtle">1h</dt>
            <dd className="text-right">
              <PriceChange value={coin.change1h} />
            </dd>
            <dt className="text-subtle">7 days</dt>
            <dd className="text-right">
              <PriceChange value={coin.change7d} />
            </dd>
            <dt className="text-subtle">24h volume</dt>
            <dd className="text-right tabular-nums" title={formatFullMoney(coin.volume24h, currency)}>
              {formatCompactMoney(coin.volume24h, currency)}
            </dd>
            <dt className="text-subtle">Market cap</dt>
            <dd className="text-right tabular-nums" title={formatFullMoney(coin.marketCap, currency)}>
              {formatCompactMoney(coin.marketCap, currency)}
            </dd>
          </dl>
          <Link to={buyTo} className="btn-primary mt-4 w-full">
            Buy {coin.symbol}
          </Link>
        </div>
      </div>
    </li>
  );
}
