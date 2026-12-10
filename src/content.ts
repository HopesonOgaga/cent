/**
 * All landing-page copy lives here so it can be edited without touching
 * the components.
 *
 * PLACEHOLDERS: every number in `strength.stats`, the phone number, the
 * hero chip figures and the footer disclaimer are invented. Replace them
 * with real, verifiable figures before going live.
 */

export interface Cta {
  label: string;
  href: string;
}

export interface NavLink {
  label: string;
  /** Section id this link scrolls to (without the #). */
  target: string;
}

export interface MediaImage {
  src: string;
  alt: string;
}

export interface FeatureImage extends MediaImage {
  /** CSS object-position, used to crop the same photo in different ways. */
  objectPosition: string;
  /** Grade a palette-breaking photo (the red background) to monochrome. */
  graded?: boolean;
}

export type TrustIcon = 'lock' | 'bell' | 'phone';
export type PathIcon = 'compass' | 'glasses';
/** Which HTML/CSS phone-UI snippet a feature panel shows. */
export type FeatureMock = 'spending' | 'bill' | 'savings' | 'textSize' | 'lesson';
export type SocialIcon = 'facebook' | 'instagram' | 'youtube' | 'linkedin';

export interface TrustPoint {
  icon: TrustIcon;
  title: string;
  body: string;
}

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  /** True until a real, verified figure replaces it. */
  placeholder: boolean;
}

export interface Feature {
  number: string;
  title: string;
  body: string;
  image: FeatureImage;
  mock: FeatureMock;
}

