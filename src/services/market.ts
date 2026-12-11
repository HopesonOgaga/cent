import {
  MarketHttpError,
  type ChartPoint,
  type Coin,
  type Currency,
  type MarketCategory,
  type MarketService,
  type SearchResult,
  type TimeRange,
} from '../types/market';

/**
 * Market data for /markets and /markets/:coinId.
 *
 * `marketService` (bottom of the file) is the active one: the live CoinGecko
 * service, or `mockMarketService` for offline work and to avoid rate limits.
 *
 * Env (in .env):
 *   VITE_COINGECKO_API_KEY   optional demo key (sent as x-cg-demo-api-key)
 *   VITE_COINGECKO_BASE_URL  optional, defaults to the free public API
 */

const env = import.meta.env as Record<string, string | undefined>;
const BASE = env.VITE_COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3';
const KEY = env.VITE_COINGECKO_API_KEY;

/** Our category chips → CoinGecko category ids. */
const GECKO_CATEGORY: Partial<Record<MarketCategory, string>> = {
  stablecoins: 'stablecoins',
  'layer-1': 'layer-1',
  defi: 'decentralized-finance-defi',
  meme: 'meme-token',
};

const RANGE_DAYS: Record<TimeRange, string> = { '24h': '1', '7d': '7', '1m': '30', '3m': '90', '1y': '365', all: 'max' };

async function gecko<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  });
  const res = await fetch(url, { headers: KEY ? { 'x-cg-demo-api-key': KEY } : undefined });
  if (!res.ok) {
    throw new MarketHttpError(
      res.status,
      res.status === 429 ? 'Too many requests to the price service. Please wait a minute.' : `Price service error (${res.status})`,
    );
  }
  return (await res.json()) as T;
}

/* ---------------------------- CoinGecko ---------------------------- */

interface GeckoMarketRow {
  id: string;
  symbol: string;
  name: string;
  image: string;
  market_cap_rank: number | null;
  current_price: number | null;
  price_change_percentage_1h_in_currency?: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  total_volume: number | null;
  market_cap: number | null;
  sparkline_in_7d?: { price?: number[] } | null;
}

function toCoin(r: GeckoMarketRow): Coin {
  return {
    id: r.id,
    symbol: r.symbol.toUpperCase(),
    name: r.name,
    image: r.image,
    rank: r.market_cap_rank,
    price: r.current_price ?? 0,
    change1h: r.price_change_percentage_1h_in_currency ?? null,
    change24h: r.price_change_percentage_24h_in_currency ?? null,
    change7d: r.price_change_percentage_7d_in_currency ?? null,
    volume24h: r.total_volume ?? 0,
    marketCap: r.market_cap ?? 0,
    sparkline: r.sparkline_in_7d?.price ?? [],
  };
}

/** "<p>Bitcoin is <a>…</a></p>" → plain text. */
function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+\n/g, '\n').trim();
}

