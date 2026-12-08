import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// The mobile address bar showing/hiding must not re-measure pins.
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Media queries shared by every gsap.matchMedia() call.
 * desktop and mobile BOTH get full motion, with values tuned per size.
 * Only `reduced` turns motion off.
 */
export const MEDIA = {
  desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const;

export interface MotionConditions {
  desktop: boolean;
  mobile: boolean;
  reduced: boolean;
}

export function readConditions(ctx: gsap.Context): MotionConditions {
  const c = ctx.conditions ?? {};
  return {
    desktop: Boolean(c.desktop),
    mobile: Boolean(c.mobile),
    reduced: Boolean(c.reduced),
  };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(MEDIA.reduced).matches;
}

/** Pick a value for the current breakpoint. */
export function byBreakpoint<T>(c: MotionConditions, desktop: T, mobile: T): T {
  return c.desktop ? desktop : mobile;
}

/** Calm, premium easing only. Nothing bouncy. */
export const EASE = {
  out: 'power3.out',
  expo: 'expo.out',
  inOut: 'power2.inOut',
} as const;

export { gsap, ScrollTrigger, useGSAP };
