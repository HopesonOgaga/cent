import { useRef, type HTMLAttributes, type ReactNode } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';

interface CollapsibleProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  children: ReactNode;
}

/**
 * Animates its height between 0 and auto. While closed it is `inert`
 * (not focusable, hidden from screen readers). Used by the FAQ answers and
 * the form's conditional groups.
 */
export function Collapsible({ open, children, className = '', ...rest }: CollapsibleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const shown = { height: 'auto', autoAlpha: 1 };
      const hidden = { height: 0, autoAlpha: 0 };
      if (firstRun.current || prefersReducedMotion()) {
        firstRun.current = false;
        gsap.set(el, open ? shown : hidden);
        return;
      }
      gsap.to(el, {
        ...(open ? shown : hidden),
        duration: open ? 0.45 : 0.3,
        ease: open ? EASE.out : 'power2.inOut',
        overwrite: true,
      });
    },
    { dependencies: [open] },
  );

  return (
    <div
      ref={ref}
      inert={!open}
      className={`overflow-hidden ${className}`}
      style={{ height: 0, visibility: 'hidden' }}
      {...rest}
    >
      {children}
    </div>
  );
}
