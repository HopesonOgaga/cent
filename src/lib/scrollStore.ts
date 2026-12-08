import type Lenis from 'lenis';

/**
 * One mutable scroll state shared by Lenis, the header, the ticker and the
 * 3D star field. It is read every frame, so it deliberately lives outside
 * React state (no re-renders).
 */
export interface ScrollState {
  /** 0 at the top of the page, 1 at the bottom. */
  progress: number;
  /** Signed scroll velocity in px per frame (Lenis), smoothed. */
  velocity: number;
  /** 1 when scrolling down, -1 when scrolling up. */
  direction: 1 | -1;
  /** 0 = day (white/milk sections), 1 = night (ink sections). */
  night: number;
}

export const scrollState: ScrollState = {
  progress: 0,
  velocity: 0,
  direction: 1,
  night: 0,
};

let lenisInstance: Lenis | null = null;

export function setLenis(lenis: Lenis | null): void {
  lenisInstance = lenis;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

/** Smooth scroll to a target, falling back to native scrolling. */
export function scrollToTarget(target: string | number | HTMLElement, immediate = false): void {
  const lenis = lenisInstance;
  if (lenis) {
    lenis.scrollTo(target, { immediate, offset: typeof target === 'number' ? 0 : -24 });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView();
}

/** Stop / start smooth scrolling (used while the mobile menu is open). */
export function lockScroll(locked: boolean): void {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Night-chapter sources (the Strength section and the footer) combine here. */
const nightSources = new Map<string, number>();

const DAY_RGB = [255, 255, 255] as const; // #ffffff
const NIGHT_RGB = [14, 14, 12] as const; // #0e0e0c

function mixChannel(i: 0 | 1 | 2, t: number): number {
  return Math.round(DAY_RGB[i] + (NIGHT_RGB[i] - DAY_RGB[i]) * t);
}

/**
 * Set one source's night amount (0–1). The page background fades between
 * white and ink, and the star field reads `scrollState.night`.
 */
export function setNight(source: string, value: number): void {
  nightSources.set(source, Math.min(1, Math.max(0, value)));
  let max = 0;
  nightSources.forEach((v) => {
    if (v > max) max = v;
  });
  scrollState.night = max;
  document.documentElement.style.backgroundColor =
    max === 0 ? '' : `rgb(${mixChannel(0, max)} ${mixChannel(1, max)} ${mixChannel(2, max)})`;
}

export function clearNight(source: string): void {
  setNight(source, 0);
  nightSources.delete(source);
}

declare global {
  interface Window {
    /** Dev-only handle for automated screenshots. */
    __lenis?: Lenis;
  }
}
