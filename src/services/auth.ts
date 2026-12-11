/**
 * Auth service: one typed interface, two implementations.
 *
 * `authService` (bottom of the file) is the active one. Today it is the mock.
 * To switch to Supabase later:
 *   1. npm install @supabase/supabase-js
 *   2. add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local
 *   3. uncomment `supabaseAuthService` below
 *   4. change the last line to: export const authService: AuthService = supabaseAuthService;
 */

export type AuthError = { message: string };
/** Same shape Supabase returns: data or error, never both. */
export type AuthResponse<T> = { data: T | null; error: AuthError | null };

/** Where the sign-in code comes from: an authenticator app, or an email. */
export type CodeFactor = 'totp' | 'email';
export type CodePurpose = 'signin' | 'signup' | 'reset';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
}

export interface Session {
  user: User;
  /** Unix time in ms. */
  expiresAt: number;
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthService {
  /** Step 1 of sign-in. A code is always required before a session exists. */
  signIn(email: string, password: string): Promise<AuthResponse<{ requiresCode: true; factor: CodeFactor }>>;
  /** Step 2 of sign-in. */
  verifySignInCode(code: string): Promise<AuthResponse<Session>>;
  /** Creates the account and sends a 6-digit code to the email. */
  signUp(input: SignUpInput): Promise<AuthResponse<{ email: string }>>;
  /** Confirms the email; the user is signed in afterwards. */
  verifyEmailCode(email: string, code: string): Promise<AuthResponse<Session>>;
  resendCode(email: string, purpose: CodePurpose): Promise<AuthResponse<{ sent: true }>>;
  /** Sends a 6-digit reset code. */
  requestPasswordReset(email: string): Promise<AuthResponse<{ sent: true }>>;
  resetPassword(code: string, newPassword: string): Promise<AuthResponse<{ reset: true }>>;
  signOut(): Promise<AuthResponse<null>>;
  getSession(): Promise<AuthResponse<Session>>;
}

/* ------------------------------------------------------------------ */
/* Mock (no backend). 1 second delay so loading states are visible.   */
/*   Every code: 123456                                                */
/*   Sign up with taken@example.com -> "email already registered"      */
/* ------------------------------------------------------------------ */

/** Which sign-in factor the mock pretends the account uses. Change to 'totp' to see the authenticator wording. */
const MOCK_SIGNIN_FACTOR: CodeFactor = 'email';
const MOCK_CODE = '123456';
const SESSION_KEY = 'steadfast.session';
const DAY = 24 * 60 * 60 * 1000;
const WRONG_CODE = "That code didn't match. Please try again.";

function wait(ms = 1000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ok<T>(data: T): AuthResponse<T> {
  return { data, error: null };
}

function fail<T>(message: string): AuthResponse<T> {
  return { data: null, error: { message } };
}

function normalise(email: string): string {
  return email.trim().toLowerCase();
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Friend';
  const word = local.split(/[._-]/)[0] ?? local;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as { user?: { id?: unknown; email?: unknown }; expiresAt?: unknown };
  return typeof v.expiresAt === 'number' && typeof v.user?.id === 'string' && typeof v.user.email === 'string';
}

function readStoredSession(): Session | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isSession(parsed) && parsed.expiresAt > Date.now()) return parsed;
  } catch {
    /* ignore broken JSON */
  }
  localStorage.removeItem(SESSION_KEY);
  return null;
}

