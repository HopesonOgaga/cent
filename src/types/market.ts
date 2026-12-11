/** Types for the Markets pages (/markets and /markets/:coinId). */

export type Currency = 'usd' | 'eur' | 'gbp' | 'ngn';
export const CURRENCIES: readonly Currency[] = ['usd', 'eur', 'gbp', 'ngn'];

export type TimeRange = '24h' | '7d' | '1m' | '3m' | '1y' | 'all';
export const TIME_RANGES: readonly TimeRange[] = ['24h', '7d', '1m', '3m', '1y', 'all'];

export type MarketCategory = 'all' | 'top10' | 'stablecoins' | 'layer-1' | 'defi' | 'meme';

/** One row of the market table. Prices are in the requested currency. */
export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number | null;
  price: number;
  change1h: number | null;
  change24h: number | null;
  change7d: number | null;
  volume24h: number;
  marketCap: number;
  /** Hourly prices over the last 7 days (may be empty). */
  sparkline: number[];
}

export interface GlobalStats {
  totalMarketCap: number;
  /** % change over 24 h. */
  marketCapChange24h: number;
  totalVolume24h: number;
  /** Bitcoin's share of the total market cap, in %. */
  btcDominance: number;
  coinsTracked: number;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number | null;
  /** Plain text (HTML removed). */
  description: string;
  price: number;
  change24h: number | null;
  marketCap: number;
  volume24h: number;
  circulatingSupply: number | null;
  maxSupply: number | null;
  ath: number | null;
  athDate: string | null;
  /** % below (negative) the all-time high. */
  athChange: number | null;
  high24h: number | null;
  low24h: number | null;
}

export interface ChartPoint {
  /** ms since epoch. */
  time: number;
  price: number;
}

export interface SearchResult {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  rank: number | null;
}

export interface CoinsQuery {
  page: number;
  perPage: number;
  currency: Currency;
  category?: MarketCategory;
  /** Only these CoinGecko ids (watchlist, search results). */
  ids?: string[];
}

export interface MarketService {
  getGlobalStats(currency: Currency): Promise<GlobalStats>;
  getCoins(query: CoinsQuery): Promise<Coin[]>;
  /** The most-searched coins right now (as full market rows). */
  getTrending(currency: Currency): Promise<Coin[]>;
  getCoinDetail(id: string, currency: Currency): Promise<CoinDetail>;
  getCoinChart(id: string, range: TimeRange, currency: Currency): Promise<ChartPoint[]>;
  searchCoins(query: string): Promise<SearchResult[]>;
}

/** Thrown for non-OK responses, so retries can treat 429 (rate limit) differently. */
export class MarketHttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
