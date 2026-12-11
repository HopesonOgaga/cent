// Supabase Edge Function (Deno): CoinMarketCap fallback for the price ticker.
// Keeps the CMC key on the server. Deploy with:
//   supabase secrets set CMC_API_KEY=<your key>
//   supabase functions deploy cmc-quotes --no-verify-jwt
// Then set VITE_PRICE_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/cmc-quotes in .env.
// The key itself lives in .env as CMC_API_KEY (no VITE_ prefix, so it never reaches the browser).
//
// GET ?symbol=BTC,ETH,SOL  ->  [{ "symbol": "BTC", "price": 67420.15, "change24h": 1.24 }, …]

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const CMC_URL = 'https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest';
const CORS = {
  'Access-Control-Allow-Origin': '*', // TODO: restrict to your site's origin
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};
/** Cache in this instance for 60 s, so many visitors cost one CMC call a minute. */
const TTL_MS = 60_000;
const cache = new Map<string, { at: number; body: string }>();

type CmcQuote = { symbol: string; quote?: { USD?: { price?: number; percent_change_24h?: number } } };

const json = (body: string, status = 200): Response =>
  new Response(body, { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });

  const key = Deno.env.get('CMC_API_KEY');
  if (!key) return json(JSON.stringify({ error: 'CMC_API_KEY is not set' }), 500);

  const symbols = (new URL(req.url).searchParams.get('symbol') ?? 'BTC,ETH,SOL')
    .toUpperCase()
    .replace(/[^A-Z0-9,]/g, '')
    .split(',')
    .filter(Boolean)
    .slice(0, 20)
    .join(',');

  const hit = cache.get(symbols);
  if (hit && Date.now() - hit.at < TTL_MS) return json(hit.body);

  const res = await fetch(`${CMC_URL}?symbol=${symbols}&convert=USD`, {
    headers: { 'X-CMC_PRO_API_KEY': key, Accept: 'application/json' },
  });
  if (!res.ok) {
    // Serve the last good answer rather than an error, if there is one.
    return hit ? json(hit.body) : json(JSON.stringify({ error: `CoinMarketCap: ${res.status}` }), 502);
  }

  // v2 returns { data: { BTC: [ {…most relevant match…}, … ] } }.
  const payload = (await res.json()) as { data?: Record<string, CmcQuote[]> };
  const rows = Object.entries(payload.data ?? {}).flatMap(([symbol, matches]) => {
    const usd = matches[0]?.quote?.USD;
    return typeof usd?.price === 'number' ? [{ symbol, price: usd.price, change24h: usd.percent_change_24h ?? 0 }] : [];
  });

  const body = JSON.stringify(rows);
  cache.set(symbols, { at: Date.now(), body });
  return json(body);
});
