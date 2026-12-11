import { useCallback, useSyncExternalStore } from 'react';

/**
 * Watchlist (CoinGecko ids) saved in localStorage, shared by every component
 * and across tabs.
 * TODO: sync to Supabase (a `watchlist` table keyed by user id) once auth is live.
 */
const KEY = 'steadfast.watchlist';
const EVENT = 'steadfast:watchlist';

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

// useSyncExternalStore needs a stable snapshot: cache the parsed list per raw string.
let lastRaw: string | null = null;
let lastList: string[] = [];
function snapshot(): string[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastList = read();
  }
  return lastList;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useWatchlist() {
  const ids = useSyncExternalStore(subscribe, snapshot, () => []);

  const toggle = useCallback((id: string): void => {
    const current = read();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const has = useCallback((id: string): boolean => ids.includes(id), [ids]);

  return { ids, has, toggle };
}
