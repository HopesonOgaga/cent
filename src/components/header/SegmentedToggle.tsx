import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { audiences } from '../../data/navigation';

interface SegmentedToggleProps {
  className?: string;
  /** Called when an option is chosen (the mobile drawer closes itself). */
  onNavigate?: () => void;
}

function activeAudience(pathname: string): string {
  const match = audiences.find((a) => a.to !== '/' && (pathname === a.to || pathname.startsWith(`${a.to}/`)));
  return match?.id ?? audiences[0]?.id ?? '';
}

/**
 * Two-option pill toggle. The white pill slides between options with GSAP.
 * Without JS the active option is still marked (bold + aria-current).
 */
export function SegmentedToggle({ className = '', onNavigate }: SegmentedToggleProps) {
  const { pathname } = useLocation();
  const activeId = activeAudience(pathname);
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const measure = (): { x: number; width: number } | null => {
    const option = trackRef.current?.querySelector<HTMLElement>(`[data-option="${activeId}"]`);
    return option ? { x: option.offsetLeft, width: option.offsetWidth } : null;
  };

  useGSAP(
    () => {
      const pill = pillRef.current;
      const target = measure();
      if (!pill || !target) return;
      if (!placed.current || prefersReducedMotion()) {
        gsap.set(pill, { ...target, autoAlpha: 1 });
        placed.current = true;
      } else {
        gsap.to(pill, { ...target, duration: 0.45, ease: EASE.out });
      }
    },
    { scope: trackRef, dependencies: [activeId], revertOnUpdate: false },
  );

  // Re-measure when fonts load or the track resizes.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const place = (): void => {
      const target = measure();
      if (target && pillRef.current) gsap.set(pillRef.current, target);
    };
    const observer = new ResizeObserver(place);
    observer.observe(track);
    void document.fonts?.ready.then(place);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  return (
    <nav aria-label="Who it's for" className={className}>
      <div ref={trackRef} className="relative inline-flex rounded-full bg-milk p-1">
        <span
          ref={pillRef}
          aria-hidden="true"
          className="invisible absolute bottom-1 left-0 top-1 rounded-full bg-white shadow-[0_2px_10px_-2px_rgb(17_17_17/0.18)]"
        />
        {audiences.map((option) => {
          const active = option.id === activeId;
          return (
            <Link
              key={option.id}
              to={option.to}
              data-option={option.id}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
              className={`relative z-10 inline-flex min-h-12 items-center rounded-full px-5 text-lg transition-colors duration-300 ${
                active ? 'font-bold text-charcoal' : 'text-subtle hover:text-charcoal'
              }`}
            >
              {option.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
