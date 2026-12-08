import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Media queries shared by every gsap.matchMedia() call. */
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

/** Calm, slow easing only — nothing bouncy. */
export const EASE = {
  out: 'power3.out',
  expo: 'expo.out',
  inOut: 'power2.inOut',
} as const;

export { gsap, ScrollTrigger, useGSAP };