export const coinGeckoMarketService: MarketService = {
  async getGlobalStats(currency) {
    const { data } = await gecko<{
      data: {
        total_market_cap: Record<string, number>;
        total_volume: Record<string, number>;
        market_cap_percentage: Record<string, number>;
        market_cap_change_percentage_24h_usd: number;
        active_cryptocurrencies: number;
      };
    }>('/global');
    return {
      totalMarketCap: data.total_market_cap[currency] ?? 0,
      marketCapChange24h: data.market_cap_change_percentage_24h_usd,
      totalVolume24h: data.total_volume[currency] ?? 0,
      btcDominance: data.market_cap_percentage.btc ?? 0,
      coinsTracked: data.active_cryptocurrencies,
    };
  },

  async getCoins({ page, perPage, currency, category = 'all', ids }) {
    if (ids && ids.length === 0) return [];
    const rows = await gecko<GeckoMarketRow[]>('/coins/markets', {
      vs_currency: currency,
      order: 'market_cap_desc',
      per_page: category === 'top10' ? 10 : perPage,
      page: category === 'top10' ? 1 : page,
      sparkline: true,
      price_change_percentage: '1h,24h,7d',
      category: GECKO_CATEGORY[category],
      ids: ids?.join(','),
    });
    return rows.map(toCoin);
  },

  async getTrending(currency) {
    const { coins } = await gecko<{ coins: Array<{ item: { id: string } }> }>('/search/trending');
    const ids = coins.slice(0, 5).map((c) => c.item.id);
    const rows = await coinGeckoMarketService.getCoins({ page: 1, perPage: 5, currency, ids });
    // Keep the trending order.
    return ids.map((id) => rows.find((r) => r.id === id)).filter((c): c is Coin => c !== undefined);
  },

  async getCoinDetail(id, currency) {
    const d = await gecko<{
      id: string;
      symbol: string;
      name: string;
      image: { large?: string; small?: string };
      market_cap_rank: number | null;
      description: { en?: string };
      market_data: {
        current_price: Record<string, number>;
        price_change_percentage_24h_in_currency: Record<string, number>;
        market_cap: Record<string, number>;
        total_volume: Record<string, number>;
        circulating_supply: number | null;
        max_supply: number | null;
        ath: Record<string, number>;
        ath_date: Record<string, string>;
        ath_change_percentage: Record<string, number>;
        high_24h: Record<string, number>;
        low_24h: Record<string, number>;
      };
    }>(`/coins/${encodeURIComponent(id)}`, {
      localization: false,
      tickers: false,
      community_data: false,
      developer_data: false,
      sparkline: false,
    });
    const m = d.market_data;
    return {
      id: d.id,
      symbol: d.symbol.toUpperCase(),
      name: d.name,
      image: d.image.large ?? d.image.small ?? '',
      rank: d.market_cap_rank,
      description: stripHtml(d.description.en ?? ''),
      price: m.current_price[currency] ?? 0,
      change24h: m.price_change_percentage_24h_in_currency[currency] ?? null,
      marketCap: m.market_cap[currency] ?? 0,
      volume24h: m.total_volume[currency] ?? 0,
      circulatingSupply: m.circulating_supply,
      maxSupply: m.max_supply,
      ath: m.ath[currency] ?? null,
      athDate: m.ath_date[currency] ?? null,
      athChange: m.ath_change_percentage[currency] ?? null,
      high24h: m.high_24h[currency] ?? null,
      low24h: m.low_24h[currency] ?? null,
    };
  },

  async getCoinChart(id, range, currency) {
    const { prices } = await gecko<{ prices: Array<[number, number]> }>(`/coins/${encodeURIComponent(id)}/market_chart`, {
      vs_currency: currency,
      days: RANGE_DAYS[range],
    });
    return prices.map(([time, price]) => ({ time, price }));
  },

  async searchCoins(query) {
    if (!query.trim()) return [];
    const { coins } = await gecko<{
      coins: Array<{ id: string; name: string; symbol: string; thumb: string; market_cap_rank: number | null }>;
    }>('/search', { query: query.trim() });
    return coins.map((c) => ({ id: c.id, name: c.name, symbol: c.symbol.toUpperCase(), thumb: c.thumb, rank: c.market_cap_rank }));
  },
};

/* ------------------------------ Mock ------------------------------ */
/* Realistic SAMPLE figures (USD), for offline work. Not real prices. */

const FX: Record<Currency, number> = { usd: 1, eur: 0.92, gbp: 0.79, ngn: 1550 };

interface MockSeed {
  id: string;
  symbol: string;
  name: string;
  price: number;
  c1h: number;
  c24h: number;
  c7d: number;
  volume: number;
  cap: number;
  supply: number;
  max: number | null;
  categories: MarketCategory[];
  about: string;
}

