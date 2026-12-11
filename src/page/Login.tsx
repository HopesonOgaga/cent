import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCodeStep } from '../hooks/useCodeStep';
import { useStepTransition } from '../hooks/useStepTransition';
import { loginSchema, maskEmail, type LoginValues } from '../lib/authSchemas';
import type { CodeFactor } from '../services/auth';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { SubmitButton } from '../components/auth/SubmitButton';
import { CodeInput } from '../components/auth/CodeInput';
import { FormAlert, FormHeading, NeedHelp, ResendCode, TEXT_LINK } from '../components/auth/FormBits';

const MAX_CODE_ATTEMPTS = 5;

function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') {
    return state.from;
  }
  return '/dashboard';
}

export default function Login() {
  const { signIn } = useAuth();
  const [pendingSignIn, setPendingSignIn] = useState<{ email: string; factor: CodeFactor } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const stepRef = useStepTransition<HTMLDivElement>(pendingSignIn ? 2 : 1);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginValues): Promise<void> => {
    setServerError(null);
    const { data, error } = await signIn(values.email, values.password);
    if (error || !data) {
      setServerError(error?.message ?? 'Something went wrong. Please try again.');
      return;
    }
    setPendingSignIn({ email: values.email.trim(), factor: data.factor });
  };

  return (
    <div ref={stepRef}>
      {pendingSignIn ? (
        // Keyed by email so starting again gives a fresh code step (and a fresh attempt count).
        <CodeStep key={pendingSignIn.email} {...pendingSignIn} onBack={() => setPendingSignIn(null)} />
      ) : (
        <>
          <FormHeading title="Welcome back">Log in to buy, sell and send your crypto.</FormHeading>

          <FormAlert message={serverError ?? undefined} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
            <TextField
              label="Email address"
              type="email"
              autoComplete="email"
              inputMode="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <PasswordField
              id="login-password"
              label="Password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />

            <div data-auth-field className="-mt-2 flex justify-end">
              <Link to="/forgot-password" className={TEXT_LINK}>
                Forgot password?
              </Link>
            </div>

            <div data-auth-field>
              <SubmitButton loading={isSubmitting} loadingText="Checking…">
                Continue
              </SubmitButton>
            </div>
          </form>

          <p data-auth-field className="mt-8 text-center text-lg">
            New here?{' '}
            <Link to="/signup" className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4">
              Create an account
            </Link>
          </p>
        </>
      )}

      <NeedHelp />
    </div>
  );
}

/** Step 2: the 6-digit sign-in code. */
function CodeStep({ email, factor, onBack }: { email: string; factor: CodeFactor; onBack: () => void }) {
  const { verifySignInCode, resendCode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const step = useCodeStep({
    verify: verifySignInCode,
    maxAttempts: MAX_CODE_ATTEMPTS,
    lockedMessage:
      'Too many wrong codes, so we have paused this sign-in to keep your account safe. Please start again, or ask us for help.',
  });

  return (
    <>
      <FormHeading title="Enter the 6-digit code">
        {factor === 'totp' ? (
          'Open your authenticator app and type the code it shows.'
        ) : (
          <>
            We sent it to <strong className="break-all text-charcoal">{maskEmail(email)}</strong>.
          </>
        )}
      </FormHeading>

      <form
        noValidate
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          void step.submit();
        }}
      >
        <div data-auth-field>
          <CodeInput
            autoFocus
            onChange={step.onChange}
            onComplete={(code) => void step.submit(code)}
            error={step.error}
            errorKey={step.errorKey}
            disabled={step.verifying || step.locked}
            success={step.success}
            onSuccessDone={() => navigate(redirectTarget(location.state), { replace: true })}
          />
        </div>

        <div data-auth-field>
          <SubmitButton loading={step.verifying} loadingText="Checking your code…" disabled={step.locked || step.success}>
            Verify &amp; sign in
          </SubmitButton>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        {/* An authenticator app makes a new code by itself, so there is nothing to resend. */}
        {factor === 'email' && !step.locked && <ResendCode onResend={() => resendCode(email, 'signin')} />}
        <div data-auth-field>
          <button type="button" onClick={onBack} className={TEXT_LINK}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            Use a different account
          </button>
        </div>
      </div>

      <p data-auth-field className="mt-6 flex gap-3 rounded-xl bg-milk p-4 text-lg text-charcoal">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-accent" strokeWidth={1.8} />
        We'll never ask for this code by phone or email.
      </p>
    </>
  );
}
