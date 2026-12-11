/**
 * All landing-page copy lives here so it can be edited without touching
 * the components.
 *
 * Voice: crypto, made calm and simple. Plain English, every crypto term
 * explained the first time it appears, no hype, no price predictions,
 * no promised returns.
 *
 * PLACEHOLDERS: every number in `strength.stats`, the sample coin prices,
 * the phone number and the footer disclaimer are invented. Replace them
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

export type TrustIcon = 'lock' | 'vault' | 'shield' | 'phone';
export type PathIcon = 'compass' | 'glasses';
/** Which HTML/CSS phone-UI snippet a feature panel shows. */
export type FeatureMock = 'buy' | 'send' | 'alert' | 'recurring' | 'lesson';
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

/** A coin in the price strip. */
export interface CoinSeed {
  symbol: string;
  name: string;
  /** US dollars. */
  price: number;
  /** Percent change over 24 hours, e.g. -1.2. */
  change24h: number;
}

/** One block of the blockchain thread: a section of the page. */
export interface ChainBlock {
  /** CSS selector of the section this block confirms on. */
  target: string;
  label: string;
}

export const brand = {
  name: 'Steadfast',
  /* PLACEHOLDER: replace with the real support line. */
  supportPhoneDisplay: '1-800-555-0123',
  supportPhoneHref: 'tel:+18005550123',
  supportHours: 'Lines open 8am to 8pm, every day.',
  /* PLACEHOLDER: replace with the real support inbox and email domain. */
  supportEmail: 'help@steadfast.com',
  officialDomain: 'steadfast.com',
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
  { label: 'Prices', target: '#' },
  { label: 'Help', target: '#' },
];

export const nav = {
  links: navLinks,
  login: { label: 'Log in', href: '#login' } satisfies Cta,
  cta: { label: 'Get started', href: '#get-started' } satisfies Cta,
  skip: 'Skip to content',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  menuHelp: 'Need a hand? Call us.',
} as const;

/* Not shown at the moment (commented out in Hero). */
const heroChips: readonly HeroChip[] = [
  { id: 'wallet', label: 'Your wallet', value: 'Protected ✓' },
  { id: 'weekly', label: 'Weekly buy', value: '$25 of Bitcoin' },
  { id: 'check', label: 'Address check', value: 'All clear' },
];

export const hero = {
  /* "\n" marks the line breaks for the line-by-line reveal. The last line decodes. */
  headline: 'One account for everything crypto.',
  subheading: 'Buy, hold and send crypto in a few simple steps — with real people ready to help.',
  primaryCta: { label: "Get started — it's free", href: '/signup' } satisfies Cta,
  secondaryCta: { label: 'See how it works', href: '#how-it-works' } satisfies Cta,
  scrollLabel: 'Scroll to explore',
  imageAlt: "A black horse's head emerging from total darkness, one amber eye catching the light.",
  videoLabel: 'A herd of horses galloping across a dusty plain at dawn',
  chips: heroChips,
} as const;

/* Sample figures, shown only until the first live prices arrive (see services/prices.ts). */
const coinSeeds: readonly CoinSeed[] = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67420.15, change24h: 1.24 },
  { symbol: 'ETH', name: 'Ethereum', price: 3285.4, change24h: -0.82 },
  { symbol: 'SOL', name: 'Solana', price: 152.36, change24h: 2.05 },
  { symbol: 'USDT', name: 'Tether', price: 1.0, change24h: 0.01 },
  { symbol: 'USDC', name: 'USD Coin', price: 1.0, change24h: 0.0 },
  { symbol: 'XRP', name: 'XRP', price: 0.5241, change24h: -1.37 },
  { symbol: 'ADA', name: 'Cardano', price: 0.4518, change24h: 0.66 },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.1532, change24h: -2.1 },
];

export const priceTicker = {
  label: 'Crypto prices',
  /* The strip's label: sample figures until the first real fetch, then live (or delayed if the APIs stop answering). */
  sampleNote: 'Sample prices',
  liveNote: 'Live prices',
  delayedNote: 'Prices delayed',
  coins: coinSeeds,
  /** How often prices are polled from CoinGecko, in ms (30 s stays well inside the free/demo limits). */
  refreshMs: 30000,
  /** With no successful update for this long, the label says "Prices delayed". */
  staleAfterMs: 120000,
  up: 'up',
  down: 'down',
  pause: 'Pause the moving prices',
  play: 'Play the moving prices',
} as const;

