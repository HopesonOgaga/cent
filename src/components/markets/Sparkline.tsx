import { useMemo, useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap';

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  /** Shown to screen readers, e.g. "Bitcoin, last 7 days". */
  label?: string;
  className?: string;
}

/** Keep at most `max` points, evenly spaced, so long series stay light. */
function downsample(data: number[], max: number): number[] {
  if (data.length <= max) return data;
  const step = (data.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => data[Math.round(i * step)] ?? 0);
}

/**
 * Plain-SVG trend line, green if the period ended higher, red if lower.
 * Draws left to right the first time it scrolls into view (static with reduced motion).
 */
export function Sparkline({ data, width = 120, height = 40, label, className = '' }: SparklineProps) {
  const ref = useRef<SVGSVGElement>(null);
  const points = useMemo(() => downsample(data.filter(Number.isFinite), 60), [data]);
  const hasLine = points.length > 1;
  const up = hasLine && (points[points.length - 1] ?? 0) >= (points[0] ?? 0);

  const path = useMemo(() => {
    if (!hasLine) return '';
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = max - min || 1;
    const pad = 2;
    return points
      .map((p, i) => {
        const x = (i / (points.length - 1)) * width;
        const y = pad + (1 - (p - min) / span) * (height - pad * 2);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, hasLine, width, height]);

  useGSAP(
    () => {
      const line = ref.current?.querySelector('path');
      if (!line || prefersReducedMotion()) return;
      const length = line.getTotalLength();
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top 95%',
        once: true,
        onEnter: () => gsap.to(line, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }),
      });
    },
    { scope: ref, dependencies: [path] },
  );

  if (!hasLine) return <span className={`inline-block text-subtle ${className}`}>—</span>;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role={label ? 'img' : undefined}
      aria-label={label ? `${label}: ${up ? 'ended higher' : 'ended lower'}` : undefined}
      aria-hidden={label ? undefined : true}
      className={`overflow-visible ${up ? 'text-up' : 'text-down'} ${className}`}
    >
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
