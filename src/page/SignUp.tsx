import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../lib/gsap';
import { useAuth } from '../hooks/useAuth';
import { SIGN_UP_STEP_ONE, signUpSchema, type SignUpValues } from '../lib/authSchemas';
import { AuthTabs } from '../components/auth/AuthTabs';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { StrengthMeter } from '../components/auth/StrengthMeter';
import { StepIndicator } from '../components/auth/StepIndicator';
import { SubmitButton } from '../components/auth/SubmitButton';
import { Checkbox, FormAlert } from '../components/auth/FormBits';

const STEP_LABELS = ['Your details', 'Your password'] as const;

/** Self-drawing checkmark for the success screen. */
function SuccessCheck() {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const paths = ref.current?.querySelectorAll<SVGPathElement | SVGCircleElement>('[data-draw]');
      paths?.forEach((el, i) => {
        const length = el.getTotalLength();
        gsap.fromTo(
          el,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: i === 0 ? 0.7 : 0.45, delay: i === 0 ? 0 : 0.55, ease: 'power2.out' },
        );
      });
    },
    { scope: ref },
  );
  return (
    <svg ref={ref} viewBox="0 0 64 64" className="h-20 w-20 text-success" fill="none" aria-hidden="true">
      <circle data-draw cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3" />
      <path data-draw d="M20 33.5 28.5 42 45 24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function SignUp() {
  const { signUp } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [serverError, setServerError] = useState<string | null>(null);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const prevStep = useRef(step);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', confirmPassword: '', terms: false },
  });

  const password = useWatch({ control, name: 'password' });

  // Steps slide between each other.
  useGSAP(
    () => {
      if (prevStep.current === step) return;
      const dir = step > prevStep.current ? 1 : -1;
      prevStep.current = step;
      const reduced = prefersReducedMotion();
      gsap.fromTo(
        '[data-step]',
        { x: reduced ? 0 : 40 * dir, opacity: 0 },
        { x: 0, opacity: 1, duration: reduced ? 0.2 : 0.45, ease: EASE.out },
      );
    },
    { scope: stepsRef, dependencies: [step] },
  );

  const goToStepTwo = async (): Promise<void> => {
    const valid = await trigger([...SIGN_UP_STEP_ONE]);
    if (!valid) return;
    setStep(2);
    window.setTimeout(() => setFocus('password'), 60);
  };

  const goBack = (): void => {
    setStep(1);
    window.setTimeout(() => setFocus('fullName'), 60);
  };

  const create = async (values: SignUpValues): Promise<void> => {
    setServerError(null);
    const { data, error } = await signUp({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone || undefined,
      password: values.password,
    });
    if (error || !data) {
      const message = error?.message ?? 'Something went wrong. Please try again.';
      if (/already registered/i.test(message)) {
        setStep(1);
        setError('email', { message });
        window.setTimeout(() => setFocus('email'), 60);
      } else {
        setServerError(message);
      }
      return;
    }
    setDoneEmail(data.user.email);
  };

  // Enter on step 1 moves on; on step 2 it creates the account.
  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    if (step === 1) {
      event.preventDefault();
      void goToStepTwo();
      return;
    }
    void handleSubmit(create)(event);
  };

  if (doneEmail) {
    return (
      <div data-auth-field className="text-center" role="status">
        <div className="flex justify-center">
          <SuccessCheck />
        </div>
        <h1 className="mt-6 font-serif text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1]">
          Check your email to confirm your account
        </h1>
        <p className="mt-4 text-xl">
          We sent a link to <strong className="break-all">{doneEmail}</strong>. Open it to finish setting up. It can take a
          few minutes, so check your spam folder too.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent px-6 text-lg font-bold text-white transition-colors duration-200 hover:bg-accent/90"
        >
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <div data-auth-field className="mb-8">
        <h1 className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05]">Create your account</h1>
        <p className="mt-3 text-xl text-subtle">It's free, and takes about two minutes.</p>
      </div>

      <AuthTabs />

      <StepIndicator step={step} total={2} label={STEP_LABELS[step - 1]} />

      <FormAlert message={serverError ?? undefined} />

      <form onSubmit={onSubmit} noValidate>
        <div ref={stepsRef} className="overflow-x-clip">
          {step === 1 ? (
            <fieldset data-step className="grid gap-5">
              <legend className="sr-only">Step 1 of 2: your details</legend>
              <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                inputMode="email"
                error={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="Phone (optional)"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                hint="Only used if you ask us to call you."
                error={errors.phone?.message}
                {...register('phone')}
              />
              <div data-auth-field className="pt-2">
                <SubmitButton>Continue</SubmitButton>
              </div>
            </fieldset>
          ) : (
            <fieldset data-step className="grid gap-5">
              <legend className="sr-only">Step 2 of 2: your password</legend>
              <div>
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
                label="Type your password again"
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <Checkbox error={errors.terms?.message} {...register('terms')}>
                I agree to the{' '}
                {/* TODO: build /terms and /privacy */}
                <Link to="/terms" className="mx-1 font-bold underline underline-offset-4">
                  terms of use
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="mx-1 font-bold underline underline-offset-4">
                  privacy policy
                </Link>
                .
              </Checkbox>
              <div data-auth-field className="grid gap-3 pt-2 sm:grid-cols-[auto_1fr]">
                <SubmitButton type="button" variant="secondary" onClick={goBack} className="sm:w-auto">
                  <ArrowLeft aria-hidden="true" className="h-5 w-5" />
                  Back
                </SubmitButton>
                <SubmitButton loading={isSubmitting} loadingText="Creating your accountâ€¦">
                  Create account
                </SubmitButton>
              </div>
            </fieldset>
          )}
        </div>
      </form>

      <p data-auth-field className="mt-8 text-center text-lg">
        Already have an account?{' '}
        <Link to="/login" className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