const MOCK_SEEDS: MockSeed[] = [
  { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', price: 67420, c1h: 0.12, c24h: 1.24, c7d: 3.8, volume: 28.4e9, cap: 1.33e12, supply: 19.72e6, max: 21e6, categories: ['layer-1'], about: 'Bitcoin is the first cryptocurrency, created in 2009. It lets people send value to each other online without a bank in the middle. Only 21 million bitcoin will ever exist.' },
  { id: 'ethereum', symbol: 'eth', name: 'Ethereum', price: 3285.4, c1h: -0.08, c24h: -0.82, c7d: 2.1, volume: 14.2e9, cap: 395e9, supply: 120.2e6, max: null, categories: ['layer-1'], about: 'Ethereum is a network where people can build apps that run on a shared, public computer. Its coin, ether, pays for using the network.' },
  { id: 'tether', symbol: 'usdt', name: 'Tether', price: 1.0, c1h: 0.0, c24h: 0.01, c7d: -0.02, volume: 45.1e9, cap: 112e9, supply: 112e9, max: null, categories: ['stablecoins'], about: 'Tether is a stablecoin: it is designed to always be worth about one US dollar.' },
  { id: 'binancecoin', symbol: 'bnb', name: 'BNB', price: 585.2, c1h: 0.05, c24h: 0.44, c7d: -1.2, volume: 1.6e9, cap: 86e9, supply: 147e6, max: 200e6, categories: ['layer-1'], about: 'BNB is the coin of the BNB Chain network, used to pay fees there.' },
  { id: 'solana', symbol: 'sol', name: 'Solana', price: 152.36, c1h: 0.31, c24h: 2.05, c7d: 6.4, volume: 2.9e9, cap: 70e9, supply: 462e6, max: null, categories: ['layer-1'], about: 'Solana is a fast network for apps and payments. Its coin, SOL, pays for transactions.' },
  { id: 'usd-coin', symbol: 'usdc', name: 'USD Coin', price: 1.0, c1h: 0.0, c24h: 0.0, c7d: 0.01, volume: 6.3e9, cap: 33e9, supply: 33e9, max: null, categories: ['stablecoins'], about: 'USD Coin is a stablecoin designed to always be worth about one US dollar.' },
  { id: 'ripple', symbol: 'xrp', name: 'XRP', price: 0.5241, c1h: -0.2, c24h: -1.37, c7d: -3.3, volume: 1.2e9, cap: 29e9, supply: 55.4e9, max: 100e9, categories: ['layer-1'], about: 'XRP is used on the XRP Ledger to move money between countries quickly.' },
  { id: 'dogecoin', symbol: 'doge', name: 'Dogecoin', price: 0.1532, c1h: 0.4, c24h: -2.1, c7d: 8.9, volume: 1.1e9, cap: 22e9, supply: 144e9, max: null, categories: ['meme'], about: 'Dogecoin started as a joke in 2013 and became one of the best-known coins.' },
  { id: 'cardano', symbol: 'ada', name: 'Cardano', price: 0.4518, c1h: -0.1, c24h: 0.66, c7d: -2.4, volume: 380e6, cap: 16e9, supply: 35.4e9, max: 45e9, categories: ['layer-1'], about: 'Cardano is a network for apps and payments, built with a research-first approach.' },
  { id: 'avalanche-2', symbol: 'avax', name: 'Avalanche', price: 35.12, c1h: 0.22, c24h: 3.4, c7d: 4.1, volume: 420e6, cap: 13.8e9, supply: 393e6, max: 720e6, categories: ['layer-1'], about: 'Avalanche is a network for apps, known for confirming transactions quickly.' },
  { id: 'shiba-inu', symbol: 'shib', name: 'Shiba Inu', price: 0.0000245, c1h: 0.6, c24h: 5.2, c7d: 12.4, volume: 610e6, cap: 14.4e9, supply: 589e12, max: null, categories: ['meme'], about: 'Shiba Inu is a meme coin inspired by Dogecoin.' },
  { id: 'chainlink', symbol: 'link', name: 'Chainlink', price: 17.84, c1h: -0.3, c24h: -3.9, c7d: 1.1, volume: 510e6, cap: 10.5e9, supply: 587e6, max: 1e9, categories: ['defi'], about: 'Chainlink brings real-world data, like prices, onto blockchains.' },
  { id: 'polkadot', symbol: 'dot', name: 'Polkadot', price: 7.12, c1h: 0.1, c24h: -0.4, c7d: -5.6, volume: 210e6, cap: 9.8e9, supply: 1.38e9, max: null, categories: ['layer-1'], about: 'Polkadot connects many blockchains so they can work together.' },
  { id: 'dai', symbol: 'dai', name: 'Dai', price: 1.0, c1h: 0.0, c24h: 0.02, c7d: 0.0, volume: 220e6, cap: 5.3e9, supply: 5.3e9, max: null, categories: ['stablecoins', 'defi'], about: 'Dai is a stablecoin kept near one US dollar by a set of automatic rules.' },
  { id: 'uniswap', symbol: 'uni', name: 'Uniswap', price: 9.85, c1h: 0.5, c24h: 6.8, c7d: 9.2, volume: 300e6, cap: 5.9e9, supply: 600e6, max: 1e9, categories: ['defi'], about: 'Uniswap is an app for swapping coins without a company in the middle.' },
  { id: 'litecoin', symbol: 'ltc', name: 'Litecoin', price: 84.3, c1h: -0.1, c24h: -4.6, c7d: -2.0, volume: 410e6, cap: 6.3e9, supply: 74.9e6, max: 84e6, categories: ['layer-1'], about: 'Litecoin is one of the oldest coins, designed for quick, cheap payments.' },
  { id: 'pepe', symbol: 'pepe', name: 'Pepe', price: 0.0000112, c1h: 1.1, c24h: 9.4, c7d: -6.5, volume: 900e6, cap: 4.7e9, supply: 420e12, max: 420e12, categories: ['meme'], about: 'Pepe is a meme coin named after an internet cartoon frog.' },
  { id: 'aave', symbol: 'aave', name: 'Aave', price: 96.2, c1h: 0.2, c24h: -5.3, c7d: 3.3, volume: 180e6, cap: 1.4e9, supply: 14.8e6, max: 16e6, categories: ['defi'], about: 'Aave lets people lend and borrow crypto without a bank.' },
];

/** Small seeded random, so the sample charts look the same every time. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** A gentle random walk of `points` prices ending at `end`, `changePct` up from its start. */
function walk(seedText: string, points: number, end: number, changePct: number): number[] {
  const rand = seeded([...seedText].reduce((a, ch) => a + ch.charCodeAt(0), 0) * 97 + points);
  const start = end / (1 + changePct / 100);
  return Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    const noise = i === points - 1 ? 0 : (rand() - 0.5) * 0.03 * Math.sin(t * Math.PI);
    return (start + (end - start) * t) * (1 + noise);
  });
}

