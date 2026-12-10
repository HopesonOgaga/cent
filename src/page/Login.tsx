import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginValues } from '../lib/authSchemas';
import type { OAuthProvider } from '../services/auth';
import { AuthTabs } from '../components/auth/AuthTabs';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { SubmitButton } from '../components/auth/SubmitButton';
import { Checkbox, FormAlert, OAuthButtons, OrDivider } from '../components/auth/FormBits';

function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') {
    return state.from;
  }
  return '/dashboard';
}

export default function Login() {
  const { signIn, signInWithOAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState<{ message: string; tone: 'error' | 'info' } | null>(null);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  const onSubmit = async (values: LoginValues): Promise<void> => {
    setNotice(null);
    const { error } = await signIn(values.email, values.password, { remember: values.remember });
    if (error) {
      setNotice({ message: error.message, tone: 'error' });
      return;
    }
    navigate(redirectTarget(location.state), { replace: true });
  };

  const onOAuth = async (provider: OAuthProvider): Promise<void> => {
    setNotice(null);
    setOauthLoading(provider);
    const { error } = await signInWithOAuth(provider);
    setOauthLoading(null);
    if (error) setNotice({ message: error.message, tone: 'info' });
  };

  return (
    <>
      <div data-auth-field className="mb-8">
        <h1 className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.05]">Welcome back</h1>
        <p className="mt-3 text-xl text-subtle">Log in to see your money, bills and savings.</p>
      </div>

      <AuthTabs />

      <FormAlert message={notice?.message} tone={notice?.tone} />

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

        <div data-auth-field className="flex flex-wrap items-center justify-between gap-x-4">
          <Checkbox {...register('remember')}>Remember me on this device</Checkbox>
          <Link
            to="/forgot-password"
            className="inline-flex min-h-12 items-center text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal"
          >
            Forgot password?
          </Link>
        </div>

        <div data-auth-field>
          <SubmitButton loading={isSubmitting} loadingText="Logging you in…">
            Log in
          </SubmitButton>
        </div>
      </form>

      <OrDivider />
      <OAuthButtons onSelect={onOAuth} loading={oauthLoading} />

      <p data-auth-field className="mt-8 text-center text-lg">
        New here?{' '}
        <Link to="/signup" className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
