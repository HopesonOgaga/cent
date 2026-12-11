import { useState } from 'react';
import type { AuthError } from '../services/auth';

interface CodeStepOptions {
  /** Checks the code with the auth service. */
  verify: (code: string) => Promise<{ error: AuthError | null }>;
  /** Lock the step after this many wrong codes. */
  maxAttempts?: number;
  /** Shown once the step is locked. */
  lockedMessage?: string;
}

/**
 * State for one "enter the 6-digit code" step: checking, wrong-code errors
 * (with a key so each one shakes), success, and an optional lock.
 * Note: the lock here is a courtesy in the UI; the backend must enforce its own.
 */
export function useCodeStep({ verify, maxAttempts, lockedMessage }: CodeStepOptions) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [errorKey, setErrorKey] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const locked = maxAttempts !== undefined && attempts >= maxAttempts;

  const fail = (message: string): void => {
    setError(message);
    setErrorKey((k) => k + 1);
  };

  const submit = async (value: string = code): Promise<void> => {
    if (verifying || success || locked) return;
    if (value.length < 6) {
      fail('Please enter all 6 digits.');
      return;
    }
    setVerifying(true);
    const { error: verifyError } = await verify(value);
    setVerifying(false);
    if (!verifyError) {
      setError(undefined);
      setSuccess(true);
      return;
    }
    const used = attempts + 1;
    setAttempts(used);
    fail(maxAttempts !== undefined && used >= maxAttempts && lockedMessage ? lockedMessage : verifyError.message);
  };

  const onChange = (value: string): void => {
    setCode(value);
  };

  return { code, error, errorKey, verifying, success, locked, submit, onChange };
}
