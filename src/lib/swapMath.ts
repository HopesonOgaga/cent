/** Pure swap maths and number formatting for the demo swap. */

/** pay -> receive, after the fee. */
export function quoteReceive(payAmount: number, payPrice: number, receivePrice: number, fee: number): number {
  if (!(payAmount > 0) || !(payPrice > 0) || !(receivePrice > 0)) return 0;
  const raw = (payAmount * payPrice) / receivePrice;
  return raw * (1 - fee);
}

/** receive -> pay: how much to pay so that, after the fee, `receiveAmount` arrives. */
export function quotePay(receiveAmount: number, payPrice: number, receivePrice: number, fee: number): number {
  if (!(receiveAmount > 0) || !(payPrice > 0) || !(receivePrice > 0)) return 0;
  return (receiveAmount / (1 - fee)) * (receivePrice / payPrice);
}

/** Decimal places that keep a useful amount of precision for this size of number. */
function decimalsFor(value: number): number {
  const abs = Math.abs(value);
  if (abs === 0) return 2;
  if (abs >= 1000) return 2;
  if (abs >= 1) return 6;
  // e.g. 0.00001037 -> enough places to show 4 significant digits
  return Math.min(10, Math.ceil(-Math.log10(abs)) + 3);
}

/** A plain number string for an input field: no grouping, no trailing zeros. */
export function toInputValue(value: number): string {
  if (!(value > 0)) return '';
  return value.toFixed(decimalsFor(value)).replace(/\.?0+$/, '');
}

/** Parse what the user typed ("1,000.5" or "1000,5" won't throw). */
export function parseAmount(text: string): number {
  const n = Number(text.replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** "96,420.50", "0.00001037": grouped, for display. */
export function formatAmount(value: number): string {
  const decimals = decimalsFor(value);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: value >= 1000 ? 2 : 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const USD_SMALL = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 6 });

export function formatUsd(value: number): string {
  return value > 0 && value < 0.01 ? USD_SMALL.format(value) : USD.format(value);
}

/** "+1.24%" / "−0.82%" with a real minus sign. */
export function formatPercent(change: number): string {
  const abs = Math.abs(change).toFixed(2);
  if (abs === '0.00') return '0.00%';
  return change < 0 ? `−${abs}%` : `+${abs}%`;
}
