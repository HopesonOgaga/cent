import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type JSX } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import type { OAuthProvider } from '../../services/auth';
import { SubmitButton } from './SubmitButton';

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

export function OrDivider() {
  return (
    <div data-auth-field className="my-8 flex items-center gap-4 text-lg text-subtle" role="separator" aria-label="or">
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      <span aria-hidden="true">or</span>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
    <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3ZM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Zm-5.6-8a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9l3.3-2.5ZM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6Z" />
  </svg>
);

const AppleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
    <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7a4.5 4.5 0 0 0-3.5-1.9c-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8a4.7 4.7 0 0 0-4 2.4c-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4a10 10 0 0 0 1.3-2.8 4.3 4.3 0 0 1-2.5-3.9ZM14 5.4a4.3 4.3 0 0 0 1-3.2 4.4 4.4 0 0 0-2.9 1.5 4.1 4.1 0 0 0-1 3.1c1.1.1 2.2-.6 2.9-1.4Z" />
  </svg>
);

const PROVIDERS: Array<{ id: OAuthProvider; label: string; Mark: () => JSX.Element }> = [
  { id: 'google', label: 'Continue with Google', Mark: GoogleMark },
  { id: 'apple', label: 'Continue with Apple', Mark: AppleMark },
];

/** "Continue with Google / Apple" (UI only until the backend is connected). */
export function OAuthButtons({
  onSelect,
  loading,
}: {
  onSelect: (provider: OAuthProvider) => void;
  loading: OAuthProvider | null;
}) {
  return (
    <div className="grid gap-3">
      {PROVIDERS.map(({ id, label, Mark }) => (
        <div key={id} data-auth-field>
          <SubmitButton
            type="button"
            variant="secondary"
            loading={loading === id}
            loadingText="Connecting…"
            disabled={loading !== null}
            onClick={() => onSelect(id)}
          >
            <Mark />
            {label}
          </SubmitButton>
        </div>
      ))}
    </div>
  );
}
