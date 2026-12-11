import { priceTicker, type CoinSeed } from '../content';

/**
 * Live crypto prices for the ticker.
 *
 *   1. CoinGecko /simple/price      primary, polled every 30 s
 *   2. CoinMarketCap via a proxy    fallback, only if VITE_PRICE_PROXY_URL is set
 *                                   (the CMC key stays on the server: supabase/functions/cmc-quotes)
 *   3. Binance miniTicker stream    sub-second updates on top, no key needed
 *
 * The last good prices are cached (memory + localStorage), so a failed or
 * rate-limited (429) request never blanks or flickers the ticker.
 *
 * Env (in .env, git-ignored):
 *   VITE_COINGECKO_API_KEY  optional CoinGecko demo key
 *   VITE_PRICE_PROXY_URL    optional URL of the CoinMarketCap proxy
 */

export interface CoinQuote extends CoinSeed {
  /** When this price was read (ms since epoch). 0 = sample price, never fetched. */
  updatedAt: number;
}

/** CoinGecko ids for the ticker's coins. */
const GECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  USDT: 'tether',
  USDC: 'usd-coin',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
};

/** Binance pairs (USDT-quoted, which tracks USD closely). USDT itself has no pair, so it stays on CoinGecko. */
const BINANCE_PAIRS: Record<string, string> = {
  BTC: 'btcusdt',
  ETH: 'ethusdt',
  SOL: 'solusdt',
  USDC: 'usdcusdt',
  XRP: 'xrpusdt',
  ADA: 'adausdt',
  DOGE: 'dogeusdt',
};

const GECKO_BASE = 'https://api.coingecko.com/api/v3';
const BINANCE_STREAM = 'wss://stream.binance.com:9443/stream';
const CACHE_KEY = 'steadfast.prices.v1';
/** Don't hit the API more often than this, however often we're asked. */
const MIN_FETCH_GAP_MS = 25_000;
/** Cached prices older than this aren't shown at all. */
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const env = import.meta.env as Record<string, string | undefined>;
const geckoKey = env.VITE_COINGECKO_API_KEY;
const proxyUrl = env.VITE_PRICE_PROXY_URL;

const seeds = priceTicker.coins;

/* ---------------------------- cache ---------------------------- */

let lastGood: CoinQuote[] | null = null;
let lastFetchAt = 0;
/** Set from a 429's Retry-After; no CoinGecko calls until then. */
let rateLimitedUntil = 0;

function isQuoteList(value: unknown): value is CoinQuote[] {
  return (
    Array.isArray(value) &&
    value.every(
      (q: unknown) =>
        typeof q === 'object' &&
        q !== null &&
        typeof (q as CoinQuote).symbol === 'string' &&
        typeof (q as CoinQuote).price === 'number' &&
        typeof (q as CoinQuote).updatedAt === 'number',
    )
  );
}

function saveCache(quotes: CoinQuote[]): void {
  lastGood = quotes;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(quotes));
  } catch {
    /* storage full or blocked: memory cache still works */
  }
}

/** Prices to show before the first fetch: the cached ones if recent, else the sample seeds. */
export function initialQuotes(): CoinQuote[] {
  if (lastGood) return lastGood;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    if (isQuoteList(parsed) && parsed.every((q) => Date.now() - q.updatedAt < CACHE_MAX_AGE_MS)) {
      lastGood = parsed;
      return parsed;
    }
  } catch {
    /* broken cache: ignore */
  }
  return seeds.map((c) => ({ ...c, updatedAt: 0 }));
}

/* --------------------------- sources --------------------------- */

export class RateLimitError extends Error {
  readonly retryAfterMs: number;
  constructor(retryAfterMs: number) {
    super('Price API rate limit reached');
    this.retryAfterMs = retryAfterMs;
  }
}

async function fromCoinGecko(signal?: AbortSignal): Promise<CoinQuote[]> {
  if (Date.now() < rateLimitedUntil) throw new RateLimitError(rateLimitedUntil - Date.now());
  const ids = seeds.map((c) => GECKO_IDS[c.symbol]).filter(Boolean).join(',');
  const res = await fetch(`${GECKO_BASE}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`, {
    signal,
    headers: geckoKey ? { 'x-cg-demo-api-key': geckoKey } : undefined,
  });
  if (res.status === 429) {
    const retry = Number(res.headers.get('retry-after')) * 1000 || 60_000;
    rateLimitedUntil = Date.now() + retry;
    throw new RateLimitError(retry);
  }
  if (!res.ok) throw new Error(`CoinGecko: ${res.status}`);
  const data = (await res.json()) as Record<string, { usd?: number; usd_24h_change?: number } | undefined>;
  const now = Date.now();
  const previous = lastGood ?? initialQuotes();
  return seeds.map((c) => {
    const row = data[GECKO_IDS[c.symbol] ?? ''];
    const before = previous.find((q) => q.symbol === c.symbol);
    if (typeof row?.usd !== 'number') return before ?? { ...c, updatedAt: 0 };
    return { ...c, price: row.usd, change24h: row.usd_24h_change ?? 0, updatedAt: now };
  });
}

