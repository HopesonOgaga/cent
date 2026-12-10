import { z } from 'zod';
import { meetsAllRules } from './passwordRules';

/** Plain-language messages, shown next to each field. */
const email = z
  .string()
  .trim()
  .min(1, 'Please enter your email address.')
  .email('Please enter a valid email, like name@example.com.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Please enter your password.'),
  remember: z.boolean(),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name, like Mary Jones.'),
    email,
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || /^[+()\d\s.-]{7,20}$/.test(v), 'Please enter a phone number, like 555 123 4567, or leave it blank.'),
    password: z.string().refine(meetsAllRules, 'Your password needs everything on the checklist below.'),
    confirmPassword: z.string().min(1, 'Please type your password again.'),
    terms: z.boolean().refine((v) => v, 'Please tick the box to agree to the terms.'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: "The two passwords don't match yet.",
  });
export type SignUpValues = z.infer<typeof signUpSchema>;

/** Fields checked before moving from step 1 to step 2. */
export const SIGN_UP_STEP_ONE = ['fullName', 'email', 'phone'] as const satisfies ReadonlyArray<keyof SignUpValues>;
