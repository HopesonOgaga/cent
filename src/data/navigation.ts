
/**
 * Navigation and mega-menu configuration.
 *
 * Active routes:
 * /, /login, /signup, /forgot-password, /dashboard.
 *
 * Other routes are marked TODO until their pages are implemented.
 */

export type NavLinkItem = {
  label: string;
  to: string;
  external?: boolean;
};

export type NavColumn = {
  heading: string;
  links: NavLinkItem[];
};

export type MegaMenuFeature = {
  eyebrow: string;
  title: string;
  excerpt: string;
  image: string;
  to: string;
};

export type MegaMenu = {
  id: string;
  label: string;
  headline: string;
  columns: NavColumn[];
  feature?: MegaMenuFeature;
};

export type AudienceOption = {
  id: string;
  label: string;
  to: string;
};

export type SocialPlatform = "facebook" | "x" | "linkedin" | "instagram" | "youtube";
export type SocialLink = { platform: SocialPlatform; label: string; href: string };

/** Contact link shown in the mega-menu panel. */
export const contactLink: NavLinkItem = { label: "Contact us", to: "/help" };

// TODO: replace with the real profile URLs.
export const socialLinks: SocialLink[] = [
  { platform: "facebook", label: "Steadfast on Facebook", href: "https://facebook.com" },
  { platform: "x", label: "Steadfast on X", href: "https://x.com" },
  { platform: "linkedin", label: "Steadfast on LinkedIn", href: "https://linkedin.com" },
  { platform: "instagram", label: "Steadfast on Instagram", href: "https://instagram.com" },
  { platform: "youtube", label: "Steadfast on YouTube", href: "https://youtube.com" },
];

/** Options for the header's audience toggle (SegmentedToggle). */
export const audiences: AudienceOption[] = [
  { id: "personal", label: "Personal", to: "/" },
  { id: "family", label: "Family", to: "/family" }, // TODO: build /family (helping a parent or relative)
];

const FEATURE_IMAGE = "/images/horse3.jpg";

/** Main navigation mega-menu configuration. */
export const megaMenus: MegaMenu[] = [
  {
    id: "markets",
    label: "Markets",
    headline: "Explore opportunities across crypto markets.",
    columns: [
      {
        heading: "Market overview",
        links: [
          { label: "Market overview", to: "/markets" },
          { label: "Spot markets", to: "/swap"  },
          { label: "Exchange prices", to: "/swap"  },
        ],
      },
      {
        heading: "Discover",
        links: [
          { label: "Top cryptocurrencies", to: "/markets/top-assets" },
          { label: "Market trends", to: "/markets/trends" },
        ],
      },
    ],
    feature: {
      eyebrow: "Market intelligence",
      title: "See the market from every angle.",
      excerpt:
        "Track crypto prices, compare exchange markets and discover opportunities across supported trading platforms.",
      image: FEATURE_IMAGE,
      to: "/markets",
    },
  },

  {
    id: "trading",
    label: "Trading",
    headline: "Find price differences. Discover opportunities.",
    columns: [
      {
        heading: "Arbitrage",
        links: [
          { label: "Arbitrage scanner", to: "/arbitrage" },
          { label: "Live opportunities", to: "/arbitrage/opportunities" },
          { label: "Exchange comparison", to: "/swap" },
        ],
      },
      {
        heading: "Trading tools",
        links: [
          { label: "Trading terminal", to: "/trading" },
          { label: "Trade history", to: "/trading/history" },
          { label: "Trading strategies", to: "/trading/strategies" },
        ],
      },
    ],
    feature: {
      eyebrow: "Smart trading",
      title: "Spot opportunities before they disappear.",
      excerpt:
        "Compare prices across exchanges, analyze potential spreads and evaluate trading opportunities from one workspace.",
      image: FEATURE_IMAGE,
      to: "/arbitrage",
    },
  },

  // {
  //   id: "platform",
  //   label: "Platform",
  //   headline: "Everything you need to navigate crypto markets.",
  //   columns: [
  //     {
  //       heading: "Our technology",
  //       links: [
  //         { label: "How it works", to: "/how-it-works" },
  //         { label: "Platform features", to: "/features" },
  //         { label: "Supported exchanges", to: "/exchanges" },
  //       ],
  //     },
  //     {
  //       heading: "Security",
  //       links: [
  //         { label: "Security overview", to: "/security" },
  //         { label: "Risk management", to: "/risk-management" },
  //       ],
  //     },
  //   ],
  //   feature: {
  //     eyebrow: "Built for traders",
  //     title: "A smarter way to navigate fragmented markets.",
  //     excerpt:
  //       "Bring market data, exchange comparisons and trading insights together in one unified platform.",
  //     image: FEATURE_IMAGE,
  //     to: "/features",
  //   },
  // },

  {
    id: "company",
    label: "Company",
    headline: "Building better tools for crypto traders.",
    columns: [
      {
        heading: "Company",
        links: [
          { label: "About us", to: "/about" },
        ],
      },
     
    ],
    feature: {
      eyebrow: "Our vision",
      title: "Making crypto markets easier to understand.",
      excerpt:
        "Learn about our mission to make cross-exchange market analysis and arbitrage insights more accessible.",
      image: FEATURE_IMAGE,
      to: "/about",
    },
  },
];

/** The menu whose links include the current path, for highlighting its trigger. */
export function menuForPath(pathname: string): string | null {
  for (const menu of megaMenus) {
    const paths = menu.columns.flatMap((column) =>
      column.links
        .filter((link) => !link.external)
        .map((link) => link.to)
    );

    if (menu.feature) {
      paths.push(menu.feature.to);
    }

    if (
      paths.some(
        (to) =>
          pathname === to ||
          (to !== "/" && pathname.startsWith(`${to}/`))
      )
    ) {
      return menu.id;
    }
  }

  return null;
}
