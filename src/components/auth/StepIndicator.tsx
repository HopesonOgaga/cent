import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';

/** "Step 1 of 2" plus a progress bar whose width animates between steps. */
export function StepIndicator({ step, total, label }: { step: number; total: number; label?: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.to(barRef.current, {
        width: `${(step / total) * 100}%`,
        duration: prefersReducedMotion() ? 0 : 0.5,
        ease: 'power3.out',
      });
    },
    { dependencies: [step, total], revertOnUpdate: false },
  );

  return (
    <div data-auth-field className="mb-8">
      <p className="text-lg font-bold text-charcoal" aria-live="polite">
        Step {step} of {total}
        {label && <span className="font-normal text-subtle"> · {label}</span>}
      </p>
      <div
        role="progressbar"
        aria-label="Sign-up progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        className="mt-3 h-2 overflow-hidden rounded-full bg-line"
      >
        <div ref={barRef} className="h-full rounded-full bg-accent" style={{ width: `${(1 / total) * 100}%` }} />
      </div>
    </div>
  );
}
