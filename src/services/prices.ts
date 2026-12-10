import { priceTicker, type CoinSeed } from '../content';

export interface CoinQuote extends CoinSeed {
  /** When this price was read (ms since epoch). */
  updatedAt: number;
}

export interface PriceService {
  fetchPrices(): Promise<CoinQuote[]>;
}

/** Stablecoins are designed to stay at $1, so the mock barely moves them. */
const STABLE = new Set(['USDT', 'USDC', 'DAI']);

let current: CoinQuote[] = priceTicker.coins.map((c) => ({ ...c, updatedAt: Date.now() }));

/**
 * Mock prices: each refresh nudges a few coins by a tiny random amount.
 * Purely illustrative — never shown as real prices (the strip says "Sample prices").
 */
export const mockPriceService: PriceService = {
  async fetchPrices() {
    current = current.map((coin) => {
      if (Math.random() < 0.55) return coin; // most coins hold still each tick
      const stable = STABLE.has(coin.symbol);
      const drift = stable ? (Math.random() - 0.5) * 0.0004 : (Math.random() - 0.5) * 0.004;
      const price = Math.max(0.0001, coin.price * (1 + drift));
      const change24h = Math.round((coin.change24h + drift * 100) * 100) / 100;
      return { ...coin, price, change24h, updatedAt: Date.now() };
    });
    return current;
  },
};

/*
 * TODO: real prices. For example, CoinGecko's free "simple price" endpoint:
 *
 * const IDS: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', USDT: 'tether',
 *   USDC: 'usd-coin', XRP: 'ripple', ADA: 'cardano', DOGE: 'dogecoin' };
 *
 * export const coinGeckoPriceService: PriceService = {
 *   async fetchPrices() {
 *     const url = `https://api.coingecko.com/api/v3/simple/price?ids=${Object.values(IDS).join(',')}&vs_currencies=usd&include_24hr_change=true`;
 *     const res = await fetch(url);
 *     if (!res.ok) throw new Error(`Prices unavailable (${res.status})`);
 *     const data: Record<string, { usd: number; usd_24h_change: number }> = await res.json();
 *     return priceTicker.coins.map((c) => {
 *       const row = data[IDS[c.symbol] ?? ''];
 *       return { ...c, price: row?.usd ?? c.price, change24h: row?.usd_24h_change ?? 0, updatedAt: Date.now() };
 *     });
 *   },
 * };
 *
 * Then set refreshMs to 60000 or more (free APIs are rate-limited), and
 * remove priceTicker.sampleNote.
 */

const priceService: PriceService = mockPriceService;

/** Latest prices. Swap the service above when a real API is ready. */
export function fetchPrices(): Promise<CoinQuote[]> {
  return priceService.fetchPrices();
}

const usd = (digits: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
const USD_2 = usd(2);
const USD_4 = usd(4);

/** $67,420.15 for big prices, $0.5241 for small ones. */
export function formatPrice(price: number): string {
  return (price < 1 ? USD_4 : USD_2).format(price);
}

/** "+1.24%" / "−0.82%" with a real minus sign. */
export function formatChange(change: number): string {
  const abs = Math.abs(change).toFixed(2);
  if (abs === '0.00') return '0.00%';
  return change < 0 ? `−${abs}%` : `+${abs}%`;
}
