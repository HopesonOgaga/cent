import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import type { Currency, GlobalStats as Stats } from '../../types/market';
import { glossary } from '../../data/marketGlossary';
import { formatCompactMoney, formatFullMoney, formatInteger } from '../../utils/format';
import { InfoTooltip } from './InfoTooltip';
import { PriceChange } from './PriceChange';
import { SkeletonStatCard } from './Skeletons';

/** The final value is in the markup; on first load it counts up to it once. */
function CountUp({ value, format, animate }: { value: number; format: (n: number) => string; animate: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !animate || prefersReducedMotion()) return;
      const counter = { n: 0 };
      gsap.to(counter, {
        n: value,
        duration: 1.4,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = format(counter.n);
        },
        onComplete: () => {
          el.textContent = format(value);
        },
      });
    },
    { scope: ref },
  );
  const text = format(value);
  // Keyed by text: a later refresh swaps in a fresh node instead of fighting the tween.
  return (
    <span key={text} ref={ref} className="tabular-nums">
      {text}
    </span>
  );
}

function Card({ title, info, children }: { title: string; info: string; children: ReactNode }) {
  return (
    <div data-stat-card className="rounded-3xl border border-line bg-white p-6">
      <h2 className="flex items-center gap-2 text-lg text-subtle">
        {title}
        <InfoTooltip label={`What is ${title.toLowerCase()}?`} text={info} />
      </h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

/** Set once the numbers have counted up (children's tweens start before this parent effect runs). */
let statsCounted = false;

/** Four CoinGecko-style stat cards. */
export function GlobalStats({ stats, currency }: { stats?: Stats; currency: Currency }) {
  const root = useRef<HTMLDivElement>(null);
  // Count up only the first time data arrives, never on refetches.
  const animate = Boolean(stats) && !statsCounted;

  useGSAP(
    () => {
      if (!stats) return;
      statsCounted = true;
      if (prefersReducedMotion()) return;
      gsap.from('[data-stat-card]', { y: 16, opacity: 0, duration: 0.6, stagger: 0.08, ease: EASE.out });
    },
    { scope: root, dependencies: [Boolean(stats)] },
  );

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <SkeletonStatCard key={i} />
        ))}
      </div>
    );
  }

  const money = (n: number): string => formatCompactMoney(n, currency);

  return (
    <div ref={root} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card title="Total market cap" info={glossary.totalMarketCap}>
        <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.02em]" title={formatFullMoney(stats.totalMarketCap, currency)}>
          <CountUp value={stats.totalMarketCap} format={money} animate={animate} />
        </p>
        <p className="mt-2 text-lg">
          <PriceChange value={stats.marketCapChange24h} /> <span className="text-subtle">24h</span>
        </p>
      </Card>

      <Card title="24h trading volume" info={glossary.volume}>
        <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.02em]" title={formatFullMoney(stats.totalVolume24h, currency)}>
          <CountUp value={stats.totalVolume24h} format={money} animate={animate} />
        </p>
        <p className="mt-2 text-lg text-subtle">Bought and sold today</p>
      </Card>

      <Card title="Bitcoin dominance" info={glossary.btcDominance}>
        <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.02em]">
          <CountUp value={stats.btcDominance} format={(n) => `${n.toFixed(1)}%`} animate={animate} />
        </p>
        <div
          role="meter"
          aria-label="Bitcoin dominance"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(stats.btcDominance)}
          className="mt-4 h-2 overflow-hidden rounded-full bg-milk"
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, stats.btcDominance)}%` }} />
        </div>
      </Card>

      <Card title="Coins tracked" info={glossary.coinsTracked}>
        <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.02em]">
          <CountUp value={stats.coinsTracked} format={(n) => formatInteger(n)} animate={animate} />
        </p>
        <p className="mt-2 text-lg text-subtle">Different coins</p>
      </Card>
    </div>
  );
}
