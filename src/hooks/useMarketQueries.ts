import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { marketService } from '../services/market';
import type { CoinsQuery, Currency, TimeRange } from '../types/market';

/** Shared react-query settings for market data: fresh for 60 s, retried with backoff. */
export const MARKET_STALE_MS = 60_000;

const marketKeys = {
  global: (currency: Currency) => ['market', 'global', currency] as const,
  coins: (q: CoinsQuery) => ['market', 'coins', q] as const,
  trending: (currency: Currency) => ['market', 'trending', currency] as const,
  top: (currency: Currency) => ['market', 'top100', currency] as const,
  detail: (id: string, currency: Currency) => ['market', 'detail', id, currency] as const,
  chart: (id: string, range: TimeRange, currency: Currency) => ['market', 'chart', id, range, currency] as const,
  search: (query: string) => ['market', 'search', query] as const,
};

/** The table: refreshes every 60 s (paused while the tab is hidden), keeps the last page while the next loads. */
export function useCoins(query: CoinsQuery, enabled = true) {
  return useQuery({
    queryKey: marketKeys.coins(query),
    queryFn: () => marketService.getCoins(query),
    refetchInterval: MARKET_STALE_MS,
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGlobalStats(currency: Currency) {
  return useQuery({
    queryKey: marketKeys.global(currency),
    queryFn: () => marketService.getGlobalStats(currency),
    refetchInterval: MARKET_STALE_MS,
  });
}

export function useTrending(currency: Currency) {
  return useQuery({
    queryKey: marketKeys.trending(currency),
    queryFn: () => marketService.getTrending(currency),
    staleTime: 5 * 60_000,
  });
}

/** The 100 biggest coins, for the gainers/losers cards and "related coins". */
export function useTopCoins(currency: Currency) {
  return useQuery({
    queryKey: marketKeys.top(currency),
    queryFn: () => marketService.getCoins({ page: 1, perPage: 100, currency }),
    staleTime: 2 * 60_000,
  });
}

export function useCoinDetail(id: string, currency: Currency) {
  return useQuery({
    queryKey: marketKeys.detail(id, currency),
    queryFn: () => marketService.getCoinDetail(id, currency),
    refetchInterval: MARKET_STALE_MS,
  });
}

export function useCoinChart(id: string, range: TimeRange, currency: Currency) {
  return useQuery({
    queryKey: marketKeys.chart(id, range, currency),
    queryFn: () => marketService.getCoinChart(id, range, currency),
    staleTime: range === '24h' ? MARKET_STALE_MS : 10 * 60_000,
    placeholderData: keepPreviousData,
  });
}

/** Search results (ids) for the table's search box. */
export function useCoinSearch(query: string) {
  const q = query.trim().toLowerCase();
  return useQuery({
    queryKey: marketKeys.search(q),
    queryFn: () => marketService.searchCoins(q),
    enabled: q.length >= 2,
    staleTime: 5 * 60_000,
  });
}
