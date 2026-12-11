import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, MEDIA, readConditions, byBreakpoint, prefersReducedMotion } from '../lib/gsap';
import { useMotionMode } from '../hooks/useMotionMode';
import { scrambleTo } from '../hooks/useScrambleText';
import {
  applyTicks,
  fetchPrices,
  formatChange,
  formatPrice,
  initialQuotes,
  subscribeLivePrices,
  type CoinQuote,
} from '../services/prices';
import { VideoControl } from './VideoControl';
import { priceTicker } from '../content';

type PriceStatus = 'sample' | 'live' | 'delayed';

/** Sample until anything real arrives; live while updates keep coming; delayed once they stop. */
function statusOf(quotes: CoinQuote[], now: number): PriceStatus {
  const newest = Math.max(...quotes.map((q) => q.updatedAt));
  if (newest === 0) return 'sample';
  return now - newest > priceTicker.staleAfterMs ? 'delayed' : 'live';
}

const STATUS_LABEL: Record<PriceStatus, string> = {
  sample: priceTicker.sampleNote,
  live: priceTicker.liveNote,
  delayed: priceTicker.delayedNote,
};

/** ▲ up, ▼ down, • unchanged: direction never relies on colour. */
const arrowFor = (change: number): string => (change > 0.004 ? '▲' : change < -0.004 ? '▼' : '•');
const directionWord = (change: number): string =>
  change > 0.004 ? priceTicker.up : change < -0.004 ? priceTicker.down : 'unchanged';

function Quote({ quote }: { quote: CoinQuote }) {
  const price = formatPrice(quote.price);
  const change = formatChange(quote.change24h);
  return (
    <span className="flex items-center whitespace-nowrap">
      <span className="flex items-center gap-3 px-5 font-mono text-base md:px-7 md:text-lg">
        <span className="font-bold tracking-[0.08em]">{quote.symbol}</span>
        {/* Keyed by value: React swaps in a fresh node, which the scramble may then animate. */}
        <span key={price} data-price={quote.symbol} className="tabular-nums">
          {price}
        </span>
        <span key={change} data-change={quote.symbol} className="tabular-nums">
          {arrowFor(quote.change24h)} {change}
        </span>
      </span>
      <span className="text-ink/30">·</span>
    </span>
  );
}

function Row({ quotes }: { quotes: CoinQuote[] }) {
  return (
    <div className="flex shrink-0 items-center">
      {[0, 1].flatMap((r) => quotes.map((q) => <Quote key={`${r}-${q.symbol}`} quote={q} />))}
    </div>
  );
}

/**
 * Slim, infinite price strip. While it is on screen, prices are polled from
 * CoinGecko every 30 s and streamed from Binance in between; a failed or
 * rate-limited refresh keeps the last good prices. Changed digits decode briefly. Pauses on hover,
 * on focus, and with its pause button (WCAG 2.2.2).
 */
