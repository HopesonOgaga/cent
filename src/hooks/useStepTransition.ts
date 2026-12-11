import { useRef } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../lib/gsap';

/**
 * Slides and cross-fades the element horizontally whenever `step` changes
 * (forward slides in from the right, back from the left), then moves focus
 * to its `[data-step-heading]` so screen readers announce the new step.
 * Reduced motion: a plain fade.
 */
export function useStepTransition<T extends HTMLElement>(step: number) {
  const ref = useRef<T>(null);
  const previous = useRef(step);

  useGSAP(
    () => {
      if (previous.current === step || !ref.current) return;
      const dir = step > previous.current ? 1 : -1;
      previous.current = step;
      const reduced = prefersReducedMotion();
      gsap.fromTo(
        ref.current,
        { x: reduced ? 0 : 40 * dir, opacity: 0 },
        { x: 0, opacity: 1, duration: reduced ? 0.2 : 0.45, ease: EASE.out },
      );
      const heading = ref.current.querySelector<HTMLElement>('[data-step-heading]');
      // The code step focuses its first box itself.
      if (heading && !ref.current.querySelector('[data-code-boxes]')) heading.focus({ preventScroll: true });
    },
    { dependencies: [step] },
  );

  return ref;
}
