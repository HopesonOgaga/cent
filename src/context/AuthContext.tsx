import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService, type User } from '../services/auth';
import { AuthContext, type AuthContextValue } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void authService.getSession().then(({ data }) => {
      if (!active) return;
      setUser(data?.user ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const verifySignInCode = useCallback<AuthContextValue['verifySignInCode']>(async (code) => {
    const result = await authService.verifySignInCode(code);
    if (result.data) setUser(result.data.user);
    return result;
  }, []);

  const verifyEmailCode = useCallback<AuthContextValue['verifyEmailCode']>(async (email, code) => {
    const result = await authService.verifyEmailCode(email, code);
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
      signIn: (email, password) => authService.signIn(email, password),
      verifySignInCode,
      signUp: (input) => authService.signUp(input),
      verifyEmailCode,
      resendCode: (email, purpose) => authService.resendCode(email, purpose),
      requestPasswordReset: (email) => authService.requestPasswordReset(email),
      resetPassword: (code, newPassword) => authService.resetPassword(code, newPassword),
      signOut,
    }),
    [user, loading, verifySignInCode, verifyEmailCode, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
