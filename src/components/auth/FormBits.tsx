import { useEffect, useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Info, LifeBuoy } from 'lucide-react';
import type { AuthError } from '../../services/auth';

/** Underlined text link/button, 48px tall touch target. */
export const TEXT_LINK =
  'inline-flex min-h-12 items-center gap-2 text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Large native checkbox with a 48px+ clickable label. */
export function Checkbox({ children, error, id, ref, ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  return (
    <div data-auth-field>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-3 h-6 w-6 shrink-0 cursor-pointer accent-accent"
          {...rest}
        />
        <label htmlFor={inputId} className="flex min-h-12 cursor-pointer items-center text-lg leading-snug text-charcoal">
          <span>{children}</span>
        </label>
      </div>
      <p id={errorId} aria-live="polite" className="mt-1 text-lg font-bold text-danger empty:mt-0">
        {error ?? ''}
      </p>
    </div>
  );
}

/** A message for the whole form (e.g. "That email and password don't match"). */
export function FormAlert({ message, tone = 'error' }: { message?: string; tone?: 'error' | 'info' }) {
  if (!message) return null;
  const Icon = tone === 'error' ? AlertCircle : Info;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mb-6 flex gap-3 rounded-xl border-2 p-4 text-lg ${
        tone === 'error' ? 'border-danger/40 bg-white text-danger' : 'border-line bg-milk text-charcoal'
      }`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" strokeWidth={1.8} />
      <p className="font-bold">{message}</p>
    </div>
  );
}

/** Serif page title plus a plain subtitle. Focusable so step changes can announce it. */
export function FormHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div data-auth-field className="mb-8">
      <h1
        data-step-heading
        tabIndex={-1}
        className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05] outline-none"
      >
        {title}
      </h1>
      {children && <p className="mt-3 text-xl text-subtle">{children}</p>}
    </div>
  );
}

/** "Need help?" link to /help, under every form. */
export function NeedHelp() {
  return (
    <p data-auth-field className="mt-6 text-center">
      <Link to="/help" className={`${TEXT_LINK} text-subtle`}>
        <LifeBuoy aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
        Need help?
      </Link>
    </p>
  );
}

const RESEND_SECONDS = 30;

/**
 * "Resend code" with a visible 30-second countdown before it can be used again.
 * The countdown is only for resending: there is no time limit on typing.
 */
export function ResendCode({ onResend }: { onResend: () => Promise<{ error: AuthError | null }> }) {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const resend = async (): Promise<void> => {
    setSending(true);
    setStatus('');
    const { error } = await onResend();
    setSending(false);
    setStatus(error ? error.message : 'A new code is on its way.');
    if (!error) setSeconds(RESEND_SECONDS);
  };

  const waiting = seconds > 0;

  return (
    <div data-auth-field>
      <button
        type="button"
        onClick={() => void resend()}
        disabled={waiting || sending}
        className={`${TEXT_LINK} disabled:cursor-not-allowed disabled:text-subtle disabled:no-underline`}
      >
        {sending ? 'Sending…' : 'Resend code'}
        {waiting && !sending && (
          <span className="font-normal tabular-nums">
            {' '}
            (in 0:{String(seconds).padStart(2, '0')})
          </span>
        )}
      </button>
      <p aria-live="polite" className="text-lg text-subtle empty:hidden">
        {status}
      </p>
    </div>
  );
}