export function PriceTicker() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const previous = useRef<Map<string, { price: string; change: string }>>(new Map());
  const [paused, setPaused] = useState(false);
  const [quotes, setQuotes] = useState<CoinQuote[]>(initialQuotes);
  const [now, setNow] = useState(() => Date.now());
  const status = statusOf(quotes, now);
  const label = STATUS_LABEL[status];
  const mode = useMotionMode();

  // Marquee loop (same technique as the trust ticker, at a constant calm pace).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          const track = trackRef.current;
          if (c.reduced || !track) return;
          const setX = gsap.quickSetter(track, 'xPercent');
          const secondsPerLoop = byBreakpoint(c, 70, 45);
          let position = 0;
          let speed = 1;
          const tick = (_time: number, deltaMs: number): void => {
            const target = pausedRef.current || hoverRef.current ? 0 : 1;
            speed += (target - speed) * 0.08;
            position = gsap.utils.wrap(0, 1, position + (speed * deltaMs) / 1000 / secondsPerLoop);
            setX(-50 * position);
          };
          gsap.ticker.add(tick);
          return () => gsap.ticker.remove(tick);
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  // Only while the strip is visible: poll CoinGecko (now, then every 30 s) and stream from Binance.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer: number | undefined;
    let unsubscribe: (() => void) | undefined;
    let controller: AbortController | undefined;
    const load = async (): Promise<void> => {
      controller?.abort();
      controller = new AbortController();
      try {
        const next = await fetchPrices(controller.signal);
        setQuotes((current) =>
          // Keep any streamed price that is newer than the polled one.
          next.map((q) => {
            const mine = current.find((c) => c.symbol === q.symbol);
            return mine && mine.updatedAt > q.updatedAt ? mine : q;
          }),
        );
      } catch {
        /* rate-limited or offline: keep the last good prices */
      }
      setNow(Date.now());
    };
    const stop = (): void => {
      window.clearInterval(timer);
      timer = undefined;
      unsubscribe?.();
      unsubscribe = undefined;
      controller?.abort();
    };
    const io = new IntersectionObserver(([entry]) => {
      stop();
      if (!entry?.isIntersecting) return;
      void load();
      timer = window.setInterval(() => void load(), priceTicker.refreshMs);
      unsubscribe = subscribeLivePrices((ticks) => {
        setQuotes((current) => applyTicks(current, ticks));
        setNow(Date.now());
      });
    });
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, []);

  // Decode only the characters that changed.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      quotes.forEach((q) => {
        const price = formatPrice(q.price);
        const change = `${arrowFor(q.change24h)} ${formatChange(q.change24h)}`;
        const before = previous.current.get(q.symbol);
        previous.current.set(q.symbol, { price, change });
        if (!before || reduced) return;
        if (before.price !== price) {
          el.querySelectorAll<HTMLElement>(`[data-price="${q.symbol}"]`).forEach((node) =>
            scrambleTo(node, price, { from: before.price, duration: 0.5 }),
          );
        }
        if (before.change !== change) {
          el.querySelectorAll<HTMLElement>(`[data-change="${q.symbol}"]`).forEach((node) =>
            scrambleTo(node, change, { from: before.change, duration: 0.5 }),
          );
        }
      });
    }, el);
    return () => ctx.revert();
  }, [quotes]);

  const toggle = (): void => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  return (
    <section
      ref={root}
      aria-labelledby="prices-heading"
      onPointerEnter={() => (hoverRef.current = true)}
      onPointerLeave={() => (hoverRef.current = false)}
      onFocus={() => (hoverRef.current = true)}
      onBlur={() => (hoverRef.current = false)}
      className="relative z-10 overflow-hidden border-b border-ink/10 bg-white text-ink"
    >
      <h2 id="prices-heading" className="sr-only">
        {priceTicker.label} ({label.toLowerCase()})
      </h2>

      {mode === 'reduced' ? (
        // Reduced motion: a still row you can scroll yourself (keyboard too).
        <div className="flex items-center">
          <p className="label shrink-0 border-r border-ink/10 px-5 py-4">{label}</p>
          <ul tabIndex={0} aria-label={priceTicker.label} className="flex overflow-x-auto py-3">
            {quotes.map((q) => (
              <li key={q.symbol}>
                <Quote quote={q} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <ul className="sr-only">
            {quotes.map((q) => (
              <li key={q.symbol}>
                {q.name} ({q.symbol}): {formatPrice(q.price)}, {directionWord(q.change24h)} {formatChange(q.change24h)} in 24 hours
              </li>
            ))}
          </ul>
          <div className="flex items-center py-3 pr-16 md:py-3.5">
            <p
              aria-hidden="true"
              className="label relative z-10 flex shrink-0 items-center self-stretch border-r border-ink/10 bg-white px-4 md:pl-8"
            >
              {label}
            </p>
            <div className="min-w-0 flex-1 overflow-hidden">
              <div ref={trackRef} aria-hidden="true" className="flex w-max will-change-transform">
                <Row quotes={quotes} />
                <Row quotes={quotes} />
              </div>
            </div>
            <div className="absolute inset-y-0 right-0 flex items-center bg-linear-to-l from-white via-white to-transparent pl-10 pr-3">
              <VideoControl
                compact
                isPlaying={!paused}
                onToggle={toggle}
                label={priceTicker.label}
                pauseText={priceTicker.pause}
                playText={priceTicker.play}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