function startSession(user: User): Session {
  const session: Session = { user, expiresAt: Date.now() + DAY };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/** In-memory state between the two steps of each flow. */
const pending: { signInEmail: string | null; resetEmail: string | null; names: Map<string, string> } = {
  signInEmail: null,
  resetEmail: null,
  names: new Map(),
};

export const mockAuthService: AuthService = {
  async signIn(email) {
    await wait();
    pending.signInEmail = normalise(email);
    return ok({ requiresCode: true as const, factor: MOCK_SIGNIN_FACTOR });
  },

  async verifySignInCode(code) {
    await wait();
    const email = pending.signInEmail;
    if (!email) return fail('Your sign-in has timed out. Please enter your email and password again.');
    if (code !== MOCK_CODE) return fail(WRONG_CODE);
    pending.signInEmail = null;
    return ok(startSession({ id: `mock-${email}`, email, fullName: pending.names.get(email) ?? nameFromEmail(email) }));
  },

  async signUp({ fullName, email }) {
    await wait();
    const address = normalise(email);
    if (address === 'taken@example.com') {
      return fail('This email is already registered. Try logging in, or reset your password.');
    }
    pending.names.set(address, fullName.trim());
    return ok({ email: address });
  },

  async verifyEmailCode(email, code) {
    await wait();
    if (code !== MOCK_CODE) return fail(WRONG_CODE);
    const address = normalise(email);
    return ok(startSession({ id: `mock-${address}`, email: address, fullName: pending.names.get(address) ?? nameFromEmail(address) }));
  },

  async resendCode() {
    await wait(600);
    return ok({ sent: true as const });
  },

  async requestPasswordReset(email) {
    await wait();
    pending.resetEmail = normalise(email);
    // Always "sent", so nobody can use this form to find out who has an account.
    return ok({ sent: true as const });
  },

  async resetPassword(code) {
    await wait();
    if (!pending.resetEmail) return fail('Your reset has timed out. Please start again.');
    if (code !== MOCK_CODE) return fail(WRONG_CODE);
    pending.resetEmail = null;
    return ok({ reset: true as const });
  },

  async signOut() {
    await wait(300);
    localStorage.removeItem(SESSION_KEY);
    return ok(null);
  },

  async getSession() {
    const session = readStoredSession();
    return session ? ok(session) : fail('No active session.');
  },
};

/* ------------------------------------------------------------------ */
/* Supabase skeleton. Uncomment after installing @supabase/supabase-js */
/* ------------------------------------------------------------------ */

/*
import { createClient, type Session as SupabaseSession } from '@supabase/supabase-js';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

function toSession(s: SupabaseSession): Session {
  return {
    user: {
      id: s.user.id,
      email: s.user.email ?? '',
      fullName: String(s.user.user_metadata.full_name ?? ''),
      phone: s.user.phone || undefined,
    },
    expiresAt: (s.expires_at ?? 0) * 1000,
  };
}

// Between the two steps of each flow.
let signInFlow: { email: string; factor: CodeFactor; factorId?: string; challengeId?: string } | null = null;
let resetEmail: string | null = null;

export const supabaseAuthService: AuthService = {
  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return fail("That email and password don't match. Please check them and try again.");

    // Account has an authenticator app (TOTP): challenge it.
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const totp = factors?.totp[0];
    if (totp) {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: totp.id });
      if (challengeError) return fail(challengeError.message);
      signInFlow = { email, factor: 'totp', factorId: totp.id, challengeId: challenge.id };
      return ok({ requiresCode: true as const, factor: 'totp' as const });
    }

    // Otherwise: sign out the password session and require an emailed code.
    await supabase.auth.signOut();
    const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (otpError) return fail(otpError.message);
    signInFlow = { email, factor: 'email' };
    return ok({ requiresCode: true as const, factor: 'email' as const });
  },

  async verifySignInCode(code) {
    if (!signInFlow) return fail('Your sign-in has timed out. Please enter your email and password again.');
    if (signInFlow.factor === 'totp' && signInFlow.factorId && signInFlow.challengeId) {
      const { error } = await supabase.auth.mfa.verify({
        factorId: signInFlow.factorId,
        challengeId: signInFlow.challengeId,
        code,
      });
      if (error) return fail("That code didn't match. Please try again.");
      const { data } = await supabase.auth.getSession();
      signInFlow = null;
      return data.session ? ok(toSession(data.session)) : fail('Could not sign you in.');
    }
    const { data, error } = await supabase.auth.verifyOtp({ email: signInFlow.email, token: code, type: 'email' });
    if (error || !data.session) return fail("That code didn't match. Please try again.");
    signInFlow = null;
    return ok(toSession(data.session));
  },

  async signUp({ fullName, email, password }) {
    // With "Confirm email" on and the email template using {{ .Token }}, Supabase sends a 6-digit code.
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    if (error || !data.user) return fail(error?.message ?? 'Could not create your account.');
    return ok({ email });
  },

  async verifyEmailCode(email, code) {
    const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'signup' });
    return error || !data.session ? fail("That code didn't match. Please try again.") : ok(toSession(data.session));
  },

  async resendCode(email, purpose) {
    if (purpose === 'signup') {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      return error ? fail(error.message) : ok({ sent: true as const });
    }
    if (purpose === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      return error ? fail(error.message) : ok({ sent: true as const });
    }
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    return error ? fail(error.message) : ok({ sent: true as const });
  },

  async requestPasswordReset(email) {
    // The "Reset password" email template must use {{ .Token }} to send a code instead of a link.
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return fail(error.message);
    resetEmail = email;
    return ok({ sent: true as const });
  },

  async resetPassword(code, newPassword) {
    if (!resetEmail) return fail('Your reset has timed out. Please start again.');
    const { error: verifyError } = await supabase.auth.verifyOtp({ email: resetEmail, token: code, type: 'recovery' });
    if (verifyError) return fail("That code didn't match. Please try again.");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return fail(error.message);
    await supabase.auth.signOut();
    resetEmail = null;
    return ok({ reset: true as const });
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    return error ? fail(error.message) : ok(null);
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    return error || !data.session ? fail(error?.message ?? 'No active session.') : ok(toSession(data.session));
  },
};
*/

/** The active service. Switch to `supabaseAuthService` when the backend is ready. */
export const authService: AuthService = mockAuthService;
