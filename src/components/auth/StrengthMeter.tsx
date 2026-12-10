import { useRef } from 'react';
import { Check, Circle } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';
import { PASSWORD_RULES } from '../../lib/passwordRules';

const LEVELS = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'] as const;

/** Live strength bar plus a plain-English checklist that ticks as each rule is met. */
export function StrengthMeter({ password, id }: { password: string; id?: string }) {
  const barRef = useRef<HTMLDivElement>(null);
  const met = PASSWORD_RULES.filter((rule) => rule.test(password)).length;
  const level = password.length === 0 ? 0 : Math.max(1, met);

  useGSAP(
    () => {
      gsap.to(barRef.current, {
        scaleX: level / PASSWORD_RULES.length,
        duration: prefersReducedMotion() ? 0 : 0.4,
        ease: 'power3.out',
      });
    },
    { dependencies: [level], revertOnUpdate: false },
  );

  return (
    <div id={id} className="mt-4">
      <div className="flex items-center justify-between gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
          <div
            ref={barRef}
            className={`h-full origin-left scale-x-0 rounded-full ${met === PASSWORD_RULES.length ? 'bg-success' : 'bg-accent'}`}
          />
        </div>
        <p className="min-w-[6.5rem] text-right text-lg text-charcoal" aria-live="polite">
          <span className="sr-only">Password strength: </span>
          {LEVELS[level]}
        </p>
      </div>
      <ul className="mt-3 space-y-1.5">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(password);
          const Icon = ok ? Check : Circle;
          return (
            <li key={rule.id} className={`flex items-center gap-3 text-lg ${ok ? 'text-success' : 'text-subtle'}`}>
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={ok ? 2.6 : 1.6} />
              <span>
                {rule.label}
                <span className="sr-only">{ok ? ' (done)' : ' (not yet)'}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
