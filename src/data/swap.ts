/**
 * Settings and copy for the demo swap page (/swap).
 * It's a demo: no real funds move. Balances live on this device only.
 */

/** CoinGecko ids, in the order the token list shows them. */
export const SWAP_TOKEN_IDS = [
  'bitcoin',
  'ethereum',
  'tether',
  'usd-coin',
  'solana',
  'binancecoin',
  'ripple',
  'cardano',
  'dogecoin',
  'avalanche-2',
] as const;

/** Binance pairs for sub-second updates (USDT has none: it is the quote currency). */
export const SWAP_BINANCE_PAIRS: Record<string, string> = {
  BTC: 'btcusdt',
  ETH: 'ethusdt',
  SOL: 'solusdt',
  BNB: 'bnbusdt',
  XRP: 'xrpusdt',
  ADA: 'adausdt',
  DOGE: 'dogeusdt',
  AVAX: 'avaxusdt',
  USDC: 'usdcusdt',
};

export const POPULAR_SYMBOLS = ['BTC', 'ETH', 'USDC', 'USDT', 'SOL'] as const;

export const swapSettings = {
  /** Platform fee, as a fraction (0.003 = 0.3%). */
  fee: 0.003,
  slippageOptions: [0.001, 0.005, 0.01],
  defaultSlippage: 0.005,
  defaultPay: 'USDC',
  defaultReceive: 'BTC',
  /** "$100 / $500 / $1,000" quick-fill amounts, in US dollars. */
  presetsUsd: [100, 500, 1000],
  /** How often rates are re-fetched from CoinGecko, in ms. */
  refreshMs: 30_000,
  /** With no update for this long, the status says the rate is delayed. */
  staleAfterMs: 120_000,
  estimatedArrival: '~30 secs',
  /** How long the demo "swap" takes. */
  demoSwapMs: 1800,
} as const;

/** Demo wallet, used until the user makes their first swap. */
export const DEMO_START_BALANCES: Record<string, number> = {
  USDC: 2500,
  USDT: 1000,
  BTC: 0.05,
  ETH: 1.2,
  SOL: 20,
};

export interface SwapFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const swapFaq: SwapFaqItem[] = [
  {
    id: 'rates',
    question: 'How are live swap rates calculated?',
    answer:
      'We take the current US dollar price of both coins and divide one by the other. Prices refresh every 30 seconds, and more often for the biggest coins, so the rate you see is close to the market right now.',
  },
  {
    id: 'fees',
    question: 'What fees are included in my quote?',
    answer:
      'One fee of 0.3%, already taken out of the amount you receive. The quote shows it in full before you confirm, so there are no surprises afterwards.',
  },
  {
    id: 'slippage',
    question: 'What is slippage tolerance?',
    answer:
      "Prices can move a little between your quote and the swap. Slippage tolerance is how far you're happy for that to go. If the price moves more, the swap stops and nothing is taken. You can choose 0.1%, 0.5% or 1% in the settings.",
  },
  {
    id: 'speed',
    question: 'How fast do swaps settle?',
    answer: 'Most swaps finish in about 30 seconds. Busy networks can make it take a little longer.',
  },
  {
    id: 'coins',
    question: 'Which cryptocurrencies can I swap?',
    answer:
      'Bitcoin, Ethereum, Tether, USD Coin, Solana, BNB, XRP, Cardano, Dogecoin and Avalanche. Tap a coin in the swap box to see the full list with live prices.',
  },
  {
    id: 'demo',
    question: 'Is this swap real?',
    answer:
      'Not yet. This is a demo with live prices: no real money or crypto moves, and your demo balances are only saved on this device.',
  },
];
