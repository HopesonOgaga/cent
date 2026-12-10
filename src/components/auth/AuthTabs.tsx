import { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';

const TABS = [
  { to: '/login', label: 'Log in' },
  { to: '/signup', label: 'Sign up' },
] as const;

/**
 * Remembers which tab was active last, so when the page under the layout
 * remounts, the indicator slides from the old tab to the new one.
 */
let lastActiveIndex: number | null = null;

/** Log in ⇄ Sign up switch. Each tab is a real <Link>. */
export function AuthTabs() {
  const { pathname } = useLocation();
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.to === pathname),
  );
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const indicator = trackRef.current?.querySelector<HTMLElement>('[data-tab-indicator]');
      if (!indicator) return;
      const to = { xPercent: activeIndex * 100 };
      if (lastActiveIndex === null || lastActiveIndex === activeIndex || prefersReducedMotion()) {
        gsap.set(indicator, to);
      } else {
        gsap.fromTo(indicator, { xPercent: lastActiveIndex * 100 }, { ...to, duration: 0.45, ease: EASE.out });
      }
      lastActiveIndex = activeIndex;
    },
    { scope: trackRef, dependencies: [activeIndex] },
  );

  return (
    <nav aria-label="Log in or sign up" data-auth-field className="mb-8">
      <div ref={trackRef} className="relative grid grid-cols-2 rounded-2xl bg-milk p-1">
        <span
          data-tab-indicator
          aria-hidden="true"
          className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-[0_2px_10px_-2px_rgb(17_17_17/0.18)]"
        />
        {TABS.map((tab, i) => {
          const active = i === activeIndex;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? 'page' : undefined}
              className={`relative z-10 inline-flex min-h-12 items-center justify-center rounded-xl text-lg transition-colors duration-300 ${
                active ? 'font-bold text-charcoal' : 'text-subtle hover:text-charcoal'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
