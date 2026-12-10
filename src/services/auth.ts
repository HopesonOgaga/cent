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

export type OAuthProvider = 'google' | 'apple';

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
  phone?: string;
  password: string;
}

export interface SignInOptions {
  /** Keep the session after the browser closes. */
  remember?: boolean;
}

export interface AuthService {
  signIn(email: string, password: string, options?: SignInOptions): Promise<AuthResponse<Session>>;
  signUp(input: SignUpInput): Promise<AuthResponse<{ user: User; needsEmailConfirmation: boolean }>>;
  signInWithOAuth(provider: OAuthProvider): Promise<AuthResponse<{ url: string }>>;
  resetPassword(email: string): Promise<AuthResponse<{ sent: true }>>;
  signOut(): Promise<AuthResponse<null>>;
  getSession(): Promise<AuthResponse<Session>>;
}

/* ------------------------------------------------------------------ */
/* Mock (no backend). 1 second delay so loading states are visible.   */
/* Demo errors:                                                        */
/*   sign up with taken@example.com  -> "already registered"           */
/*   log in with wrong@example.com   -> "email and password don't match" */
/* ------------------------------------------------------------------ */

const SESSION_KEY = 'steadfast.session';
const DAY = 24 * 60 * 60 * 1000;

function wait(ms = 1000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ok<T>(data: T): AuthResponse<T> {
  return { data, error: null };
}

function fail<T>(message: string): AuthResponse<T> {
  return { data: null, error: { message } };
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
  for (const store of [localStorage, sessionStorage]) {
    const raw = store.getItem(SESSION_KEY);
    if (!raw) continue;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isSession(parsed) && parsed.expiresAt > Date.now()) return parsed;
    } catch {
      /* ignore broken JSON */
    }
    store.removeItem(SESSION_KEY);
  }
  return null;
}

function storeSession(session: Session, remember: boolean): void {
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export const mockAuthService: AuthService = {
  async signIn(email, _password, options = {}) {
    await wait();
    const normalised = email.trim().toLowerCase();
    if (normalised === 'wrong@example.com') {
      return fail("That email and password don't match. Please check them and try again.");
    }
    const session: Session = {
      user: { id: `mock-${normalised}`, email: normalised, fullName: nameFromEmail(normalised) },
      expiresAt: Date.now() + (options.remember ? 30 * DAY : DAY),
    };
    storeSession(session, Boolean(options.remember));
    return ok(session);
  },

  async signUp({ fullName, email, phone }) {
    await wait();
    const normalised = email.trim().toLowerCase();
    if (normalised === 'taken@example.com') {
      return fail('This email is already registered. Try logging in, or reset your password.');
    }
    return ok({
      user: { id: `mock-${normalised}`, email: normalised, fullName: fullName.trim(), phone: phone || undefined },
      needsEmailConfirmation: true,
    });
  },

  async signInWithOAuth(provider) {
    await wait(600);
    const name = provider === 'google' ? 'Google' : 'Apple';
    return fail(`Signing in with ${name} isn't available yet. Please use your email for now.`);
  },

  async resetPassword() {
    await wait();
    // Always "sent", so nobody can use this form to find out who has an account.
    return ok({ sent: true as const });
  },

  async signOut() {
    await wait(300);
    clearSession();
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

export const supabaseAuthService: AuthService = {
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return error || !data.session ? fail(error?.message ?? 'Could not log in.') : ok(toSession(data.session));
  },
  async signUp({ fullName, email, phone, password }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone }, emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error || !data.user) return fail(error?.message ?? 'Could not create your account.');
    return ok({
      user: { id: data.user.id, email: data.user.email ?? email, fullName, phone },
      needsEmailConfirmation: !data.session,
    });
  },
  async signInWithOAuth(provider) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    return error ? fail(error.message) : ok({ url: data.url ?? '' });
  },
  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`, // TODO: build /reset-password
    });
    return error ? fail(error.message) : ok({ sent: true as const });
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
