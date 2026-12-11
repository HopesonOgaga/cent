import { SWAP_TOKEN_IDS } from '../data/swap';

/**
 * Token list for the swap page: live USD price, 24h change and the official
 * logo, from CoinGecko /coins/markets. The last good answer is cached
 * (memory + localStorage), so a failed or rate-limited (429) request never
 * blanks the rates or logos.
 */

export interface MarketToken {
  id: string;
  symbol: string;
  name: string;
  /** Logo URL from CoinGecko. */
  image: string;
  price: number;
  change24h: number;
  /** ms since epoch. */
  updatedAt: number;
}

const GECKO_BASE = 'https://api.coingecko.com/api/v3';
const CACHE_KEY = 'steadfast.market.v1';
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const env = import.meta.env as Record<string, string | undefined>;
const geckoKey = env.VITE_COINGECKO_API_KEY;

let rateLimitedUntil = 0;

function isTokenList(value: unknown): value is MarketToken[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (t: unknown) =>
        typeof t === 'object' &&
        t !== null &&
        typeof (t as MarketToken).symbol === 'string' &&
        typeof (t as MarketToken).price === 'number' &&
        typeof (t as MarketToken).updatedAt === 'number',
    )
  );
}

/** Cached tokens if they're recent, else an empty list (the page shows "Fetching rates…"). */
export function cachedMarketTokens(): MarketToken[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    if (isTokenList(parsed) && parsed.every((t) => Date.now() - t.updatedAt < CACHE_MAX_AGE_MS)) return parsed;
  } catch {
    /* broken cache: ignore */
  }
  return [];
}

export function saveMarketTokens(tokens: MarketToken[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(tokens));
  } catch {
    /* storage full or blocked */
  }
}

/** Throws on failure (including 429), so callers keep what they have. */
export async function fetchMarketTokens(signal?: AbortSignal): Promise<MarketToken[]> {
  if (Date.now() < rateLimitedUntil) throw new Error('Rate limited');
  const url =
    `${GECKO_BASE}/coins/markets?vs_currency=usd&ids=${SWAP_TOKEN_IDS.join(',')}` +
    '&order=market_cap_desc&sparkline=false&price_change_percentage=24h';
  const res = await fetch(url, { signal, headers: geckoKey ? { 'x-cg-demo-api-key': geckoKey } : undefined });
  if (res.status === 429) {
    rateLimitedUntil = Date.now() + (Number(res.headers.get('retry-after')) * 1000 || 60_000);
    throw new Error('Rate limited');
  }
  if (!res.ok) throw new Error(`CoinGecko: ${res.status}`);

  const rows = (await res.json()) as Array<{
    id?: string;
    symbol?: string;
    name?: string;
    image?: string;
    current_price?: number | null;
    price_change_percentage_24h?: number | null;
  }>;
  const now = Date.now();
  const tokens = rows.flatMap((r) =>
    r.id && r.symbol && typeof r.current_price === 'number' && r.current_price > 0
      ? [
          {
            id: r.id,
            symbol: r.symbol.toUpperCase(),
            name: r.name ?? r.symbol.toUpperCase(),
            image: r.image ?? '',
            price: r.current_price,
            change24h: r.price_change_percentage_24h ?? 0,
            updatedAt: now,
          },
        ]
      : [],
  );
  if (tokens.length === 0) throw new Error('CoinGecko returned no prices');
  // Keep our list order.
  tokens.sort(
    (a, b) =>
      SWAP_TOKEN_IDS.indexOf(a.id as (typeof SWAP_TOKEN_IDS)[number]) -
      SWAP_TOKEN_IDS.indexOf(b.id as (typeof SWAP_TOKEN_IDS)[number]),
  );
  saveMarketTokens(tokens);
  return tokens;
}