/** CoinMarketCap through our own proxy, which holds the key. Returns { symbol, price, change24h }[]. */
async function fromProxy(signal?: AbortSignal): Promise<CoinQuote[]> {
  if (!proxyUrl) throw new Error('No price proxy configured');
  const symbols = seeds.map((c) => c.symbol).join(',');
  const res = await fetch(`${proxyUrl}?symbol=${symbols}`, { signal });
  if (!res.ok) throw new Error(`Price proxy: ${res.status}`);
  const rows = (await res.json()) as Array<{ symbol: string; price: number; change24h: number }>;
  const now = Date.now();
  const previous = lastGood ?? initialQuotes();
  return seeds.map((c) => {
    const row = rows.find((r) => r.symbol === c.symbol);
    const before = previous.find((q) => q.symbol === c.symbol);
    return row ? { ...c, price: row.price, change24h: row.change24h, updatedAt: now } : (before ?? { ...c, updatedAt: 0 });
  });
}

/**
 * Latest prices: CoinGecko, else the CoinMarketCap proxy.
 * Calls closer together than 25 s get the cached result. Throws only when
 * every source failed, so callers can simply keep what they have.
 */
export async function fetchPrices(signal?: AbortSignal): Promise<CoinQuote[]> {
  if (lastGood && Date.now() - lastFetchAt < MIN_FETCH_GAP_MS) return lastGood;
  let quotes: CoinQuote[];
  try {
    quotes = await fromCoinGecko(signal);
  } catch (geckoError) {
    if (signal?.aborted || !proxyUrl) throw geckoError;
    quotes = await fromProxy(signal);
  }
  lastFetchAt = Date.now();
  saveCache(quotes);
  return quotes;
}

/* ------------------------ live stream ------------------------ */

export interface LiveTick {
  symbol: string;
  price: number;
  change24h: number;
}

/**
 * Binance miniTicker updates on one combined socket (the ticker's coins by
 * default; pass `pairs` as { SYMBOL: 'symbolusdt' } for others).
 * Reconnects with backoff if the connection drops (Binance is unavailable in
 * some regions; then this just keeps retrying quietly and polling carries on).
 * Returns a function that closes the socket for good.
 */
export function subscribeLivePrices(
  onTick: (ticks: LiveTick[]) => void,
  flushMs = 1000,
  pairs: Record<string, string> = BINANCE_PAIRS,
): () => void {
  const pairToSymbol = new Map(Object.entries(pairs).map(([symbol, pair]) => [pair.toUpperCase(), symbol]));
  const streams = [...pairToSymbol.keys()].map((pair) => `${pair.toLowerCase()}@miniTicker`).join('/');
  let socket: WebSocket | null = null;
  let closed = false;
  let attempt = 0;
  let retryTimer: number | undefined;
  // Buffer updates and hand them over at most once per flush, so React isn't re-rendered for every message.
  const buffer = new Map<string, LiveTick>();
  const flushTimer = window.setInterval(() => {
    if (buffer.size === 0) return;
    const ticks = [...buffer.values()];
    buffer.clear();
    onTick(ticks);
  }, flushMs);

  const connect = (): void => {
    if (closed) return;
    socket = new WebSocket(`${BINANCE_STREAM}?streams=${streams}`);
    socket.onopen = () => {
      attempt = 0;
    };
    socket.onmessage = (event: MessageEvent<string>) => {
      try {
        const msg = JSON.parse(event.data) as { data?: { s?: string; c?: string; o?: string } };
        const symbol = pairToSymbol.get(msg.data?.s ?? '');
        const close = Number(msg.data?.c);
        const open = Number(msg.data?.o);
        if (!symbol || !Number.isFinite(close) || close <= 0) return;
        buffer.set(symbol, { symbol, price: close, change24h: open > 0 ? ((close - open) / open) * 100 : 0 });
      } catch {
        /* ignore malformed messages */
      }
    };
    socket.onclose = () => {
      if (closed) return;
      // 1s, 2s, 4s … up to 60s.
      const delay = Math.min(60_000, 1000 * 2 ** attempt);
      attempt += 1;
      retryTimer = window.setTimeout(connect, delay);
    };
    socket.onerror = () => socket?.close();
  };

  connect();

  return () => {
    closed = true;
    window.clearTimeout(retryTimer);
    window.clearInterval(flushTimer);
    socket?.close();
  };
}

/** Apply live ticks to a quote list (and keep the cache current). */
export function applyTicks(quotes: CoinQuote[], ticks: LiveTick[]): CoinQuote[] {
  const now = Date.now();
  const next = quotes.map((q) => {
    const tick = ticks.find((t) => t.symbol === q.symbol);
    return tick ? { ...q, price: tick.price, change24h: tick.change24h, updatedAt: now } : q;
  });
  saveCache(next);
  return next;
}

/* -------------------------- formatting -------------------------- */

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
