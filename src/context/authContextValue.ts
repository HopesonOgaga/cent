import { createContext } from 'react';
import type { AuthResponse, OAuthProvider, Session, SignInOptions, SignUpInput, User } from '../services/auth';

export interface AuthContextValue {
  user: User | null;
  /** True until the stored session has been checked on first load. */
  loading: boolean;
  signIn: (email: string, password: string, options?: SignInOptions) => Promise<AuthResponse<Session>>;
  signUp: (input: SignUpInput) => Promise<AuthResponse<{ user: User; needsEmailConfirmation: boolean }>>;
  signInWithOAuth: (provider: OAuthProvider) => Promise<AuthResponse<{ url: string }>>;
  resetPassword: (email: string) => Promise<AuthResponse<{ sent: true }>>;
  signOut: () => Promise<AuthResponse<null>>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
