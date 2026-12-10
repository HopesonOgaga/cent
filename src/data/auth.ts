/**
 * Copy for the auth pages' brand panel.
 * PLACEHOLDER FIGURES: the stats are invented. Replace them with real numbers.
 */

export type TrustIconName = 'lock' | 'shield' | 'phone';

export interface AuthStat {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface AuthTrustItem {
  icon: TrustIconName;
  text: string;
}

export const brandImage = {
  src: '/images/horse3.jpg',
  alt: "A black horse's head emerging from darkness, calm and alert.",
};

/** The brand headline swaps (with a soft fade) as you move between auth pages. */
export const brandHeadlines: Record<string, string> = {
  '/login': 'Steady, safe and simple. Welcome back.',
  '/signup': 'A calmer way to look after your money.',
  '/forgot-password': "Locked out? We'll help you back in.",
};
export const defaultBrandHeadline = 'Steady, safe and simple.';

export const authStats: AuthStat[] = [
  { value: 48000, suffix: '+', label: 'Members' },
  { value: 50, label: 'States covered' },
  { value: 4.9, decimals: 1, suffix: '/5', label: 'Support rating' },
];

export const authTrust: AuthTrustItem[] = [
  { icon: 'lock', text: 'Bank-level encryption' },
  { icon: 'shield', text: 'We never sell your data' },
  { icon: 'phone', text: 'Real people on the phone' },
];
