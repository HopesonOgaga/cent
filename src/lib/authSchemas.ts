import { z } from 'zod';
import { meetsAllRules } from './passwordRules';

/** Plain-language messages, shown next to each field. */
const email = z
  .string()
  .trim()
  .min(1, 'Please enter your email address.')
  .email('Please enter a valid email, like name@example.com.');

const newPassword = z.string().refine(meetsAllRules, 'Your password needs everything on the checklist below.');
const confirmPassword = z.string().min(1, 'Please type your password again.');
const PASSWORDS_MATCH = { path: ['confirmPassword'], message: "The two passwords don't match yet." };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Please enter your password.'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name, like Mary Jones.'),
    email,
    password: newPassword,
    confirmPassword,
    terms: z.boolean().refine((v) => v, 'Please tick the box to agree to the terms.'),
  })
  .refine((v) => v.password === v.confirmPassword, PASSWORDS_MATCH);
export type SignUpValues = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const newPasswordSchema = z
  .object({ password: newPassword, confirmPassword })
  .refine((v) => v.password === v.confirmPassword, PASSWORDS_MATCH);
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;

/** "jane@email.com" -> "j***@email.com", for "we sent a code to …". */
export function maskEmail(address: string): string {
  const [local = '', domain = ''] = address.split('@');
  return domain ? `${local.charAt(0)}***@${domain}` : address;
}
