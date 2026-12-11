import { useCallback, useSyncExternalStore } from 'react';
import { CURRENCIES, type Currency } from '../types/market';

/** The chosen display currency, remembered on this device and shared by the Markets pages. */
const KEY = 'steadfast.currency';
const EVENT = 'steadfast:currency';

function snapshot(): Currency {
  const raw = localStorage.getItem(KEY);
  return CURRENCIES.includes(raw as Currency) ? (raw as Currency) : 'usd';
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useCurrency(): [Currency, (next: Currency) => void] {
  const currency = useSyncExternalStore(subscribe, snapshot, () => 'usd' as Currency);
  const set = useCallback((next: Currency): void => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage blocked */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [currency, set];
}

/** True at ≥ 768px: the market table shows as a table, otherwise as cards. */
export function useIsDesktop(query = '(min-width: 768px)'): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => true,
  );
}