export interface AudiencePath {
  id: string;
  icon: PathIcon;
  title: string;
  intro: string;
  benefits: readonly string[];
  cta: Cta;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HeroChip {
  id: string;
  label: string;
  value: string;
}

export interface FooterColumn {
  title: string;
  links: readonly Cta[];
}

export interface SocialLink {
  icon: SocialIcon;
  label: string;
  href: string;
}

export const brand = {
  name: 'Steadfast',
  /* PLACEHOLDER: replace with the real support line. */
  supportPhoneDisplay: '1-800-555-0123',
  supportPhoneHref: 'tel:+18005550123',
  supportHours: 'Lines open 8am to 8pm, every day.',
} as const;

export const media = {
  hero: '/images/horse3.jpg',
  /* Hero background video: swap these two lines to use a different clip. */
  heroVideo: '/videos/horsevid.mp4',
  heroPoster: '/images/horsevid-poster.jpg',
  strength: '/images/horse.jpg',
  redHorse: '/images/horse1.jpg',
  mane: '/images/horseb.jpg',
  herdVideo: '/videos/horsevid.mp4',
  herdPoster: '/images/horsevid-poster.jpg',
  droneVideo: '/videos/horsevid1.mp4',
  dronePoster: '/images/horsevid1-poster.jpg',
} as const;

/* The header's menus now live in src/data/navigation.ts. These are kept for reference. */
const navLinks: readonly NavLink[] = [
  { label: 'How it works', target: '#' },
  { label: 'Security', target: '#' },
  { label: 'Pricing', target: '#' },
  { label: 'Help', target: '#' },
];
// Your second list (was a syntax error after the array above):
// { label: 'buy', target: '#' }, { label: 'sell', target: '#' },
// { label: 'prices', target: '#' }, { label: 'company', target: '#' },

export const nav = {
  links: navLinks,
  login: { label: 'Log in', href: '#login' } satisfies Cta,
  cta: { label: 'Get started', href: '#get-started' } satisfies Cta,
  skip: 'Skip to content',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  menuHelp: 'Need a hand? Call us.',
} as const;

const heroChips: readonly HeroChip[] = [
  { id: 'bills', label: 'Bills paid', value: 'All 4 on time ✓' },
  { id: 'saved', label: 'Saved this month', value: '$214' },
  { id: 'fraud', label: 'Fraud check', value: 'All clear' },
];

export const hero = {
  /* "\n" marks the line breaks for the line-by-line reveal. */
  headline: 'One account for everything crypto.',subheading: 'Buy, sell, trade and send crypto from one place, paying the way you already do.',
  // primaryCta: { label: "Get started — it's free", href: '#get-started' } satisfies Cta,
  // secondaryCta: { label: 'See how it works', href: '#how-it-works' } satisfies Cta,
  scrollLabel: 'Scroll to explore',
  imageAlt: "A black horse's head emerging from total darkness, one amber eye catching the light.",
  videoLabel: 'A herd of horses galloping across a dusty plain at dawn',
  chips: heroChips,
} as const;

export const ticker = {
  label: 'What you can count on',
  items: [
    'Bank-level encryption',
    'Real people on the phone',
    'No hidden fees',
    'Free to start',
    'Fraud alerts by text',
    'Large text, any time',
  ],
  pause: 'Pause the moving text',
  play: 'Play the moving text',
} as const;

export const reassurance = {
  label: "You're not alone",
  heading: 'A herd moves together.',
  message:
    'Horses never cross open ground alone. Neither should you. Every member has a real team behind them: people who answer the phone, explain things plainly and help you decide. Help is always close.',
  videoLabel: 'A herd of horses galloping across a dusty plain at dawn',
} as const;

const trustPoints: readonly TrustPoint[] = [
  {
    icon: 'lock',
    title: 'Bank-level encryption',
    body: 'Your details are locked and scrambled, so only you can see them.',
  },
  {
    icon: 'bell',
    title: 'Fraud alerts',
    body: 'If a payment looks unusual, we message you before it goes through.',
  },
  {
    icon: 'phone',
    title: 'Real people on the phone',
    body: 'Call us any day, 8am to 8pm. No robots, no menus to fight with.',
  },
];

/* PLACEHOLDER FIGURES: replace with real, verifiable numbers. */
const stats: readonly Stat[] = [
  { value: 48000, suffix: '+', label: 'Members helped to feel in control', placeholder: true },
  { value: 640, prefix: '$', label: 'Average saved in the first year', placeholder: true },
  { value: 90, suffix: ' sec', label: 'Average wait to reach a real person', placeholder: true },
];

export const strength = {
  label: 'Built strong, kept safe',
  heading: "Strength you don't have to think about.",
  intro:
    'Your money is protected the way a bank protects it. If something looks wrong, we tell you straight away. Then a person sorts it out with you.',
  imageAlt: 'A black horse rearing up over a low fire, smoke curling around its legs.',
  trust: trustPoints,
  stats,
} as const;

const featureItems: readonly Feature[] = [
  {
    number: '01',
    title: 'See where your money goes',
    body: 'Every payment is sorted into plain groups like Food, Home and Travel. One look tells you how your month is going.',
    image: {
      src: media.mane,
      alt: "A black horse's chest and flowing mane, lit softly from the side.",
      objectPosition: '50% 40%',
    },
    mock: 'spending',
  },
  {
    number: '02',
    title: "Bill reminders before they're due",
    body: 'We remind you three days before each bill, so nothing catches you by surprise.',
    image: {
      src: media.redHorse,
      alt: "A horse's head in profile, calm and alert.",
      objectPosition: '50% 50%',
      graded: true,
    },
    mock: 'bill',
  },
  {
    number: '03',
    title: 'Save without thinking',
    body: 'Choose a small amount to set aside each week. We move it for you, quietly, until you reach your goal.',
    image: {
      src: media.hero,
      alt: "Close view of a black horse's eye, glowing amber in the dark.",
      objectPosition: '45% 32%',
    },
    mock: 'savings',
  },
  {
    number: '04',
    title: 'Large text & easy mode',
    body: 'Turn on bigger text, bolder buttons and fewer screens. Switch it on in one tap, any time.',
    image: {
      src: media.hero,
      alt: "The curve of a black horse's muzzle against a dark background.",
      objectPosition: '20% 68%',
    },
    mock: 'textSize',
  },
  {
    number: '05',
    title: 'Learn as you go',
    body: 'Short, friendly money lessons, two minutes each, appear when they are useful. No tests, no judgement.',
    image: {
      src: media.mane,
      alt: "Strands of a horse's mane catching the light.",
      objectPosition: '80% 30%',
    },
    mock: 'lesson',
  },
];

export const features = {
  label: 'Simple by design',
  heading: 'Five things, done well.',
  intro: 'No clutter. No jargon. Each part of Steadfast does one job, and does it clearly.',
  items: featureItems,
} as const;

export const freedom = {
  label: 'Room to run',
  headlineLeft: 'Room',
  headlineRight: 'to run.',
  body: "Whether you're paying your first rent or enjoying your retirement, Steadfast keeps your money at a steady pace. So you can get on with living.",
  videoLabel: 'Grey, white and paint horses running over dark wet grass, seen from above',
} as const;

const pathItems: readonly AudiencePath[] = [
  {
    id: 'new',
    icon: 'compass',
    title: 'New to managing money?',
    intro: "We'll guide you. No question is too small.",
    benefits: [
      'A step-by-step setup that takes about ten minutes.',
      'Plain explanations for every word we use.',
      'Small lessons that grow with you.',
    ],
    cta: { label: 'Start learning as you go', href: '#get-started' },
  },
  {
    id: 'simple',
    icon: 'glasses',
    title: 'Prefer things simple and clear?',
    intro: 'Easy mode keeps every screen calm and readable.',
    benefits: [
      'Large text and easy mode from the very first screen.',
      'Fewer buttons and clearer choices.',
      "A real person to call whenever you'd like help.",
    ],
    cta: { label: 'Set up easy mode', href: '#get-started' },
  },
];

export const paths = {
  label: 'Two ways in',
  heading: 'Start the way that suits you.',
  items: pathItems,
} as const;

const faqItems: readonly FaqItem[] = [
  {
    id: 'safe',
    question: 'Is my money safe?',
    answer:
      'Yes. Your details are protected with bank-level encryption, and we watch for unusual payments around the clock. If something looks wrong, we message you before it goes through.',
  },
  {
    id: 'person',
    question: 'Can I talk to a real person?',
    answer: `Always. Call ${brand.supportPhoneDisplay}, 8am to 8pm, every day. A trained member of our team will answer, not a recording.`,
  },
  {
    id: 'free',
    question: 'Is it really free?',
    answer:
      'Yes. Budgeting, bill reminders, saving and support by phone are free. There are no hidden fees, and you can stop any time.',
  },
  {
    id: 'tech',
    question: "What if I'm not good with technology?",
    answer:
      'That is exactly who we built it for. Easy mode gives you large text and fewer buttons, and we can walk you through setup on the phone.',
  },
  {
    id: 'family',
    question: 'Can my family help me?',
    answer:
      'Yes. You can invite someone you trust to see your account or get bill reminders too. You choose what they can see, and you can change it any time.',
  },
];

export const faq = {
  label: 'Plain answers',
  heading: 'Questions people ask us.',
  items: faqItems,
} as const;

export const closing = {
  label: 'Free to start',
  heading: 'Steady money\nstarts today.',
  support: "It's free to start and you can stop any time. No pressure, ever.",
  pricingNote: 'Free to start · No monthly fee · No hidden charges',
  primaryCta: { label: "Get started — it's free", href: '#get-started' } satisfies Cta,
  secondaryLabel: 'Talk to a real person',
} as const;

const footerColumns: readonly FooterColumn[] = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Easy mode', href: '#how-it-works' },
      { label: 'Bill reminders', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Questions', href: '#help' },
      { label: 'Call us', href: brand.supportPhoneHref },
      { label: 'Setting up', href: '#help' },
      { label: 'Report fraud', href: '#help' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', href: '#about' },
      { label: 'Careers', href: '#careers' },
      { label: 'Press', href: '#press' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '#privacy' },
      { label: 'Terms', href: '#terms' },
      { label: 'Accessibility', href: '#accessibility' },
      { label: 'Cookies', href: '#cookies' },
    ],
  },
];

