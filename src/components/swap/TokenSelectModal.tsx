import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { MarketToken } from '../../services/swapTokens';
import { POPULAR_SYMBOLS } from '../../data/swap';
import { formatPercent, formatUsd } from '../../lib/swapMath';
import { Modal } from './Modal';
import { TokenLogo } from './TokenLogo';

interface TokenSelectModalProps {
  open: boolean;
  onClose: () => void;
  tokens: MarketToken[];
  /** The token already chosen on this side. */
  selected: string;
  onSelect: (symbol: string) => void;
  title: string;
}

/** Search, popular chips and a live list of tokens (logo, name, 24h change, price). */
export function TokenSelectModal({ open, onClose, tokens, selected, onSelect, title }: TokenSelectModalProps) {
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? tokens.filter((t) => t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)) : tokens;
  }, [tokens, query]);

  const choose = (symbol: string): void => {
    onSelect(symbol);
    setQuery('');
    onClose();
  };

  const popular = POPULAR_SYMBOLS.map((s) => tokens.find((t) => t.symbol === s)).filter(
    (t): t is MarketToken => t !== undefined,
  );

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <label className="relative block">
        <span className="sr-only">Search by name or ticker</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name or ticker"
          autoComplete="off"
          className="h-14 w-full rounded-2xl border-2 border-line bg-milk pl-12 pr-4 text-lg text-charcoal outline-none transition-colors duration-200 placeholder:text-subtle focus:border-accent"
        />
      </label>

      {popular.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Popular coins">
          {popular.map((t) => (
            <button
              key={t.symbol}
              type="button"
              onClick={() => choose(t.symbol)}
              aria-pressed={t.symbol === selected}
              className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-3 pr-4 text-base font-bold transition-colors duration-200 ${
                t.symbol === selected ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-charcoal'
              }`}
            >
              <TokenLogo symbol={t.symbol} src={t.image} className="h-6 w-6" />
              {t.symbol}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-5 -mx-2 max-h-[22rem] overflow-y-auto border-t border-line pt-2" aria-label="All coins">
        {shown.map((t) => {
          const up = t.change24h >= 0;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => choose(t.symbol)}
                aria-current={t.symbol === selected ? 'true' : undefined}
                className={`flex min-h-16 w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors duration-200 hover:bg-milk ${
                  t.symbol === selected ? 'bg-milk' : ''
                }`}
              >
                <TokenLogo symbol={t.symbol} src={t.image} className="h-10 w-10" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-bold leading-tight">{t.name}</span>
                  <span className="block text-base text-subtle">{t.symbol}</span>
                </span>
                <span className="text-right">
                  <span className="block font-mono text-base tabular-nums">{formatUsd(t.price)}</span>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2 font-mono text-sm tabular-nums ${
                      up ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                    }`}
                  >
                    {up ? '▲' : '▼'} {formatPercent(t.change24h)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="px-2 py-6 text-center text-lg text-subtle">No coins match "{query.trim()}".</li>
        )}
      </ul>
    </Modal>
  );
}
