import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useStepTransition } from '../hooks/useStepTransition';
import {
  forgotPasswordSchema,
  newPasswordSchema,
  type ForgotPasswordValues,
  type NewPasswordValues,
} from '../lib/authSchemas';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { StrengthMeter } from '../components/auth/StrengthMeter';
import { SubmitButton } from '../components/auth/SubmitButton';
import { CodeInput } from '../components/auth/CodeInput';
import { SuccessCheck } from '../components/auth/SuccessCheck';
import { FormAlert, FormHeading, NeedHelp, ResendCode, TEXT_LINK } from '../components/auth/FormBits';

type Step = 1 | 2 | 3 | 4;

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  /** Set when the code turns out to be wrong at the last step; sends the user back to fix it. */
  const [codeError, setCodeError] = useState<{ message: string; key: number } | null>(null);
  const stepRef = useStepTransition<HTMLDivElement>(step);

  return (
    <div ref={stepRef}>
      {step === 1 && (
        <EmailStep
          defaultEmail={email}
          onSent={(address) => {
            setEmail(address);
            setCode('');
            setCodeError(null);
            setStep(2);
          }}
        />
      )}
      {step === 2 && (
        <CodeStep
          email={email}
          defaultCode={code}
          error={codeError}
          onBack={() => setStep(1)}
          onEntered={(value) => {
            setCode(value);
            setStep(3);
          }}
        />
      )}
      {step === 3 && (
        <NewPasswordStep
          code={code}
          onWrongCode={(message) => {
            setCodeError((prev) => ({ message, key: (prev?.key ?? 0) + 1 }));
            setStep(2);
          }}
          onDone={() => setStep(4)}
        />
      )}
      {step === 4 && (
        <div data-auth-field className="text-center" role="status">
          <div className="flex justify-center">
            <SuccessCheck />
          </div>
          <h1
            data-step-heading
            tabIndex={-1}
            className="mt-6 font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05] outline-none"
          >
            Your password is changed
          </h1>
          <p className="mt-4 text-xl text-subtle">You can now log in with your new password.</p>
          <Link
            to="/login"
            className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent px-6 text-lg font-bold text-white transition-colors duration-200 hover:bg-accent/90"
          >
            Go to log in
          </Link>
        </div>
      )}

      <NeedHelp />
    </div>
  );
}

/** Step 1: which email to send the reset code to. */
function EmailStep({ defaultEmail, onSent }: { defaultEmail: string; onSent: (email: string) => void }) {
  const { requestPasswordReset } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = async ({ email }: ForgotPasswordValues): Promise<void> => {
    setServerError(null);
    const { error } = await requestPasswordReset(email);
    if (error) {
      setServerError(error.message);
      return;
    }
    onSent(email.trim());
  };

  return (
    <>
      <FormHeading title="Reset your password">Enter your email and we'll send you a 6-digit code.</FormHeading>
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
        <div data-auth-field>
          <SubmitButton loading={isSubmitting} loadingText="Sending…">
            Send reset code
          </SubmitButton>
        </div>
      </form>
      <div data-auth-field className="mt-8">
        <Link to="/login" className={TEXT_LINK}>
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back to log in
        </Link>
      </div>
    </>
  );
}

/**
 * Step 2: the reset code. It is checked together with the new password
 * (one call to resetPassword), so this step only collects it.
 */
function CodeStep({
  email,
  defaultCode,
  error,
  onBack,
  onEntered,
}: {
  email: string;
  defaultCode: string;
  error: { message: string; key: number } | null;
  onBack: () => void;
  onEntered: (code: string) => void;
}) {
  const { resendCode } = useAuth();
  const [code, setCode] = useState(defaultCode);
  const [localError, setLocalError] = useState<{ message: string; key: number } | null>(null);
  const shown = localError ?? error;

  const next = (value: string): void => {
    if (value.length < 6) {
      setLocalError((prev) => ({ message: 'Please enter all 6 digits.', key: (prev?.key ?? error?.key ?? 0) + 1 }));
      return;
    }
    onEntered(value);
  };

  return (
    <>
      <FormHeading title="Enter the 6-digit code">
        If there's an account for <strong className="break-all text-charcoal">{email}</strong>, we've sent a code to it.
        It can take a minute, so check your spam folder too.
      </FormHeading>
      <form
        noValidate
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          next(code);
        }}
      >
        <div data-auth-field>
          <CodeInput
            autoFocus
            label="6-digit reset code"
            defaultValue={defaultCode}
            onChange={(value) => {
              setCode(value);
              setLocalError(null);
            }}
            onComplete={next}
            error={shown?.message}
            errorKey={shown?.key ?? 0}
          />
        </div>
        <div data-auth-field>
          <SubmitButton>Continue</SubmitButton>
        </div>
      </form>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <ResendCode onResend={() => resendCode(email, 'reset')} />
        <div data-auth-field>
          <button type="button" onClick={onBack} className={TEXT_LINK}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            Use a different email
          </button>
        </div>
      </div>
    </>
  );
}

/** Step 3: choose the new password; this is where the code is checked. */
function NewPasswordStep({
  code,
  onWrongCode,
  onDone,
}: {
  code: string;
  onWrongCode: (message: string) => void;
  onDone: () => void;
}) {
  const { resetPassword } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = async (values: NewPasswordValues): Promise<void> => {
    setServerError(null);
    const { error } = await resetPassword(code, values.password);
    if (!error) {
      onDone();
      return;
    }
    if (/code/i.test(error.message)) onWrongCode(error.message);
    else setServerError(error.message);
  };

  return (
    <>
      <FormHeading title="Choose a new password">Tick off everything on the checklist to make it strong.</FormHeading>
      <FormAlert message={serverError ?? undefined} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
        <div data-auth-field>
          <PasswordField
            id="reset-password"
            label="New password"
            autoComplete="new-password"
            error={errors.password?.message}
            aria-describedby="reset-password-rules"
            {...register('password')}
          />
          <StrengthMeter id="reset-password-rules" password={password} />
        </div>
        <PasswordField
          id="reset-confirm"
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <div data-auth-field className="pt-2">
          <SubmitButton loading={isSubmitting} loadingText="Saving…">
            Save new password
          </SubmitButton>
        </div>
      </form>
    </>
  );
}
