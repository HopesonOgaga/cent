import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'secondary';
  children: ReactNode;
}

/** Full-width, 56px+ button with a subtle press scale and a loading spinner. */
export function SubmitButton({
  loading = false,
  loadingText = 'Please wait…',
  variant = 'primary',
  children,
  className = '',
  type = 'submit',
  disabled,
  ...rest
}: SubmitButtonProps) {
  const look =
    variant === 'primary'
      ? 'bg-accent text-white hover:bg-accent/90'
      : 'border border-line bg-white text-charcoal hover:bg-milk';
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-6 text-lg font-bold transition-[background-color,transform,opacity] duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-80 motion-reduce:active:scale-100 ${look} ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <Spinner />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
