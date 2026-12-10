import { useRef } from 'react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { useScrambleText } from '../hooks/useScrambleText';
import { chart } from '../content';

const W = 800;
const H = 240;
const PAD = 16;

/** A calm, generic line: gentle movement, ends near where it began (no implied gains). */
const SERIES = [0.52, 0.47, 0.55, 0.5, 0.58, 0.54, 0.6, 0.56, 0.51, 0.57, 0.62, 0.58, 0.55, 0.6, 0.57];

function toPoints(values: readonly number[]): Array<[number, number]> {
  const step = (W - PAD * 2) / (values.length - 1);
  return values.map((v, i) => [PAD + i * step, H - PAD - v * (H - PAD * 2)]);
}

/** Smooth curve through the points (Catmull-Rom → cubic Bézier). */
function smoothPath(points: Array<[number, number]>): string {
  return points.reduce((d, [x, y], i, arr) => {
    if (i === 0) return `M ${x} ${y}`;
    const [x0, y0] = arr[i - 2] ?? arr[i - 1] ?? [x, y];
    const [x1, y1] = arr[i - 1] ?? [x, y];
    const [x3, y3] = arr[i + 1] ?? [x, y];
    const c1x = x1 + (x - x0) / 6;
    const c1y = y1 + (y - y0) / 6;
    const c2x = x - (x3 - x1) / 6;
    const c2y = y - (y3 - y1) / 6;
    return `${d} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
  }, '');
}

const POINTS = toPoints(SERIES);
const LINE = smoothPath(POINTS);
const AREA = `${LINE} L ${W - PAD} ${H} L ${PAD} ${H} Z`;
const LAST = POINTS[POINTS.length - 1] ?? [W - PAD, H / 2];

/** "Track your crypto in one simple view": a chart that draws itself on scroll. */
export function DrawChart({ className = '' }: { className?: string }) {
  const root = useRef<HTMLElement>(null);
  const valueRef = useScrambleText<HTMLSpanElement>(chart.value, { start: 'top 80%', delay: 0.2 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          // Reduced motion: the chart is already fully drawn in the markup.
          if (readConditions(ctx).reduced) return;
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: 0.8 },
            })
            .fromTo('[data-chart-line]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 })
            .fromTo('[data-chart-area]', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.45)
            .fromTo('[data-chart-dot]', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.15, ease: EASE.out }, 0.9);
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <figure
      ref={root}
      aria-labelledby="chart-title"
      className={`glass-dark rounded-[2rem] bg-linear-to-br from-milk/[0.06] to-transparent p-6 md:p-10 ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label mb-3">{chart.label}</p>
          <h3 id="chart-title" className="display max-w-[22ch] text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.05]">
            {chart.title}
          </h3>
          <p className="mt-3 max-w-[46ch] text-lg leading-[1.6]">{chart.body}</p>
        </div>
        <div className="text-left md:text-right">
          <p className="label">{chart.valueLabel}</p>
          <p className="mt-2 font-mono text-[clamp(2rem,3.5vw,3rem)] font-medium leading-none tracking-[-0.03em]">
            <span className="sr-only">{chart.value}</span>
            <span ref={valueRef} aria-hidden="true" className="tabular-nums">
              {chart.value}
            </span>
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-8 h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={0.16} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="currentColor" strokeOpacity={0.08} strokeWidth={1} />
        ))}
        <path data-chart-area d={AREA} fill="url(#chart-fill)" />
        <path
          data-chart-line
          d={LINE}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
        />
        <g data-chart-dot>
          <circle cx={LAST[0]} cy={LAST[1]} r={12} fill="currentColor" fillOpacity={0.12} />
          <circle cx={LAST[0]} cy={LAST[1]} r={5} fill="currentColor" />
        </g>
      </svg>
      <figcaption className="mt-4 text-lg leading-[1.6] text-milk/80">{chart.note}</figcaption>
    </figure>
  );
}