function mockCoin(s: MockSeed, rank: number, currency: Currency): Coin {
  const fx = FX[currency];
  return {
    id: s.id,
    symbol: s.symbol.toUpperCase(),
    name: s.name,
    image: '',
    rank,
    price: s.price * fx,
    change1h: s.c1h,
    change24h: s.c24h,
    change7d: s.c7d,
    volume24h: s.volume * fx,
    marketCap: s.cap * fx,
    sparkline: walk(s.id, 168, s.price * fx, s.c7d),
  };
}

const delay = (ms = 400): Promise<void> => new Promise((r) => setTimeout(r, ms));

export const mockMarketService: MarketService = {
  async getGlobalStats(currency) {
    await delay();
    return { totalMarketCap: 2.41e12 * FX[currency], marketCapChange24h: 0.84, totalVolume24h: 92.6e9 * FX[currency], btcDominance: 54.2, coinsTracked: 14_872 };
  },
  async getCoins({ page, perPage, currency, category = 'all', ids }) {
    await delay();
    let rows = MOCK_SEEDS.map((s, i) => ({ s, rank: i + 1 }));
    if (ids) rows = rows.filter(({ s }) => ids.includes(s.id));
    if (category === 'top10') rows = rows.slice(0, 10);
    else if (category !== 'all') rows = rows.filter(({ s }) => s.categories.includes(category));
    const start = category === 'top10' ? 0 : (page - 1) * perPage;
    return rows.slice(start, start + perPage).map(({ s, rank }) => mockCoin(s, rank, currency));
  },
  async getTrending(currency) {
    await delay();
    return ['pepe', 'solana', 'uniswap', 'dogecoin', 'chainlink'].map((id) => {
      const i = MOCK_SEEDS.findIndex((s) => s.id === id);
      return mockCoin(MOCK_SEEDS[i] as MockSeed, i + 1, currency);
    });
  },
  async getCoinDetail(id, currency) {
    await delay();
    const i = MOCK_SEEDS.findIndex((s) => s.id === id);
    const s = MOCK_SEEDS[i];
    if (!s) throw new MarketHttpError(404, 'Coin not found');
    const fx = FX[currency];
    const ath = s.price * fx * 1.35;
    return {
      id: s.id,
      symbol: s.symbol.toUpperCase(),
      name: s.name,
      image: '',
      rank: i + 1,
      description: s.about,
      price: s.price * fx,
      change24h: s.c24h,
      marketCap: s.cap * fx,
      volume24h: s.volume * fx,
      circulatingSupply: s.supply,
      maxSupply: s.max,
      ath,
      athDate: '2024-03-14T07:10:36.635Z',
      athChange: ((s.price * fx - ath) / ath) * 100,
      high24h: s.price * fx * 1.018,
      low24h: s.price * fx * 0.981,
    };
  },
  async getCoinChart(id, range, currency) {
    await delay();
    const s = MOCK_SEEDS.find((x) => x.id === id);
    if (!s) throw new MarketHttpError(404, 'Coin not found');
    const spanDays: Record<TimeRange, number> = { '24h': 1, '7d': 7, '1m': 30, '3m': 90, '1y': 365, all: 365 * 5 };
    const days = spanDays[range];
    const points = range === '24h' ? 288 : range === '7d' ? 168 : 180;
    const change = range === '24h' ? s.c24h : range === '7d' ? s.c7d : s.c7d * Math.sqrt(days / 7);
    const prices = walk(`${s.id}-${range}`, points, s.price * FX[currency], change);
    const now = Date.now();
    const step = (days * 86_400_000) / (points - 1);
    return prices.map((price, i): ChartPoint => ({ time: now - (points - 1 - i) * step, price }));
  },
  async searchCoins(query) {
    await delay(200);
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MOCK_SEEDS.map((s, i): SearchResult => ({ id: s.id, name: s.name, symbol: s.symbol.toUpperCase(), thumb: '', rank: i + 1 }))
      .filter((r) => r.name.toLowerCase().includes(q) || r.symbol.toLowerCase().includes(q));
  },
};

/** The active service. Use `mockMarketService` for offline work or to avoid rate limits. */
export const marketService: MarketService = coinGeckoMarketService;

