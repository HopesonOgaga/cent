import type { Currency } from '../types/market';

/** Number formatting for the Markets pages. All prices use tabular-nums in the UI. */

const LOCALE = 'en-US';
const cache = new Map<string, Intl.NumberFormat>();

function nf(key: string, make: () => Intl.NumberFormat): Intl.NumberFormat {
  let f = cache.get(key);
  if (!f) {
    f = make();
    cache.set(key, f);
  }
  return f;
}

/** Digits after the point for a price: 2 for ≥ 1, more for tiny prices (0.00002451). */
function priceDecimals(value: number): number {
  const abs = Math.abs(value);
  if (abs >= 1 || abs === 0) return 2;
  return Math.min(10, Math.ceil(-Math.log10(abs)) + 3);
}

/** "$67,420.15", "€0.4518", "₦104,500,000.00". */
export function formatPrice(value: number, currency: Currency): string {
  const d = priceDecimals(value);
  return nf(`p-${currency}-${d}`, () =>
    new Intl.NumberFormat(LOCALE, { style: 'currency', currency: currency.toUpperCase(), minimumFractionDigits: d, maximumFractionDigits: d }),
  ).format(value);
}

/** "$1.23T", "$45.6B", "$812.4M" for big money values. */
export function formatCompactMoney(value: number, currency: Currency): string {
  return nf(`c-${currency}`, () =>
    new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency: currency.toUpperCase(),
      notation: 'compact',
      maximumFractionDigits: 2,
    }),
  ).format(value);
}

/** The full value, for title tooltips: "$1,234,567,890". */
export function formatFullMoney(value: number, currency: Currency): string {
  return nf(`f-${currency}`, () =>
    new Intl.NumberFormat(LOCALE, { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }),
  ).format(value);
}

/** "19.72M", "1.2B" for plain counts (supply). */
export function formatCompactNumber(value: number): string {
  return nf('cn', () => new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 2 })).format(value);
}

/** "14,872". */
export function formatInteger(value: number): string {
  return nf('int', () => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })).format(value);
}

/** A coin amount: "0.0148", "1,250.5". */
export function formatCoinAmount(value: number): string {
  const d = value >= 1000 ? 2 : value >= 1 ? 4 : Math.min(10, priceDecimals(value) + 2);
  return nf(`a-${d}`, () => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: d })).format(value);
}

/** "+1.24%" / "−0.82%" (a real minus sign). Use with ▲/▼ so colour is never the only signal. */
export function formatPercent(value: number, digits = 2): string {
  const abs = Math.abs(value).toFixed(digits);
  if (Number(abs) === 0) return `${(0).toFixed(digits)}%`;
  return value < 0 ? `−${abs}%` : `+${abs}%`;
}

/** "Up 1.24%" / "Down 0.82%" for screen readers. */
export function describeChange(value: number): string {
  const abs = Math.abs(value).toFixed(2);
  if (Number(abs) === 0) return 'unchanged';
  return `${value < 0 ? 'down' : 'up'} ${abs}%`;
}

/** "12s ago", "3 min ago", "2 h ago". */
export function timeAgo(ms: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  return `${Math.round(m / 60)} h ago`;
}

/** "14 Mar 2024". */
export function formatDate(iso: string | number): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const CURRENCY_LABEL: Record<Currency, string> = {
  usd: 'USD ($)',
  eur: 'EUR (€)',
  gbp: 'GBP (£)',
  ngn: 'NGN (₦)',
};
