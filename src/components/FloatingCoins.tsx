import { useRef } from 'react';
import { gsap, useGSAP, MEDIA, readConditions } from '../lib/gsap';

interface Coin {
  glyph: string;
  /** Position inside the section (kept near the edges, away from the text). */
  left: string;
  top: string;
  /** rem */
  size: number;
  /** 0–1: how strongly it reacts to scroll and the mouse. */
  depth: number;
  /** Also shown on small screens. */
  mobile?: boolean;
}

const COINS: readonly Coin[] = [
  { glyph: '₿', left: '6%', top: '20%', size: 5.5, depth: 0.6, mobile: true },
  { glyph: 'Ξ', left: '86%', top: '16%', size: 4.5, depth: 0.35 },
  { glyph: '◎', left: '82%', top: '70%', size: 6, depth: 0.8, mobile: true },
  { glyph: '$', left: '12%', top: '74%', size: 4, depth: 0.45 },
  { glyph: '₿', left: '93%', top: '44%', size: 3.25, depth: 0.25 },
  { glyph: 'Ξ', left: '2%', top: '48%', size: 3, depth: 0.3 },
];

interface FloatingCoinsProps {
  /** light = on a dark background, dark = on milk/white. */
  tone: 'light' | 'dark';
}

/**
 * Very faint outlined coins drifting behind a section's text. Desktop: six,
 * with mouse + scroll parallax. Mobile: two, scroll only. Reduced motion: none.
 * Three nested layers so scroll, mouse and drift never fight over transforms.
 */
export function FloatingCoins({ tone }: FloatingCoinsProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          const el = root.current;
          if (c.reduced || !el) return;
          const section = el.parentElement;

          gsap.utils.toArray<HTMLElement>('[data-coin]').forEach((coin) => {
            const depth = Number(coin.dataset.depth ?? 0.5);
            const scrollLayer = coin;
            const driftLayer = coin.querySelector('[data-coin-drift]');

            // Slow drift.
            gsap.to(driftLayer, {
              x: gsap.utils.random(-12, 12),
              y: gsap.utils.random(-20, 20),
              rotation: gsap.utils.random(-10, 10),
              duration: gsap.utils.random(7, 11),
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
            });

            // Scroll parallax: deeper coins move more.
            gsap.to(scrollLayer, {
              y: -depth * 140,
              ease: 'none',
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          });

          // Mouse parallax (desktop only).
          if (!c.desktop || !section) return;
          const movers = gsap.utils.toArray<HTMLElement>('[data-coin-mouse]').map((layer) => ({
            depth: Number(layer.dataset.depth ?? 0.5),
            x: gsap.quickTo(layer, 'x', { duration: 1.4, ease: 'power3.out' }),
            y: gsap.quickTo(layer, 'y', { duration: 1.4, ease: 'power3.out' }),
          }));
          const onMove = (e: PointerEvent): void => {
            const px = e.clientX / window.innerWidth - 0.5;
            const py = e.clientY / window.innerHeight - 0.5;
            movers.forEach((m) => {
              m.x(px * m.depth * 50);
              m.y(py * m.depth * 36);
            });
          };
          section.addEventListener('pointermove', onMove);
          return () => section.removeEventListener('pointermove', onMove);
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const colour = tone === 'light' ? 'text-white opacity-[0.11]' : 'text-ink opacity-[0.07]';

  return (
    <div ref={root} aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden motion-reduce:hidden ${colour}`}>
      {COINS.map((coin, i) => (
        <div
          key={i}
          data-coin
          data-depth={coin.depth}
          className={`absolute ${coin.mobile ? '' : 'hidden md:block'}`}
          style={{ left: coin.left, top: coin.top }}
        >
          <div data-coin-mouse data-depth={coin.depth}>
            <div
              data-coin-drift
              className="flex items-center justify-center rounded-full border-[1.5px] border-current font-display font-semibold leading-none"
              style={{ width: `${coin.size}rem`, height: `${coin.size}rem`, fontSize: `${coin.size * 0.48}rem` }}
            >
              {coin.glyph}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
