import type { JSX, ReactNode } from 'react';
import { BellRing, BookOpen, PiggyBank, Type } from 'lucide-react';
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

/** A spending ring: three plain groups, drawn as SVG strokes. */
function Spending() {
  const segments = [
    { label: 'Home', value: 980, opacity: 1 },
    { label: 'Food', value: 412, opacity: 0.55 },
    { label: 'Travel', value: 120, opacity: 0.25 },
  ];
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const circumference = 2 * Math.PI * 15.9;
  let offset = 0;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 36 36" className="h-20 w-20 shrink-0 -rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeOpacity={0.08} strokeWidth={4} />
        {segments.map((s) => {
          const length = (s.value / total) * circumference;
          const dash = `${Math.max(length - 1.2, 0)} ${circumference}`;
          const el = (
            <circle
              key={s.label}
              cx="18"
              cy="18"
              r="15.9"
              fill="none"
              stroke="currentColor"
              strokeOpacity={s.opacity}
              strokeWidth={4}
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="round"
            />
          );
          offset += length;
          return el;
        })}
      </svg>
      <div className="min-w-0 flex-1">
        <MonoLabel>This month</MonoLabel>
        <p className="font-display text-xl font-semibold">$1,512</p>
        <ul className="mt-1 space-y-0.5 text-sm">
          {segments.map((s) => (
            <li key={s.label} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-ink" style={{ opacity: s.opacity }} />
              <span className="flex-1">{s.label}</span>
              <span className="font-mono">${s.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Bill() {
  return (
    <div className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
        <BellRing className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <MonoLabel>Reminder</MonoLabel>
          <span className="font-mono text-[0.6875rem]">now</span>
        </div>
        <p className="mt-0.5 font-display text-base font-semibold leading-tight">Electricity bill in 3 days</p>
        <p className="text-sm">$64.20 · Paid from Everyday</p>
        <div className="mt-2 flex gap-2 text-sm font-bold">
          <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-white">Pay now</span>
          <span className="whitespace-nowrap rounded-full border border-ink/20 px-3 py-1">Later</span>
        </div>
      </div>
    </div>
  );
}

function Savings() {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-white">
          <PiggyBank className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div>
          <MonoLabel>Holiday fund</MonoLabel>
          <p className="font-display text-xl font-semibold leading-tight">
            $640 <span className="text-base font-normal">of $1,000</span>
          </p>
        </div>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full w-[64%] rounded-full bg-ink" />
      </div>
      <p className="mt-2 font-mono text-xs">+$20 every Friday · on track</p>
    </div>
  );
}

function TextSize() {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Type className="h-4 w-4" strokeWidth={2} />
        <MonoLabel>Text size</MonoLabel>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-ink/[0.06] p-1">
        <span className="rounded-lg py-1 text-center text-sm">Aa</span>
        <span className="rounded-lg py-1 text-center text-lg">Aa</span>
        <span className="rounded-lg bg-ink py-1 text-center text-2xl font-bold leading-tight text-white">Aa</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-bold">Easy mode</span>
        <span className="flex h-7 w-12 items-center justify-end rounded-full bg-ink p-1">
          <span className="h-5 w-5 rounded-full bg-white" />
        </span>
      </div>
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
      <p className="mt-2 font-display text-lg font-semibold leading-snug">What is a rainy-day fund?</p>
      <p className="mt-1 text-sm leading-snug">Money set aside for surprises, so a broken boiler isn&apos;t a crisis.</p>
      <div className="mt-3 flex gap-1.5">
        {[1, 1, 1, 0, 0].map((done, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${done ? 'bg-ink' : 'bg-ink/15'}`} />
        ))}
      </div>
    </div>
  );
}

const MOCKS: Record<MockKind, () => JSX.Element> = {
  spending: Spending,
  bill: Bill,
  savings: Savings,
  textSize: TextSize,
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
