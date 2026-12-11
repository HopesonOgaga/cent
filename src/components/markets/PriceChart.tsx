import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { useCoinChart } from '../../hooks/useMarketQueries';
import { TIME_RANGES, type ChartPoint, type Currency, type TimeRange } from '../../types/market';
import { formatPrice } from '../../utils/format';
import { SkeletonBlock } from './Skeletons';

const RANGE_LABEL: Record<TimeRange, string> = { '24h': '24H', '7d': '7D', '1m': '1M', '3m': '3M', '1y': '1Y', all: 'All' };
const RANGE_WORDS: Record<TimeRange, string> = {
  '24h': 'the last 24 hours',
  '7d': 'the last 7 days',
  '1m': 'the last month',
  '3m': 'the last 3 months',
  '1y': 'the last year',
  all: 'all time',
};
const ACCENT = '#1f150c';

function formatWhen(time: number, range: TimeRange): string {
  const d = new Date(time);
  return range === '24h'
    ? d.toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Hover/touch tooltip: date and price. Recharts passes `active` and `payload`. */
function ChartTooltip({
  active,
  payload,
  range,
  currency,
}: Partial<TooltipContentProps<number, string>> & { range: TimeRange; currency: Currency }) {
  const p = payload?.[0]?.payload as ChartPoint | undefined;
  if (!active || !p) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 shadow-[0_10px_30px_-12px_rgb(17_17_17/0.35)]">
      <p className="text-base text-subtle">{formatWhen(p.time, range)}</p>
      <p className="text-lg font-bold tabular-nums">{formatPrice(p.price, currency)}</p>
    </div>
  );
}

/** Price chart with range tabs; the line draws itself in; hover/touch shows date and price. */
export function PriceChart({ id, name, currency }: { id: string; name: string; currency: Currency }) {
  const [range, setRange] = useState<TimeRange>('7d');
  const chart = useCoinChart(id, range, currency);
  const wrapRef = useRef<HTMLDivElement>(null);
  const gradientId = useId().replace(/:/g, '');
  const points: ChartPoint[] = useMemo(() => chart.data ?? [], [chart.data]);

  const summary = useMemo(() => {
    if (points.length < 2) return '';
    const prices = points.map((p) => p.price);
    const start = prices[0] ?? 0;
    const end = prices[prices.length - 1] ?? 0;
    return `${name} over ${RANGE_WORDS[range]}: from ${formatPrice(start, currency)} to ${formatPrice(end, currency)}. Highest ${formatPrice(
      Math.max(...prices),
      currency,
    )}, lowest ${formatPrice(Math.min(...prices), currency)}.`;
  }, [points, name, range, currency]);

  // Draw the line in (stroke-dashoffset) whenever a new series arrives. Recharts renders after measuring, so wait for the path.
  useEffect(() => {
    if (points.length < 2 || prefersReducedMotion()) return;
    let frame = 0;
    let tries = 0;
    const draw = (): void => {
      const line = wrapRef.current?.querySelector<SVGPathElement>('.recharts-area-curve');
      if (!line) {
        if (tries++ < 20) frame = requestAnimationFrame(draw);
        return;
      }
      const length = line.getTotalLength();
      gsap.fromTo(line, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' });
      const area = wrapRef.current?.querySelector('.recharts-area-area');
      if (area) gsap.fromTo(area, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.4 });
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [points]);

  const first = points[0]?.price ?? 0;
  const lastPrice = points[points.length - 1]?.price ?? 0;

  return (
    <section aria-labelledby="chart-heading" className="rounded-3xl border border-line bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="chart-heading" className="font-display text-xl font-semibold tracking-[-0.02em]">
          Price chart
        </h2>
        <div role="group" aria-label="Time range" className="inline-flex flex-wrap gap-1 rounded-full bg-milk p-1">
          {TIME_RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={r === range}
              onClick={() => setRange(r)}
              className={`min-h-12 min-w-12 rounded-full px-3 text-base font-bold transition-colors duration-200 ${
                r === range ? 'bg-white text-charcoal shadow-[0_2px_10px_-2px_rgb(17_17_17/0.18)]' : 'text-subtle hover:text-charcoal'
              }`}
            >
              {RANGE_LABEL[r]}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrapRef} className="mt-5 h-[320px]" aria-hidden={points.length > 1 ? true : undefined}>
        {chart.isPending ? (
          <SkeletonBlock className="h-full w-full rounded-2xl" />
        ) : chart.isError && points.length < 2 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl bg-milk p-6 text-center">
            <p className="text-lg">
              {range === 'all' || range === '1y'
                ? "This range isn't available right now. Please try a shorter one."
                : "We can't load the chart right now."}
            </p>
            <button type="button" onClick={() => void chart.refetch()} className="inline-flex min-h-12 items-center rounded-full border-2 border-ink px-5 text-lg font-bold">
              Try again
            </button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.16} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" hide />
              <YAxis dataKey="price" domain={['dataMin', 'dataMax']} hide />
              <Tooltip
                content={<ChartTooltip range={range} currency={currency} />}
                cursor={{ stroke: ACCENT, strokeOpacity: 0.35, strokeDasharray: '4 4' }}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={ACCENT}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: ACCENT, stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      {summary && (
        <p className="mt-3 text-base text-subtle">
          <span className="sr-only">{summary} </span>
          <span aria-hidden="true">
            {formatWhen(points[0]?.time ?? 0, range)} – {formatWhen(points[points.length - 1]?.time ?? 0, range)} ·{' '}
            {lastPrice >= first ? '▲' : '▼'} {formatPrice(Math.abs(lastPrice - first), currency)} over {RANGE_WORDS[range]}
          </span>
        </p>
      )}
    </section>
  );
}
