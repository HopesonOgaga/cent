import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { brand } from '../content';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../lib/authSchemas';
import { TextField } from '../components/auth/TextField';
import { SubmitButton } from '../components/auth/SubmitButton';
import { FormAlert } from '../components/auth/FormBits';

const BACK_LINK =
  'inline-flex min-h-12 items-center gap-2 text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }: ForgotPasswordValues): Promise<void> => {
    setServerError(null);
    const { error } = await resetPassword(email);
    if (error) {
      setServerError(error.message);
      return;
    }
    setSentTo(email);
  };

  if (sentTo) {
    return (
      <div data-auth-field role="status">
        <MailCheck aria-hidden="true" className="h-14 w-14 text-success" strokeWidth={1.5} />
        <h1 className="mt-6 font-serif text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1]">Check your email</h1>
        <p className="mt-4 text-xl">
          If there's an account for <strong className="break-all">{sentTo}</strong>, we've sent a link to reset your
          password. It can take a few minutes, so check your spam folder too.
        </p>
        <p className="mt-4 text-xl">
          Still stuck? Call us on{' '}
          <a href={brand.supportPhoneHref} className="font-bold underline underline-offset-4">
            {brand.supportPhoneDisplay}
          </a>
          .
        </p>
        <Link to="/login" className={`${BACK_LINK} mt-8`}>
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <div data-auth-field className="mb-8">
        <h1 className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05]">Reset your password</h1>
        <p className="mt-3 text-xl text-subtle">Enter your email and we'll send you a link to choose a new one.</p>
      </div>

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
            Send reset link
          </SubmitButton>
        </div>
      </form>

      <div data-auth-field className="mt-8">
        <Link to="/login" className={BACK_LINK}>
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back to log in
        </Link>
      </div>
    </>
  );
}
