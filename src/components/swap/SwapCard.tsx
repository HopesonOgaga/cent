import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDownUp, ChevronDown, Settings2 } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { useMarketTokens, type RateStatus } from '../../hooks/useMarketTokens';
import type { MarketToken } from '../../services/swapTokens';
import { DEMO_START_BALANCES, swapSettings } from '../../data/swap';
import { formatAmount, formatUsd, parseAmount, quotePay, quoteReceive, toInputValue } from '../../lib/swapMath';
import { TokenLogo } from './TokenLogo';
import { TokenSelectModal } from './TokenSelectModal';
import { ConfirmSwapModal, type LockedQuote } from './ConfirmSwapModal';

type Side = 'pay' | 'receive';

const BALANCES_KEY = 'steadfast.swap.balances';

function readBalances(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(BALANCES_KEY) ?? 'null');
    if (typeof parsed === 'object' && parsed !== null) return parsed as Record<string, number>;
  } catch {
    /* broken: start over */
  }
  return { ...DEMO_START_BALANCES };
}

/** Digits and at most one decimal point. */
function cleanAmount(text: string): string {
  const only = text.replace(/,/g, '.').replace(/[^\d.]/g, '');
  const [whole = '', ...rest] = only.split('.');
  return rest.length ? `${whole}.${rest.join('')}` : whole;
}

const STATUS_TEXT: Record<RateStatus, string> = {
  loading: 'Fetching rates…',
  live: 'Live rate',
  delayed: 'Rate delayed',
  unavailable: 'Rates unavailable',
};

