export interface PasswordRule {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

/** Shared with the sign-up schema, so the checklist and validation always agree. */
export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'number', label: 'A number', test: (p) => /\d/.test(p) },
  { id: 'case', label: 'A capital and a small letter', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: 'symbol', label: 'A symbol, like ! or ?', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function meetsAllRules(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