export const ticker = {
  label: 'What you can count on',
  items: [
    'Encryption and 2FA',
    'Most funds kept offline',
    'Real people on the phone',
    'Scam warnings built in',
    'Every fee shown upfront',
    'Large text, any time',
  ],
  pause: 'Pause the moving text',
  play: 'Play the moving text',
} as const;

export const reassurance = {
  label: "You're not alone",
  heading: 'A herd moves together.',
  message:
    "Horses never cross open ground alone, and you don't have to step into crypto alone either. Thousands of people are learning alongside you, and a real team guides every step: people who answer the phone, explain things plainly and never rush you.",
  videoLabel: 'A herd of horses galloping across a dusty plain at dawn',
} as const;

const trustPoints: readonly TrustPoint[] = [
  {
    icon: 'lock',
    title: 'Encryption and 2FA',
    body: 'Your account is locked with strong encryption and 2FA — a second check, like a code on your phone, before anyone can sign in.',
  },
  {
    icon: 'vault',
    title: 'Most funds in cold storage',
    body: "Most of the crypto we hold is kept offline in cold storage — away from the internet, where hackers can't reach it.",
  },
  {
    icon: 'shield',
    title: 'Scam warnings before you send',
    body: 'If a transfer looks risky, we pause and tell you why before anything leaves your wallet.',
  },
  {
    icon: 'phone',
    title: 'Real people on the phone',
    body: 'Call us any day, 8am to 8pm. No robots, no menus to fight with.',
  },
];

/* PLACEHOLDER FIGURES: replace with real, verifiable numbers. */
const stats: readonly Stat[] = [
  { value: 70, suffix: '+', label: 'Coins you can buy, hold and send', placeholder: true },
  { value: 120, suffix: '+', label: 'Countries where members use Steadfast', placeholder: true },
  { value: 4800, suffix: '+', label: 'Members taking their first steps with us', placeholder: true },
  { value: 4, suffix: ' min', label: 'Average wait for a reply from a real person', placeholder: true },
];

export const strength = {
  label: 'Built strong, kept safe',
  heading: "Strength you don't have to think about.",
  intro:
    'Your crypto sits in a built-in wallet — your secure place to keep crypto. We guard it in layers, warn you before risky moves, and a real person is always there to help.',
  imageAlt: 'A black horse rearing up over a low fire, smoke curling around its legs.',
  trust: trustPoints,
  stats,
} as const;

export const chart = {
  label: 'One simple view',
  title: 'Track your crypto in one simple view.',
  body: 'See everything you hold in one calm chart. No flashing numbers, no noise.',
  valueLabel: 'Example balance',
  value: '$1,240.00',
  note: 'Illustration only. Not real data or a prediction.',
} as const;

