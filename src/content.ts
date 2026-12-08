/**
 * All landing-page copy lives here so it can be edited without touching
 * the components. Figures in `strength.stats` are placeholders — replace
 * them with real, verifiable numbers before going live.
 */

export interface Cta {
  label: string;
  href: string;
}

export interface MediaImage {
  src: string;
  alt: string;
}

export interface FeatureImage extends MediaImage {
  /** CSS object-position, used to crop the same photo in different ways. */
  objectPosition: string;
  /** Grade a palette-breaking photo (e.g. the red background) toward #1f150c. */
  graded?: boolean;
}

export type TrustIcon = 'lock' | 'bell' | 'phone';
export type PathIcon = 'compass' | 'glasses';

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
}

export interface Feature {
  number: string;
  title: string;
  body: string;
  image: FeatureImage;
}

export interface AudiencePath {
  id: string;
  icon: PathIcon;
  title: string;
  intro: string;
  benefits: readonly string[];
  cta: Cta;
}

export const brand = {
  name: 'Steadfast',
  supportPhoneDisplay: '1-800-555-0123',
  supportPhoneHref: 'tel:+18005550123',
  supportHours: 'Lines open 8am to 8pm, every day.',
} as const;

export const media = {
  hero: '/images/horse.jpg',
  strength: '/images/horse.jpg',
  redHorse: '/images/horse1.jpg',
  mane: '/images/horseb.jpg',
  herdVideo: '/videos/horsevid.mp4',
  herdPoster: '/images/horseb.jpg',
  droneVideo: '/videos/horsevid1.mp4',
  dronePoster: '/images/horseb.jpg',
} as const;

export const hero = {
  eyebrow: 'Everyday money, made calm',
  headline: 'Money, held steady.',
  subheading:
    'Budgeting, saving and bills in one calm place — with a real person a phone call away.',
  primaryCta: { label: "Get started — it's free", href: '#get-started' } satisfies Cta,
  secondaryCta: { label: 'See how it works', href: '#how-it-works' } satisfies Cta,
  scrollLabel: 'Scroll to explore',
  imageAlt:
    "A black horse's head emerging from total darkness, one amber eye catching the light.",
} as const;

export const reassurance = {
  label: "You're not alone",
  heading: 'A herd moves together.',
  message:
    'Horses never cross open ground alone. Neither should you. Every member has a real team behind them — people who answer the phone, explain things plainly and help you decide. Help is always close.',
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

const stats: readonly Stat[] = [
  { value: 48000, suffix: '+', label: 'Members helped to feel in control' },
  { value: 640, prefix: '$', label: 'Average saved in the first year' },
  { value: 90, suffix: ' sec', label: 'Average wait to reach a real person' },
];

export const strength = {
  label: 'Built strong, kept safe',
  heading: "Strength you don't have to think about.",
  intro:
    "Your money is protected the way a bank protects it. If something looks wrong, we tell you straight away — and a person is there to sort it out with you.",
  imageAlt:
    'A black horse rearing up over a low fire, smoke curling around its legs.',
  trust: trustPoints,
  stats: stats,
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
  },
  {
    number: '03',
    title: 'Save without thinking',
    body: 'Choose a small amount to set aside each week. We move it for you, quietly, until you reach your goal.',
    image: {
      src: media.hero,
      alt: "Close view of a black horse's eye, glowing amber in the dark.",
      objectPosition: '62% 38%',
    },
  },
  {
    number: '04',
    title: 'Large text & easy mode',
    body: 'Turn on bigger text, bolder buttons and fewer screens. Switch it on in one tap, any time.',
    image: {
      src: media.hero,
      alt: "The curve of a black horse's muzzle against a dark background.",
      objectPosition: '38% 80%',
    },
  },
  {
    number: '05',
    title: 'Learn as you go',
    body: 'Short, friendly money lessons — two minutes each — appear when they are useful. No tests, no judgement.',
    image: {
      src: media.mane,
      alt: "Strands of a horse's mane catching the light.",
      objectPosition: '80% 20%',
    },
  },
];

export const features = {
  label: 'Simple by design',
  heading: 'Five things, done well.',
  intro:
    'No clutter. No jargon. Each part of Steadfast does one job, and does it clearly.',
  items: featureItems,
} as const;

export const freedom = {
  label: 'Room to run',
  headlineLeft: 'Room',
  headlineRight: 'to run.',
  body: "Whether you're paying your first rent or enjoying your retirement, Steadfast keeps your money at a steady pace — so you can get on with living.",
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

export const closing = {
  heading: 'Steady money starts today.',
  support: "It's free to start and you can stop any time. No pressure, ever.",
  primaryCta: { label: "Get started — it's free", href: '#get-started' } satisfies Cta,
  secondaryLabel: 'Talk to a real person',
} as const;
