import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCodeStep } from '../hooks/useCodeStep';
import { useStepTransition } from '../hooks/useStepTransition';
import { signUpSchema, type SignUpValues } from '../lib/authSchemas';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { StrengthMeter } from '../components/auth/StrengthMeter';
import { StepIndicator } from '../components/auth/StepIndicator';
import { SubmitButton } from '../components/auth/SubmitButton';
import { CodeInput } from '../components/auth/CodeInput';
import { SuccessCheck } from '../components/auth/SuccessCheck';
import { Checkbox, FormAlert, FormHeading, NeedHelp, ResendCode, TEXT_LINK } from '../components/auth/FormBits';

type Step = 1 | 2 | 3;

export default function SignUp() {
  const { signUp } = useAuth();
  const [step, setStep] = useState<Step>(1);
  const [sentTo, setSentTo] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const stepRef = useStepTransition<HTMLDivElement>(step);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', terms: false },
  });

  const password = useWatch({ control, name: 'password' });

  const create = async (values: SignUpValues): Promise<void> => {
    setServerError(null);
    const { data, error } = await signUp({ fullName: values.fullName, email: values.email, password: values.password });
    if (error || !data) {
      const message = error?.message ?? 'Something went wrong. Please try again.';
      if (/already registered/i.test(message)) setError('email', { message }, { shouldFocus: true });
      else setServerError(message);
      return;
    }
    setSentTo(data.email);
    setStep(2);
  };

  return (
    <div ref={stepRef}>
      {step === 3 ? (
        <div data-auth-field className="text-center" role="status">
          <div className="flex justify-center">
            <SuccessCheck />
          </div>
          <h1
            data-step-heading
            tabIndex={-1}
            className="mt-6 font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05] outline-none"
          >
            Your account is ready
          </h1>
          <p className="mt-4 text-xl text-subtle">Your email is confirmed and you're signed in.</p>
          <Link
            to="/dashboard"
            replace
            className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent px-6 text-lg font-bold text-white transition-colors duration-200 hover:bg-accent/90"
          >
            Go to your dashboard
          </Link>
        </div>
      ) : (
        <>
          <StepIndicator step={step} total={2} label={step === 1 ? 'Your details' : 'Verify your email'} />

          {step === 2 ? (
            <VerifyEmailStep email={sentTo} onChangeEmail={() => setStep(1)} onVerified={() => setStep(3)} />
          ) : (
            <>
              <FormHeading title="Create your account">It's free, and takes about two minutes.</FormHeading>

              <FormAlert message={serverError ?? undefined} />

              <form onSubmit={handleSubmit(create)} noValidate className="grid gap-5">
                <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
                <TextField
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <div data-auth-field>
                  <PasswordField
                    id="signup-password"
                    label="Password"
                    autoComplete="new-password"
                    error={errors.password?.message}
                    aria-describedby="password-rules"
                    {...register('password')}
                  />
                  <StrengthMeter id="password-rules" password={password} />
                </div>
                <PasswordField
                  id="signup-confirm"
                  label="Confirm password"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />
                <Checkbox error={errors.terms?.message} {...register('terms')}>
                  I agree to the{' '}
                  {/* TODO: build /terms and /privacy */}
                  <Link to="/terms" className="font-bold underline underline-offset-4">
                    terms of use
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-bold underline underline-offset-4">
                    privacy policy
                  </Link>
                  .
                </Checkbox>
                <div data-auth-field className="pt-2">
                  <SubmitButton loading={isSubmitting} loadingText="Creating your account…">
                    Create account
                  </SubmitButton>
                </div>
              </form>

              <p data-auth-field className="mt-8 text-center text-lg">
                Already have an account?{' '}
                <Link to="/login" className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4">
                  Log in
                </Link>
              </p>
            </>
          )}

          <NeedHelp />
        </>
      )}
    </div>
  );
}

/** Step 2: confirm the email with the 6-digit code. */
function VerifyEmailStep({
  email,
  onChangeEmail,
  onVerified,
}: {
  email: string;
  onChangeEmail: () => void;
  onVerified: () => void;
}) {
  const { verifyEmailCode, resendCode } = useAuth();
  const step = useCodeStep({ verify: (code) => verifyEmailCode(email, code) });

  return (
    <>
      <FormHeading title="Verify your email">
        We sent a 6-digit code to <strong className="break-all text-charcoal">{email}</strong>. It can take a minute,
        so check your spam folder too.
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
            label="6-digit email code"
            onChange={step.onChange}
            onComplete={(code) => void step.submit(code)}
            error={step.error}
            errorKey={step.errorKey}
            disabled={step.verifying}
            success={step.success}
            onSuccessDone={onVerified}
          />
        </div>
        <div data-auth-field>
          <SubmitButton loading={step.verifying} loadingText="Checking your code…" disabled={step.success}>
            Verify email
          </SubmitButton>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <ResendCode onResend={() => resendCode(email, 'signup')} />
        <div data-auth-field>
          <button type="button" onClick={onChangeEmail} className={TEXT_LINK}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            Change email
          </button>
        </div>
      </div>
    </>
  );
}
