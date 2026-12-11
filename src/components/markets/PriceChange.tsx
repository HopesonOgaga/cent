import { describeChange, formatPercent } from '../../utils/format';

interface PriceChangeProps {
  value: number | null;
  className?: string;
  /** Show as a soft pill (cards), or plain text (table). */
  pill?: boolean;
}

/** ▲ +1.24% in green or ▼ −0.82% in red: the arrow and sign always go with the colour. */
export function PriceChange({ value, className = '', pill = false }: PriceChangeProps) {
  if (value === null || !Number.isFinite(value)) {
    return <span className={`text-subtle ${className}`}>—</span>;
  }
  const flat = Number(Math.abs(value).toFixed(2)) === 0;
  const up = value > 0;
  const tone = flat ? 'text-subtle' : up ? 'text-up' : 'text-down';
  const bg = pill ? (flat ? 'bg-milk' : up ? 'bg-up/10' : 'bg-down/10') : '';
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap tabular-nums ${tone} ${bg} ${pill ? 'rounded-full px-2.5 py-0.5' : ''} ${className}`}>
      <span aria-hidden="true">{flat ? '•' : up ? '▲' : '▼'}</span>
      <span aria-hidden="true">{formatPercent(value)}</span>
      <span className="sr-only">{describeChange(value)}</span>
    </span>
  );
}
