import { useEffect, useState } from 'react';
import { cachedMarketTokens, fetchMarketTokens, saveMarketTokens, type MarketToken } from '../services/swapTokens';
import { subscribeLivePrices } from '../services/prices';
import { SWAP_BINANCE_PAIRS, swapSettings } from '../data/swap';

export type RateStatus = 'loading' | 'live' | 'delayed' | 'unavailable';

/**
 * Live token list: CoinGecko every 30 s (now, then on a timer), with Binance
 * ticks in between for the pairs it lists. Failed refreshes keep the last
 * good data. `nextRefreshAt` drives the countdown ring.
 */
export function useMarketTokens() {
  const [tokens, setTokens] = useState<MarketToken[]>(cachedMarketTokens);
  const [nextRefreshAt, setNextRefreshAt] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let controller: AbortController | undefined;
    const load = async (): Promise<void> => {
      controller?.abort();
      controller = new AbortController();
      setNextRefreshAt(Date.now() + swapSettings.refreshMs);
      try {
        const fresh = await fetchMarketTokens(controller.signal);
        setTokens((current) =>
          // Keep a streamed price if it is newer than the polled one.
          fresh.map((t) => {
            const mine = current.find((c) => c.id === t.id);
            return mine && mine.updatedAt > t.updatedAt ? { ...t, price: mine.price, updatedAt: mine.updatedAt } : t;
          }),
        );
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), swapSettings.refreshMs);
    const clock = window.setInterval(() => setNow(Date.now()), 1000);
    const unsubscribe = subscribeLivePrices(
      (ticks) => {
        setTokens((current) => {
          if (current.length === 0) return current;
          const at = Date.now();
          const next = current.map((t) => {
            const tick = ticks.find((k) => k.symbol === t.symbol);
            return tick ? { ...t, price: tick.price, change24h: tick.change24h, updatedAt: at } : t;
          });
          saveMarketTokens(next);
          return next;
        });
      },
      1000,
      SWAP_BINANCE_PAIRS,
    );

    return () => {
      controller?.abort();
      window.clearInterval(timer);
      window.clearInterval(clock);
      unsubscribe();
    };
  }, []);

  const newest = tokens.reduce((max, t) => Math.max(max, t.updatedAt), 0);
  const status: RateStatus =
    tokens.length === 0
      ? failed
        ? 'unavailable'
        : 'loading'
      : now - newest > swapSettings.staleAfterMs
        ? 'delayed'
        : 'live';

  return { tokens, status, nextRefreshAt, now };
}
