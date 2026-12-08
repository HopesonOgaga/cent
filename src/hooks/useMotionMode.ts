import { useEffect, useState } from 'react';

export type MotionMode = 'desktop' | 'mobile' | 'reduced';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const DESKTOP_QUERY = '(min-width: 768px)';

function readMode(): MotionMode {
  if (typeof window === 'undefined') return 'reduced';
  if (window.matchMedia(REDUCED_QUERY).matches) return 'reduced';
  return window.matchMedia(DESKTOP_QUERY).matches ? 'desktop' : 'mobile';
}

/**
 * React-side view of the same breakpoints gsap.matchMedia uses.
 * Mobile and desktop both animate; this only tunes things GSAP doesn't
 * own, such as the star count and device pixel ratio.
 */
export function useMotionMode(): MotionMode {
  const [mode, setMode] = useState<MotionMode>(readMode);

  useEffect(() => {
    const queries = [window.matchMedia(REDUCED_QUERY), window.matchMedia(DESKTOP_QUERY)];
    const onChange = (): void => setMode(readMode());
    queries.forEach((q) => q.addEventListener('change', onChange));
    return () => queries.forEach((q) => q.removeEventListener('change', onChange));
  }, []);

  return mode;
}