const socialLinks: readonly SocialLink[] = [
  { icon: 'facebook', label: 'Steadfast on Facebook', href: '#facebook' },
  { icon: 'instagram', label: 'Steadfast on Instagram', href: '#instagram' },
  { icon: 'youtube', label: 'Steadfast on YouTube', href: '#youtube' },
  { icon: 'linkedin', label: 'Steadfast on LinkedIn', href: '#linkedin' },
];

export const footer = {
  newsletterHeading: 'Get money tips by email',
  newsletterIntro: 'One short, useful email a month. No spam. Unsubscribe in one click.',
  emailLabel: 'Your email address',
  submitLabel: 'Sign me up',
  thanks: "Thank you. Your first tip is on its way.",
  invalid: 'Please enter an email address, like name@example.com.',
  columns: footerColumns,
  socials: socialLinks,
  stores: [
    { label: 'Download on the', store: 'App Store', href: '#app-store' },
    { label: 'Get it on', store: 'Google Play', href: '#google-play' },
  ],
  backToTop: 'Back to top',
  /* PLACEHOLDER: replace with the real regulatory wording. */
  disclaimer:
    'Steadfast is a financial technology company, not a bank. Banking services are provided by our partner bank, Member FDIC. Placeholder text: replace with your regulatory disclosure.',
} as const;
