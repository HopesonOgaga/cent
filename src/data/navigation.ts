/**
 * All header and mega-menu content.
 *
 * Routes that exist today: /, /login, /signup, /forgot-password, /dashboard.
 * Every other path below is marked TODO: it renders the "Coming soon" page
 * (the router's catch-all) until the real page is built.
 */

export type NavLinkItem = { label: string; to: string; external?: boolean };
export type NavColumn = { heading: string; links: NavLinkItem[] };
export type MegaMenuFeature = { eyebrow: string; title: string; excerpt: string; image: string; to: string };
export type MegaMenu = {
  id: string;
  label: string;
  headline: string;
  columns: NavColumn[];
  feature?: MegaMenuFeature;
};

export type AudienceOption = { id: string; label: string; to: string };

export type SocialPlatform = 'facebook' | 'x' | 'linkedin' | 'instagram' | 'youtube';
export type SocialLink = { platform: SocialPlatform; label: string; href: string };

const FEATURE_IMAGE = '/images/horse3.jpg';

/** The segmented toggle: who the site is showing content for. */
export const audiences: AudienceOption[] = [
  { id: 'personal', label: 'Personal', to: '/' },
  { id: 'family', label: 'Family', to: '/family' }, // TODO: build /family (helping a parent or relative)
];

export const megaMenus: MegaMenu[] = [
  {
    id: 'save',
    label: 'Save',
    headline: 'Put a little aside, without thinking about it.',
    columns: [
      {
        heading: 'Saving',
        links: [
          { label: 'Savings goals', to: '/save/goals' }, // TODO
          { label: 'Round-ups', to: '/save/round-ups' }, // TODO
          { label: 'Rainy-day fund', to: '/save/rainy-day' }, // TODO
        ],
      },
      {
        heading: 'Planning',
        links: [
          { label: 'Budget planner', to: '/save/budget' }, // TODO
          { label: 'Bill reminders', to: '/spend/bills' }, // TODO
        ],
      },
    ],
    feature: {
      eyebrow: 'Money Minute',
      title: 'How to save $500 this year, $10 at a time',
      excerpt: 'Small, steady amounts add up faster than you think. Here is a simple plan you can start this week.',
      image: FEATURE_IMAGE,
      to: '/learn/save-500', // TODO
    },
  },
  {
    id: 'spend',
    label: 'Spend',
    headline: 'Spend with confidence, every single day.',
    columns: [
      {
        heading: 'Everyday',
        links: [
          { label: 'Debit card', to: '/spend/card' }, // TODO
          { label: 'Send money', to: '/spend/send' }, // TODO
          { label: 'Bill reminders', to: '/spend/bills' }, // TODO
        ],
      },
      {
        heading: 'Staying safe',
        links: [
          { label: 'Fraud alerts', to: '/security' }, // TODO
          { label: 'Freeze your card', to: '/security' }, // TODO
        ],
      },
    ],
    feature: {
      eyebrow: 'Safety tip',
      title: 'Three signs a message is a scam',
      excerpt: 'Pressure, secrecy and odd payment requests. Learn to spot them, and know who to call if you are unsure.',
      image: FEATURE_IMAGE,
      to: '/learn/spot-a-scam', // TODO
    },
  },
  {
    id: 'learn',
    label: 'Learn',
    headline: 'Money, explained in plain words.',
    columns: [
      {
        heading: 'Lessons',
        links: [
          { label: 'Money basics', to: '/learn' }, // TODO
          { label: 'Two-minute lessons', to: '/learn/lessons' }, // TODO
          { label: 'Words we use', to: '/learn/glossary' }, // TODO
        ],
      },
      {
        heading: 'Support',
        links: [
          { label: 'Help centre', to: '/help' }, // TODO
          // TODO: replace with the real community URL.
          { label: 'Community forum', to: 'https://community.example.com', external: true },
        ],
      },
    ],
    feature: {
      eyebrow: 'Money Minute',
      title: 'What is a rainy-day fund?',
      excerpt: 'Money set aside for surprises, so a broken boiler is a bother, not a crisis.',
      image: FEATURE_IMAGE,
      to: '/learn/rainy-day-fund', // TODO
    },
  },
  {
    id: 'company',
    label: 'Company',
    headline: 'Steadfast is how families keep money steady.',
    columns: [
      {
        heading: 'Company',
        links: [
          { label: 'About us', to: '/about' }, // TODO (src/page/about.tsx is still empty)
          { label: 'Careers', to: '/careers' }, // TODO
          { label: 'Press', to: '/press' }, // TODO
        ],
      },
      {
        heading: 'Resources',
        links: [
          { label: 'Help centre', to: '/help' }, // TODO
          { label: 'Security', to: '/security' }, // TODO
          // TODO: replace with the real status page URL.
          { label: 'Service status', to: 'https://status.example.com', external: true },
        ],
      },
    ],
    feature: {
      eyebrow: 'From the team',
      title: 'Why we answer every call with a real person',
      excerpt: 'Money questions deserve a human answer. Here is how our support team works, and why it matters.',
      image: FEATURE_IMAGE,
      to: '/about', // TODO
    },
  },
];

export const contactLink: NavLinkItem = { label: 'Contact us', to: '/help' }; // TODO

// TODO: replace with the real profile URLs.
export const socialLinks: SocialLink[] = [
  { platform: 'facebook', label: 'Steadfast on Facebook', href: 'https://facebook.com' },
  { platform: 'x', label: 'Steadfast on X', href: 'https://x.com' },
  { platform: 'linkedin', label: 'Steadfast on LinkedIn', href: 'https://linkedin.com' },
  { platform: 'instagram', label: 'Steadfast on Instagram', href: 'https://instagram.com' },
  { platform: 'youtube', label: 'Steadfast on YouTube', href: 'https://youtube.com' },
];

/** The menu whose links include the current path, for highlighting its trigger. */
export function menuForPath(pathname: string): string | null {
  for (const menu of megaMenus) {
    const paths = menu.columns.flatMap((c) => c.links.filter((l) => !l.external).map((l) => l.to));
    if (menu.feature) paths.push(menu.feature.to);
    if (paths.some((to) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`)))) return menu.id;
  }
  return null;
}
