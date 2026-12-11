import { useState } from 'react';

interface TokenLogoProps {
  symbol: string;
  /** Logo URL from CoinGecko; empty or broken shows the letter avatar. */
  src?: string;
  className?: string;
}

/** Live token logo, falling back to a round avatar with the ticker's first letter. Decorative. */
export function TokenLogo({ symbol, src, className = 'h-8 w-8' }: TokenLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-white ${className}`}
      >
        {symbol.charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={`shrink-0 rounded-full bg-white object-cover ${className}`}
    />
  );
}