/** Pulsing dot + label + a ring that empties until the next refresh. */
function LiveStatus({ status, secondsLeft }: { status: RateStatus; secondsLeft: number }) {
  const live = status === 'live';
  const r = 7;
  const circumference = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, secondsLeft / (swapSettings.refreshMs / 1000)));
  return (
    <p className="flex items-center gap-2 text-base text-subtle">
      <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
        {live && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${live ? 'bg-success' : 'bg-muted'}`} />
      </span>
      <span aria-live="polite">{STATUS_TEXT[status]}</span>
      {status !== 'loading' && status !== 'unavailable' && (
        <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] -rotate-90" aria-hidden="true">
          <circle cx="9" cy="9" r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth="2" />
          <circle
            cx="9"
            cy="9"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none"
          />
        </svg>
      )}
      {status !== 'loading' && status !== 'unavailable' && <span className="sr-only">Refreshes in {secondsLeft} seconds</span>}
    </p>
  );
}

function TokenPill({ token, symbol, onClick, label }: { token?: MarketToken; symbol: string; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 text-lg font-bold shadow-[0_1px_2px_rgb(17_17_17/0.06)] transition-colors duration-200 hover:border-charcoal"
    >
      <TokenLogo symbol={symbol} src={token?.image} className="h-8 w-8" />
      {symbol}
      <ChevronDown aria-hidden="true" className="h-5 w-5 text-subtle" strokeWidth={2} />
      <span className="sr-only">: {label}</span>
    </button>
  );
}

/**
 * Demo swap widget: live rates (CoinGecko + Binance), two-way amounts,
 * slippage settings, fee breakdown, and a confirm → receipt flow.
 * No real funds move; balances are kept on this device.
 */
export function SwapCard() {
  const { tokens, status, nextRefreshAt, now } = useMarketTokens();
  const [paySymbol, setPaySymbol] = useState<string>(swapSettings.defaultPay);
  const [receiveSymbol, setReceiveSymbol] = useState<string>(swapSettings.defaultReceive);
  const [text, setText] = useState('');
  const [edited, setEdited] = useState<Side>('pay');
  const [slippage, setSlippage] = useState<number>(swapSettings.defaultSlippage);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inverted, setInverted] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [picker, setPicker] = useState<Side | null>(null);
  const [quote, setQuote] = useState<LockedQuote | null>(null);
  const [quoteKey, setQuoteKey] = useState(0);
  const [balances, setBalances] = useState<Record<string, number>>(readBalances);

  const root = useRef<HTMLDivElement>(null);
  const flipIcon = useRef<SVGSVGElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const payId = useId();
  const receiveId = useId();
  const detailsId = useId();

  const pay = tokens.find((t) => t.symbol === paySymbol);
  const receive = tokens.find((t) => t.symbol === receiveSymbol);
  const fee = swapSettings.fee;

  // The side the user typed in is the source of truth; the other side is derived, so it follows live prices.
  const typed = parseAmount(text);
  const payAmount = edited === 'pay' ? typed : pay && receive ? quotePay(typed, pay.price, receive.price, fee) : 0;
  const receiveAmount = edited === 'receive' ? typed : pay && receive ? quoteReceive(typed, pay.price, receive.price, fee) : 0;
  const payText = edited === 'pay' ? text : toInputValue(payAmount);
  const receiveText = edited === 'receive' ? text : toInputValue(receiveAmount);

  const rate = pay && receive ? pay.price / receive.price : 0;
  const rawReceive = receiveAmount / (1 - fee);
  const feeAmount = rawReceive - receiveAmount;
  const minReceived = receiveAmount * (1 - slippage);
  const balance = balances[paySymbol] ?? 0;
  const secondsLeft = Math.max(0, Math.ceil((nextRefreshAt - now) / 1000));

  // Card fades up on load.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-swap-card]', { y: 16, opacity: 0, duration: 0.6, ease: EASE.out });
    },
    { scope: root },
  );

  // Close the settings popover on an outside click or Escape.
  useEffect(() => {
    if (!settingsOpen) return;
    const onDown = (e: PointerEvent): void => {
      if (!settingsRef.current?.contains(e.target as Node)) setSettingsOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [settingsOpen]);

  const type = (side: Side, value: string): void => {
    setEdited(side);
    setText(cleanAmount(value));
  };

  const flip = (): void => {
    setPaySymbol(receiveSymbol);
    setReceiveSymbol(paySymbol);
    if (flipIcon.current && !prefersReducedMotion()) {
      gsap.fromTo(flipIcon.current, { rotate: 0 }, { rotate: 180, duration: 0.4, ease: EASE.out });
    }
  };

  const select = (side: Side, symbol: string): void => {
    const other = side === 'pay' ? receiveSymbol : paySymbol;
    if (symbol === other) {
      flip();
      return;
    }
    if (side === 'pay') setPaySymbol(symbol);
    else setReceiveSymbol(symbol);
  };

  const fillUsd = (usd: number): void => {
    if (!pay) return;
    type('pay', toInputValue(usd / pay.price));
  };

  const openConfirm = (): void => {
    if (!pay || !receive) return;
    setQuote({ pay, receive, payAmount, receiveAmount, feeAmount, minReceived, slippage });
    setQuoteKey((k) => k + 1);
  };

  const settle = (q: LockedQuote): void => {
    setBalances((current) => {
      const next = {
        ...current,
        [q.pay.symbol]: Math.max(0, (current[q.pay.symbol] ?? 0) - q.payAmount),
        [q.receive.symbol]: (current[q.receive.symbol] ?? 0) + q.receiveAmount,
      };
      try {
        localStorage.setItem(BALANCES_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: balances still update for this visit */
      }
      return next;
    });
  };

  const newSwap = (): void => {
    setQuote(null);
    setText('');
    setEdited('pay');
  };

  const ready = Boolean(pay && receive);
  const tooMuch = payAmount > balance + 1e-12;
  const cta = !ready
    ? status === 'unavailable'
      ? 'Rates unavailable, retrying…'
      : 'Fetching rates…'
    : payAmount <= 0
      ? 'Enter an amount'
      : tooMuch
        ? `Not enough ${paySymbol}`
        : `Swap ${paySymbol} for ${receiveSymbol}`;
  const canSwap = ready && payAmount > 0 && !tooMuch;

  const rateText = !ready
    ? '—'
    : inverted
      ? `1 ${receiveSymbol} = ${formatAmount(1 / rate)} ${paySymbol}`
      : `1 ${paySymbol} = ${formatAmount(rate)} ${receiveSymbol}`;

  const box = 'rounded-3xl bg-milk p-5 transition-shadow duration-200 focus-within:shadow-[0_0_0_2px_#1f150c]';
  const amountInput =
    'w-full min-w-0 bg-transparent font-display text-[2.25rem] font-semibold leading-tight tracking-[-0.03em] text-charcoal outline-none placeholder:text-muted';

  return (
    <div ref={root}>
      <section
        data-swap-card
        aria-labelledby="swap-heading"
        className="mx-auto w-full max-w-[440px] rounded-3xl border border-line bg-white p-4 shadow-[0_24px_60px_-30px_rgb(17_17_17/0.3)] sm:p-5"
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-3 px-1">
          <div>
            <h1 id="swap-heading" className="font-display text-[1.75rem] font-semibold tracking-[-0.03em]">
              Swap
            </h1>
            <LiveStatus status={status} secondsLeft={secondsLeft} />
          </div>
          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-expanded={settingsOpen}
              aria-controls="swap-settings"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-200 hover:bg-milk"
            >
              <Settings2 aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
              <span className="sr-only">Swap settings</span>
            </button>
            {settingsOpen && (
              <div
                id="swap-settings"
                className="absolute right-0 top-14 z-20 w-64 rounded-2xl border border-line bg-white p-4 shadow-[0_20px_40px_-20px_rgb(17_17_17/0.35)]"
              >
                <p id="slippage-label" className="text-base font-bold">
                  Slippage tolerance
                </p>
                <div role="radiogroup" aria-labelledby="slippage-label" className="mt-3 grid grid-cols-3 gap-2">
                  {swapSettings.slippageOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={slippage === option}
                      onClick={() => setSlippage(option)}
                      className={`min-h-12 rounded-full border text-base font-bold transition-colors duration-200 ${
                        slippage === option ? 'border-ink bg-ink text-white' : 'border-line hover:border-charcoal'
                      }`}
                    >
                      {(option * 100).toFixed(1)}%
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-base text-subtle">If the price moves more than this, the swap stops.</p>
              </div>
            )}
          </div>
        </div>

        {/* You pay */}
        <div>
          <div className={box}>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={payId} className="text-base font-bold text-subtle">
                You pay
              </label>
              <p className="text-base text-subtle">
                Balance: <span className="font-mono tabular-nums">{formatAmount(balance)}</span>
              </p>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                id={payId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={payText}
                onChange={(e) => type('pay', e.target.value)}
                className={amountInput}
              />
              <TokenPill token={pay} symbol={paySymbol} onClick={() => setPicker('pay')} label="choose the coin you pay with" />
            </div>
            <p className="mt-1 text-base text-subtle">{pay ? formatUsd(payAmount * pay.price) : '$0.00'}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick amounts">
              {swapSettings.presetsUsd.map((usd) => (
                <button
                  key={usd}
                  type="button"
                  disabled={!pay}
                  onClick={() => fillUsd(usd)}
                  className="min-h-10 rounded-full border border-line bg-white px-4 text-base font-bold transition-colors duration-200 hover:border-charcoal disabled:opacity-50"
                >
                  ${usd.toLocaleString('en-US')}
                </button>
              ))}
              <button
                type="button"
                disabled={balance <= 0}
                onClick={() => type('pay', toInputValue(balance))}
                className="min-h-10 rounded-full border border-line bg-white px-4 text-base font-bold transition-colors duration-200 hover:border-charcoal disabled:opacity-50"
              >
                MAX
              </button>
            </div>
          </div>

          {/* Direction toggle, sitting on the line between the two boxes */}
          <div className="relative z-10 h-1.5">
            <button
              type="button"
              onClick={flip}
              className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-milk text-charcoal transition-colors duration-200 hover:bg-line"
            >
              <ArrowDownUp ref={flipIcon} aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
              <span className="sr-only">
                Switch: pay with {receiveSymbol}, receive {paySymbol}
              </span>
            </button>
          </div>

          {/* You receive */}
          <div className={box}>
            <label htmlFor={receiveId} className="text-base font-bold text-subtle">
              You receive
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                id={receiveId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={receiveText}
                onChange={(e) => type('receive', e.target.value)}
                className={amountInput}
              />
              <TokenPill
                token={receive}
                symbol={receiveSymbol}
                onClick={() => setPicker('receive')}
                label="choose the coin you receive"
              />
            </div>
            <p className="mt-1 text-base text-subtle">{receive ? formatUsd(receiveAmount * receive.price) : '$0.00'}</p>
          </div>
        </div>

        {/* Rate bar + details */}
        <div className="mt-3 rounded-2xl border border-line">
          <div className="flex items-center justify-between gap-2 pl-4 pr-1">
            <button
              type="button"
              onClick={() => setInverted((v) => !v)}
              disabled={!ready}
              className="min-h-12 min-w-0 truncate text-left font-mono text-base tabular-nums text-charcoal"
            >
              {rateText}
              <span className="sr-only"> (tap to show the rate the other way round)</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailsOpen((o) => !o)}
              aria-expanded={detailsOpen}
              aria-controls={detailsId}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors duration-200 hover:bg-milk"
            >
              <ChevronDown
                aria-hidden="true"
                className={`h-5 w-5 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                  detailsOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={2}
              />
              <span className="sr-only">{detailsOpen ? 'Hide' : 'Show'} fee details</span>
            </button>
          </div>
          <div
            id={detailsId}
            inert={!detailsOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
              detailsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <dl className="mx-4 divide-y divide-line border-t border-line pb-1 text-base">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-subtle">Platform fee ({(fee * 100).toFixed(1)}%)</dt>
                  <dd className="text-right font-mono tabular-nums">
                    {receiveAmount > 0 ? `${formatAmount(feeAmount)} ${receiveSymbol}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-subtle">Minimum received ({(slippage * 100).toFixed(1)}%)</dt>
                  <dd className="text-right font-mono tabular-nums">
                    {receiveAmount > 0 ? `${formatAmount(minReceived)} ${receiveSymbol}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-subtle">Estimated arrival</dt>
                  <dd className="font-mono">{swapSettings.estimatedArrival}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openConfirm}
          disabled={!canSwap}
          className="btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:bg-line disabled:text-subtle disabled:hover:bg-line"
        >
          {cta}
        </button>
        <p className="mt-3 text-center text-base text-subtle">Demo with live prices. No real crypto moves.</p>
      </section>

      <TokenSelectModal
        open={picker !== null}
        onClose={() => setPicker(null)}
        tokens={tokens}
        selected={picker === 'receive' ? receiveSymbol : paySymbol}
        onSelect={(symbol) => picker && select(picker, symbol)}
        title={picker === 'receive' ? 'You receive' : 'You pay'}
      />

      {quote && (
        <ConfirmSwapModal
          key={quoteKey}
          quote={quote}
          open
          onClose={() => setQuote(null)}
          onSwapped={settle}
          onNewSwap={newSwap}
        />
      )}
    </div>
  );
}
