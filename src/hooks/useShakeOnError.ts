import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';

/**
 * One gentle shake of `[data-field]`, and a fade-in of `[data-error]`,
 * each time a new error message appears. Attach the returned ref to the wrapper.
 */
export function useShakeOnError<T extends HTMLElement>(error: string | undefined) {
  const ref = useRef<T>(null);
  useGSAP(
    () => {
      if (!error || !ref.current || prefersReducedMotion()) return;
      const field = ref.current.querySelector('[data-field]');
      const message = ref.current.querySelector('[data-error]');
      if (field) gsap.fromTo(field, { x: 0 }, { keyframes: { x: [0, -6, 6, -4, 4, 0] }, duration: 0.4, ease: 'power1.out' });
      if (message) gsap.fromTo(message, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    },
    { scope: ref, dependencies: [error] },
  );
  return ref;
}
