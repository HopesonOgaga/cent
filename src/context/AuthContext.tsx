import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService, type User } from '../services/auth';
import { AuthContext, type AuthContextValue } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService.getSession().then(({ data }) => {
      if (!active) return;
      setUser(data?.user ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback<AuthContextValue['signIn']>(async (email, password, options) => {
    const result = await authService.signIn(email, password, options);
    if (result.data) setUser(result.data.user);
    return result;
  }, []);

  const signOut = useCallback<AuthContextValue['signOut']>(async () => {
    const result = await authService.signOut();
    if (!result.error) setUser(null);
    return result;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn,
      signUp: (input) => authService.signUp(input),
      signInWithOAuth: (provider) => authService.signInWithOAuth(provider),
      resetPassword: (email) => authService.resetPassword(email),
      signOut,
    }),
    [user, loading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
