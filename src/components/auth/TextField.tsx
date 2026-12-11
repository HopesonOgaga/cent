import { useId, useRef, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  label: string;
  /** Plain-language error, shown under the field and announced. */
  error?: string;
  /** Helper text under the field. */
  hint?: string;
  /** Something inside the right edge of the field (e.g. the show/hide button). */
  trailing?: ReactNode;
  /** Keep the label in the raised position (for inputs that always show text, like dates). */
  raised?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Floating-label input. The label is a real <label> that rests inside the
 * field and rises when the field is focused or filled; both sizes stay at
 * 18px or larger. On a new error the field shakes once and the message
 * fades in. Input is never cleared on error.
 */
export function TextField({
  label,
  error,
  hint,
  trailing,
  raised = false,
  id,
  className = '',
  ref,
  'aria-describedby': extraDescribedBy,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const wrapRef = useRef<HTMLDivElement>(null);

  // One gentle shake, and the message fades in, each time a new error appears.
  useGSAP(
    () => {
      if (!error || !wrapRef.current) return;
      const message = wrapRef.current.querySelector('[data-error]');
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        wrapRef.current.querySelector('[data-field]'),
        { x: 0 },
        { keyframes: { x: [0, -6, 6, -4, 4, 0] }, duration: 0.4, ease: 'power1.out' },
      );
      if (message) gsap.fromTo(message, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    },
    { scope: wrapRef, dependencies: [error] },
  );

  const describedBy =
    [hint ? hintId : null, error ? errorId : null, extraDescribedBy ?? null].filter(Boolean).join(' ') || undefined;

  return (
    <div ref={wrapRef} data-auth-field className={className}>
      <div
        data-field
        className={`relative rounded-xl border-2 bg-white transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-[0_0_0_4px_rgb(31_21_12/0.15)] ${
          error ? 'border-danger' : 'border-line hover:border-subtle/60'
        }`}
      >
        <input
          ref={ref}
          id={inputId}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`peer block h-[4.5rem] w-full rounded-xl bg-transparent px-4 pb-2 pt-7 text-xl text-charcoal outline-none ${
            trailing ? 'pr-28' : ''
          }`}
          {...inputProps}
        />
        <label
          htmlFor={inputId}
          className={`pointer-events-none absolute left-4 -translate-y-1/2 text-subtle transition-all duration-200 ease-out peer-focus:text-accent motion-reduce:transition-none ${
            raised
              ? 'top-[1.1rem] text-lg'
              : 'top-1/2 text-xl peer-focus:top-[1.1rem] peer-focus:text-lg peer-[:not(:placeholder-shown)]:top-[1.1rem] peer-[:not(:placeholder-shown)]:text-lg'
          }`}
        >
          {label}
        </label>
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>

      {hint && (
        <p id={hintId} className="mt-2 text-lg text-subtle">
          {hint}
        </p>
      )}
      <p id={errorId} data-error aria-live="polite" className="mt-2 text-lg font-bold text-danger empty:mt-0">
        {error ?? ''}
      </p>
    </div>
  );
}
