import { createContext } from 'react';
import type { AuthService, User } from '../services/auth';

/** The service's methods (sign-in/verify ones also update `user`), plus the current user. */
export interface AuthContextValue extends Omit<AuthService, 'getSession'> {
  user: User | null;
  /** True until the stored session has been checked on first load. */
  loading: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
