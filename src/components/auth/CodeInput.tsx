import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';

const LENGTH = 6;
const blank = (): string[] => Array.from({ length: LENGTH }, () => '');
const toDigits = (text: string): string[] => text.replace(/\D/g, '').slice(0, LENGTH).split('');

export interface CodeInputProps {
  /** Called with the full code each time all 6 boxes become filled (auto-submit). */
  onComplete: (code: string) => void;
  /** Called on every change, with the digits typed so far (blanks removed). */
  onChange?: (code: string) => void;
  /** The group's accessible name. */
  label?: string;
  /** Plain-language error under the boxes. The digits are kept so one can be fixed. */
  error?: string;
  /** Bump on each failed attempt, so the same message still shakes again. */
  errorKey?: number;
  /** While checking, or after too many tries. */
  disabled?: boolean;
  /** When true, the boxes fill with the accent colour in sequence, then `onSuccessDone` runs. */
  success?: boolean;
  onSuccessDone?: () => void;
  /** Digits to start with (e.g. when coming back to fix a code). */
  defaultValue?: string;
  autoFocus?: boolean;
}

/**
 * Six large boxes for a one-time code. Typing moves to the next box,
 * Backspace on an empty box goes back, and pasting (or the phone's
 * one-time-code autofill) fills every box at once.
 */
export function CodeInput({
  onComplete,
  onChange,
  label = '6-digit security code',
  error,
  errorKey = 0,
  disabled = false,
  success = false,
  onSuccessDone,
  defaultValue = '',
  autoFocus = false,
}: CodeInputProps) {
  const [digits, setDigits] = useState<string[]>(() => {
    const start = blank();
    toDigits(defaultValue).forEach((d, i) => (start[i] = d));
    return start;
  });
  const root = useRef<HTMLDivElement>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const labelId = useId();
  const errorId = useId();

  const focusBox = (index: number): void => {
    const box = inputs.current[Math.max(0, Math.min(LENGTH - 1, index))];
    box?.focus();
    box?.select();
  };

  useEffect(() => {
    if (autoFocus) focusBox(digits.findIndex((d) => d === '') === -1 ? LENGTH - 1 : digits.findIndex((d) => d === ''));
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pop = (index: number): void => {
    if (prefersReducedMotion()) return;
    const box = inputs.current[index];
    if (box) gsap.fromTo(box, { scale: 0.86 }, { scale: 1, duration: 0.3, ease: 'back.out(2.5)' });
  };

  /** Write digits starting at `start`, then report and maybe auto-submit. */
  const write = (start: number, incoming: string[]): void => {
    if (incoming.length === 0) return;
    const next = [...digits];
    incoming.forEach((d, i) => {
      if (start + i < LENGTH) next[start + i] = d;
    });
    setDigits(next);
    incoming.forEach((_, i) => pop(start + i));
    const code = next.join('');
    onChange?.(code);
    const lastFilled = Math.min(LENGTH - 1, start + incoming.length);
    if (code.length === LENGTH) {
      inputs.current[LENGTH - 1]?.focus();
      onComplete(code);
    } else {
      focusBox(lastFilled);
    }
  };

  const clear = (index: number): void => {
    const next = [...digits];
    next[index] = '';
    setDigits(next);
    onChange?.(next.join(''));
  };

  const handleChange = (index: number, value: string): void => {
    const incoming = toDigits(value);
    if (incoming.length === 0) {
      if (value === '') clear(index);
      return;
    }
    // One new digit typed over an existing one: keep only the new digit.
    if (incoming.length === 2 && digits[index]) {
      const [first = '', second = ''] = incoming;
      write(index, [first === digits[index] ? second : first]);
      return;
    }
    // Several digits at once (autofill on the first box): spread from the start.
    write(incoming.length >= LENGTH ? 0 : index, incoming);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      clear(index - 1);
      focusBox(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>): void => {
    const pasted = toDigits(event.clipboardData.getData('text'));
    if (pasted.length === 0) return;
    event.preventDefault();
    // A full code fills every box; a partial one fills from the first box.
    write(0, pasted);
  };

  // A gentle shake on each wrong code; focus returns to the boxes so one digit can be fixed.
  useGSAP(
    () => {
      if (!error || errorKey === 0) return;
      if (!disabled) focusBox(LENGTH - 1);
      if (prefersReducedMotion()) return;
      gsap.fromTo('[data-code-boxes]', { x: 0 }, { keyframes: { x: [0, -8, 8, -5, 5, 0] }, duration: 0.45, ease: 'power1.out' });
      gsap.fromTo('[data-code-error]', { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: EASE.out });
    },
    { scope: root, dependencies: [errorKey] },
  );

  // Success: the boxes fill with the accent colour one after another.
  useGSAP(
    () => {
      if (!success) return;
      const boxes = inputs.current.filter((b): b is HTMLInputElement => b !== null);
      if (prefersReducedMotion()) {
        gsap.set(boxes, { backgroundColor: '#1f150c', color: '#ffffff', borderColor: '#1f150c' });
        gsap.delayedCall(0.3, () => onSuccessDone?.());
        return;
      }
      gsap.to(boxes, {
        backgroundColor: '#1f150c',
        borderColor: '#1f150c',
        color: '#ffffff',
        duration: 0.25,
        stagger: 0.07,
        ease: EASE.out,
        onComplete: () => {
          gsap.delayedCall(0.35, () => onSuccessDone?.());
        },
      });
    },
    { scope: root, dependencies: [success] },
  );

  return (
    <div ref={root}>
      <p id={labelId} className="mb-3 text-lg font-bold text-charcoal">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        data-code-boxes
        className="grid grid-cols-6 gap-2 sm:gap-3"
      >
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1} of ${LENGTH}`}
            aria-invalid={error ? true : undefined}
            value={digit}
            disabled={disabled}
            readOnly={success}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            className={`h-16 min-h-14 w-full min-w-0 rounded-xl border-2 bg-white text-center font-mono text-[1.75rem] font-medium text-charcoal outline-none transition-[border-color,box-shadow] duration-200 focus:border-accent focus:shadow-[0_0_0_4px_rgb(31_21_12/0.15)] disabled:cursor-not-allowed disabled:bg-milk disabled:opacity-70 ${
              error ? 'border-danger' : 'border-line hover:border-subtle/60'
            }`}
          />
        ))}
      </div>
      <p id={errorId} data-code-error aria-live="polite" className="mt-3 text-lg font-bold text-danger empty:mt-0">
        {error ?? ''}
      </p>
    </div>
  );
}
