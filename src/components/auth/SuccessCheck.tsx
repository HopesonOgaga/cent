import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';

/** Self-drawing circle + checkmark for success screens. */
export function SuccessCheck({ className = 'h-20 w-20' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const paths = ref.current?.querySelectorAll<SVGPathElement | SVGCircleElement>('[data-draw]');
      paths?.forEach((el, i) => {
        const length = el.getTotalLength();
        gsap.fromTo(
          el,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: i === 0 ? 0.7 : 0.45, delay: i === 0 ? 0 : 0.55, ease: 'power2.out' },
        );
      });
    },
    { scope: ref },
  );
  return (
    <svg ref={ref} viewBox="0 0 64 64" className={`${className} text-success`} fill="none" aria-hidden="true">
      <circle data-draw cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3" />
      <path data-draw d="M20 33.5 28.5 42 45 24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
