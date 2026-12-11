import { useId, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import type { Currency } from '../../types/market';
import { formatPrice } from '../../utils/format';

type Side = 'money' | 'coin';

/** Digits and at most one decimal point. */
function clean(text: string): string {
  const only = text.replace(/,/g, '.').replace(/[^\d.]/g, '');
  const [whole = '', ...rest] = only.split('.');
  return rest.length ? `${whole}.${rest.join('')}` : whole;
}

function toText(value: number, decimals: number): string {
  if (!(value > 0)) return '';
  return value.toFixed(decimals).replace(/\.?0+$/, '');
}

/** Money ↔ coin calculator at today's price, in the selected currency. */
export function Converter({ symbol, price, currency }: { symbol: string; price: number; currency: Currency }) {
  const [text, setText] = useState('100');
  const [edited, setEdited] = useState<Side>('money');
  const moneyId = useId();
  const coinId = useId();

  const typed = Number(text) || 0;
  const moneyText = edited === 'money' ? text : toText(typed * price, 2);
  const coinText = edited === 'coin' ? text : price > 0 ? toText(typed / price, price >= 1000 ? 8 : 6) : '';

  const field =
    'h-14 w-full rounded-2xl border-2 border-line bg-white pl-4 pr-20 text-xl tabular-nums text-charcoal outline-none transition-colors duration-200 focus:border-accent';

  return (
    <section aria-labelledby="converter-heading" className="rounded-3xl bg-milk p-5 md:p-6">
      <h2 id="converter-heading" className="font-display text-xl font-semibold tracking-[-0.02em]">
        Converter
      </h2>
      <p className="mt-1 text-lg text-subtle">At today's price of {formatPrice(price, currency)} per {symbol}.</p>

      <div className="mt-5 grid gap-3">
        <div>
          <label htmlFor={moneyId} className="mb-1 block text-lg font-bold">
            Amount in {currency.toUpperCase()}
          </label>
          <div className="relative">
            <input
              id={moneyId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={moneyText}
              onChange={(e) => {
                setEdited('money');
                setText(clean(e.target.value));
              }}
              className={field}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-subtle">
              {currency.toUpperCase()}
            </span>
          </div>
        </div>

        <ArrowDownUp aria-hidden="true" className="mx-auto h-5 w-5 text-subtle" />

        <div>
          <label htmlFor={coinId} className="mb-1 block text-lg font-bold">
            Amount in {symbol}
          </label>
          <div className="relative">
            <input
              id={coinId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={coinText}
              onChange={(e) => {
                setEdited('coin');
                setText(clean(e.target.value));
              }}
              className={field}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-subtle">{symbol}</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-base text-subtle">For guidance only. The price when you buy may be slightly different.</p>
    </section>
  );
}
