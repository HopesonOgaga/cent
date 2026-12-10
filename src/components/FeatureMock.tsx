import type { JSX, ReactNode } from 'react';
import { BellRing, BookOpen, Repeat } from 'lucide-react';
import { AddressTypeOn } from './AddressTypeOn';
import type { FeatureMock as MockKind } from '../content';

interface FeatureMockProps {
  kind: MockKind;
  className?: string;
}

function Shell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`glass w-[16.5rem] rounded-[1.25rem] p-4 text-base leading-snug text-ink ${className}`}>
      {children}
    </div>
  );
}

function MonoLabel({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em]">{children}</p>;
}

/** Buy in 3 taps: coin, amount, confirm. */
function Buy() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <MonoLabel>Buy Bitcoin</MonoLabel>
        <span className="font-mono text-xs">Step 3 of 3</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-lg font-semibold text-white">₿</span>
        <div>
          <p className="font-display text-2xl font-semibold leading-none">$50.00</p>
          <p className="mt-1 font-mono text-xs">≈ 0.00074 BTC · fee $0.75</p>
        </div>
      </div>
      <div className="mt-3 flex gap-1.5">
        {[1, 1, 1].map((_, i) => (
          <span key={i} className="h-1.5 flex-1 rounded-full bg-ink" />
        ))}
      </div>
      <span className="mt-3 block rounded-full bg-ink py-1.5 text-center text-sm font-bold text-white">Confirm</span>
    </div>
  );
}

/** Send safely: the address types itself, then gets checked. */
function Send() {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <MonoLabel>Send USDC</MonoLabel>
        <span className="font-mono text-xs">$120.00</span>
      </div>
      <AddressTypeOn />
    </div>
  );
}

function Alert() {
  return (
    <div className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
        <BellRing className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <MonoLabel>Price alert</MonoLabel>
          <span className="font-mono text-[0.6875rem]">now</span>
        </div>
        <p className="mt-0.5 font-display text-base font-semibold leading-tight">Ethereum reached your price</p>
        <p className="text-sm">$3,300.00 · the alert you set</p>
        <div className="mt-2 flex gap-2 text-sm font-bold">
          <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-white">View</span>
          <span className="whitespace-nowrap rounded-full border border-ink/20 px-3 py-1">Dismiss</span>
        </div>
      </div>
    </div>
  );
}

function Recurring() {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-white">
          <Repeat className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div>
          <MonoLabel>Weekly buy</MonoLabel>
          <p className="font-display text-xl font-semibold leading-tight">
            $25 <span className="text-base font-normal">of Bitcoin</span>
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span
            key={i}
            className={`rounded-md py-1 text-center font-mono text-xs ${i === 0 ? 'bg-ink text-white' : 'bg-ink/[0.06]'}`}
          >
            {d}
          </span>
        ))}
      </div>
      <p className="mt-2 font-mono text-xs">Every Monday · pause any time</p>
    </div>
  );
}

function Lesson() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" strokeWidth={2} />
          <MonoLabel>2-minute lesson</MonoLabel>
        </div>
        <span className="font-mono text-xs">3 / 5</span>
      </div>
      <p className="mt-2 font-display text-lg font-semibold leading-snug">What is a wallet?</p>
      <p className="mt-1 text-sm leading-snug">Your secure place to keep crypto — like a purse that only you can open.</p>
      <div className="mt-3 flex gap-1.5">
        {[1, 1, 1, 0, 0].map((done, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${done ? 'bg-ink' : 'bg-ink/15'}`} />
        ))}
      </div>
    </div>
  );
}

const MOCKS: Record<MockKind, () => JSX.Element> = {
  buy: Buy,
  send: Send,
  alert: Alert,
  recurring: Recurring,
  lesson: Lesson,
};

/** A small, illustrative phone-UI snippet. Decorative: the panel text says the same thing. */
export function FeatureMock({ kind, className }: FeatureMockProps) {
  const Mock = MOCKS[kind];
  return (
    <Shell className={className}>
      <Mock />
    </Shell>
  );
}