const featureItems: readonly Feature[] = [
  {
    number: '01',
    title: 'Buy crypto in 3 taps',
    body: 'Choose a coin, choose an amount, confirm. You see the exact price and every fee before you tap — nothing happens until you say so.',
    image: {
      src: media.mane,
      alt: "A black horse's chest and flowing mane, lit softly from the side.",
      objectPosition: '50% 40%',
    },
    mock: 'buy',
  },
  {
    number: '02',
    title: 'Send safely',
    body: "Our address checker reads the wallet address (the 'account number' for crypto) and warns you before you send to the wrong network.",
    image: {
      src: media.redHorse,
      alt: "A horse's head in profile, calm and alert.",
      objectPosition: '50% 50%',
      graded: true,
    },
    mock: 'send',
  },
  {
    number: '03',
    title: 'Price alerts',
    body: "Pick a coin and a price. We'll send you a calm message when it gets there, so you don't need to watch charts all day.",
    image: {
      src: media.hero,
      alt: "Close view of a black horse's eye, glowing amber in the dark.",
      objectPosition: '45% 32%',
    },
    mock: 'alert',
  },
  {
    number: '04',
    title: 'Auto-buy a little each week',
    body: 'A recurring buy puts the same small amount into crypto every week. It smooths out the ups and downs, and you can pause it any time.',
    image: {
      src: media.hero,
      alt: "The curve of a black horse's muzzle against a dark background.",
      objectPosition: '20% 68%',
    },
    mock: 'recurring',
  },
  {
    number: '05',
    title: 'Learn as you go',
    body: 'Bite-sized crypto lessons, two minutes each, appear when they are useful. No tests, no judgement, no jargon.',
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
  label: 'Money without borders',
  headlineLeft: 'Room',
  headlineRight: 'to run.',
  body: 'Crypto moves the way the internet does. Send value to family across the world, any day, any time, at any age — in minutes, not days.',
  videoLabel: 'Grey, white and paint horses running over dark wet grass, seen from above',
} as const;

const pathItems: readonly AudiencePath[] = [
  {
    id: 'new',
    icon: 'compass',
    title: 'New to crypto?',
    intro: "We'll guide you. No question is too small.",
    benefits: [
      'A step-by-step setup that takes about ten minutes.',
      'Every crypto word explained in plain English.',
      'Start small — from as little as $10.',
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
      'Fewer buttons, and a check before every transfer.',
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
    question: 'Is my crypto safe?',
    answer:
      'We protect your account with strong encryption and 2FA, keep most funds offline in cold storage, and warn you before risky transfers. Crypto prices can still go down, so only put in what you are comfortable with.',
  },
  {
    id: 'person',
    question: 'Can I talk to a real person?',
    answer: `Always. Call ${brand.supportPhoneDisplay}, 8am to 8pm, every day. A trained member of our team will answer, not a recording.`,
  },
  {
    id: 'free',
    question: 'What does it cost?',
    answer:
      'Opening an account is free and there is no monthly fee. When you buy, sell or send, the fee is shown in dollars before you confirm. No hidden charges.',
  },
  {
    id: 'tech',
    question: "What if I'm not good with technology?",
    answer:
      'That is exactly who we built it for. Easy mode gives you large text and fewer buttons, and we can walk you through your first purchase on the phone.',
  },
  {
    id: 'lose',
    question: 'Can I lose money?',
    answer:
      'Yes. Crypto prices go up and down, sometimes a lot in one day, and crypto is not a bank deposit. Start small, take your time, and never invest money you might need soon.',
  },
];

export const faq = {
  label: 'Plain answers',
  heading: 'Questions people ask us.',
  items: faqItems,
} as const;

export const closing = {
  label: 'Free to start',
  heading: 'The steady way\ninto crypto.',
  support: "It's free to sign up, you can start small, and you can stop any time. No pressure, ever.",
  riskNote: "Crypto prices can go up and down. Only invest what you're comfortable with.",
  pricingNote: 'Free to sign up · Fees shown before you confirm · No monthly fee',
  primaryCta: { label: "Get started — it's free", href: '#get-started' } satisfies Cta,
  secondaryLabel: 'Talk to a real person',
} as const;

/** The blockchain thread down the side of the page: one block per section. */
export const chain: readonly ChainBlock[] = [
  { target: '#hero', label: 'Steady' },
  { target: '[aria-labelledby="reassure-heading"]', label: 'Together' },
  { target: '#security', label: 'Protected' },
  { target: '#how-it-works', label: 'Simple' },
  { target: '[aria-labelledby="freedom-heading"]', label: 'Borderless' },
  { target: '[aria-labelledby="paths-heading"]', label: 'Your way' },
  { target: '#help', label: 'Answers' },
  { target: '#pricing', label: 'Begin' },
];

const footerColumns: readonly FooterColumn[] = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Buy crypto', href: '#how-it-works' },
      { label: 'Send safely', href: '#how-it-works' },
      { label: 'Fees', href: '#pricing' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Questions', href: '#help' },
      { label: 'Getting started', href: '#help' },
      { label: 'Report a scam', href: '#help' },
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
  newsletterHeading: 'Calm crypto tips by email',
  newsletterIntro: 'One short, plain-English email a month. No hype, no spam. Unsubscribe in one click.',
  emailLabel: 'Your email address',
  submitLabel: 'Sign me up',
  thanks: 'Thank you. Your first tip is on its way.',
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
    'Steadfast is a financial technology company, not a bank. Crypto is not a bank deposit, is not FDIC-insured, and its value can go down as well as up. Placeholder text: replace with your regulatory disclosure.',
} as const;
