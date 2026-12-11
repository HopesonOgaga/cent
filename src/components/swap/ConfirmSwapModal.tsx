import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { MarketToken } from '../../services/swapTokens';
import { swapSettings } from '../../data/swap';
import { formatAmount, formatUsd } from '../../lib/swapMath';
import { Spinner } from '../auth/Spinner';
import { SuccessCheck } from '../auth/SuccessCheck';
import { Modal } from './Modal';
import { TokenLogo } from './TokenLogo';

/** A quote frozen when the confirmation opens: live prices may move, this doesn't. */
export interface LockedQuote {
  pay: MarketToken;
  receive: MarketToken;
  payAmount: number;
  receiveAmount: number;
  /** In the receive token. */
  feeAmount: number;
  minReceived: number;
  slippage: number;
}

type Phase = 'review' | 'swapping' | 'done';

interface ConfirmSwapModalProps {
  quote: LockedQuote;
  open: boolean;
  onClose: () => void;
  /** Called once the demo swap "settles": update the balances here. */
  onSwapped: (quote: LockedQuote) => void;
  onNewSwap: () => void;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-base text-subtle">{label}</dt>
      <dd className="text-right font-mono text-base tabular-nums text-charcoal">{value}</dd>
    </div>
  );
}

function Leg({ token, amount, caption }: { token: MarketToken; amount: number; caption: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-milk p-4">
      <TokenLogo symbol={token.symbol} src={token.image} className="h-11 w-11" />
      <div className="min-w-0">
        <p className="text-base text-subtle">{caption}</p>
        <p className="truncate font-display text-2xl font-semibold tabular-nums tracking-[-0.02em]">
          {formatAmount(amount)} {token.symbol}
        </p>
        <p className="text-base text-subtle">{formatUsd(amount * token.price)}</p>
      </div>
    </div>
  );
}

/** Review the locked quote → "Confirm swap" → spinner → receipt. Demo only: nothing real moves. */
export function ConfirmSwapModal({ quote, open, onClose, onSwapped, onNewSwap }: ConfirmSwapModalProps) {
  const [phase, setPhase] = useState<Phase>('review');
  const { pay, receive } = quote;
  const rate = (pay.price / receive.price) * (1 - swapSettings.fee);

  const confirm = (): void => {
    setPhase('swapping');
    window.setTimeout(() => {
      onSwapped(quote);
      setPhase('done');
    }, swapSettings.demoSwapMs);
  };

  const details = (
    <dl className="mt-5 divide-y divide-line border-y border-line">
      <Row label="Rate" value={`1 ${pay.symbol} = ${formatAmount(rate)} ${receive.symbol}`} />
      <Row
        label={`Fee (${(swapSettings.fee * 100).toFixed(1)}%)`}
        value={`${formatAmount(quote.feeAmount)} ${receive.symbol}`}
      />
      <Row label={`Minimum received (${(quote.slippage * 100).toFixed(1)}% slippage)`} value={`${formatAmount(quote.minReceived)} ${receive.symbol}`} />
      <Row label="Estimated arrival" value={swapSettings.estimatedArrival} />
    </dl>
  );

  const done = phase === 'done';

  return (
    <Modal
      open={open}
      onClose={done ? onNewSwap : onClose}
      title={done ? 'Swap complete' : 'Confirm swap'}
      locked={phase === 'swapping'}
    >
      {done ? (
        <>
          <div role="status" className="text-center">
            <div className="flex justify-center">
              <SuccessCheck />
            </div>
            <p className="mt-4 text-xl">
              You swapped <strong>{formatAmount(quote.payAmount)} {pay.symbol}</strong> for{' '}
              <strong>
                {formatAmount(quote.receiveAmount)} {receive.symbol}
              </strong>
              .
            </p>
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <TokenLogo symbol={pay.symbol} src={pay.image} className="h-9 w-9" />
            <ArrowDown aria-hidden="true" className="h-5 w-5 -rotate-90 text-subtle" />
            <TokenLogo symbol={receive.symbol} src={receive.image} className="h-9 w-9" />
          </div>
          {details}
          <p className="mt-4 text-base text-subtle">
            This was a demo swap: no real crypto moved. Your demo balances are updated.
          </p>
          <button type="button" onClick={onNewSwap} className="btn-primary mt-6 w-full">
            New swap
          </button>
        </>
      ) : (
        <>
          <div className="relative grid gap-2">
            <Leg token={pay} amount={quote.payAmount} caption="You pay" />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-milk"
            >
              <ArrowDown className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <Leg token={receive} amount={quote.receiveAmount} caption="You receive (estimated)" />
          </div>
          {details}
          <p className="mt-4 text-base text-subtle">
            Quote locked at the live price. If the price moves more than your slippage, the swap stops and nothing is taken.
          </p>
          <button
            type="button"
            onClick={confirm}
            disabled={phase === 'swapping'}
            aria-busy={phase === 'swapping'}
            className="btn-primary mt-6 w-full disabled:cursor-wait disabled:opacity-80"
          >
            {phase === 'swapping' ? (
              <>
                <Spinner />
                Swapping…
              </>
            ) : (
              'Confirm swap'
            )}
          </button>
        </>
      )}
    </Modal>
  );
}
