import { useRef, useState } from 'react';
import { gsap, useGSAP, MEDIA, readConditions, byBreakpoint } from '../lib/gsap';
import { scrollState } from '../lib/scrollStore';
import { useMotionMode } from '../hooks/useMotionMode';
import { VideoControl } from './VideoControl';
import { ticker } from '../content';

/** Each copy repeats the list so it is always wider than the widest screen. */
const REPEATS = 3;

function Row() {
  return (
    <div className="flex shrink-0 items-center">
      {Array.from({ length: REPEATS }).flatMap((_, r) =>
        ticker.items.map((item) => (
          <span key={`${r}-${item}`} className="flex items-center whitespace-nowrap">
            <span className="px-6 font-mono text-base uppercase tracking-[0.12em] md:px-9 md:text-lg">{item}</span>
            <span className="text-lg">✦</span>
          </span>
        )),
      )}
    </div>
  );
}

/**
 * Infinite mono marquee. Its speed follows scroll velocity and its
 * direction flips when you scroll up. A pause button stops it (WCAG 2.2.2).
 */
export function Ticker() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const mode = useMotionMode();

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
          const secondsPerLoop = byBreakpoint(c, 60, 40);
          let position = 0;
          let speed = 1;
          let direction = 1;

          const tick = (_time: number, deltaMs: number): void => {
            const v = scrollState.velocity;
            if (Math.abs(v) > 0.3) direction = v > 0 ? 1 : -1;
            const target = pausedRef.current ? 0 : direction * (1 + Math.min(Math.abs(v) / 5, 6));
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

  const toggle = (): void => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  return (
    <section
      ref={root}
      aria-labelledby="ticker-heading"
      className="relative overflow-hidden border-y border-ink/10 bg-milk/90 backdrop-blur-sm"
    >
      <h2 id="ticker-heading" className="sr-only">
        {ticker.label}
      </h2>
      <ul className="sr-only">
        {ticker.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {mode === 'reduced' ? (
        <div aria-hidden="true" className="flex flex-wrap justify-center gap-x-2 gap-y-2 px-6 py-6">
          {ticker.items.map((item) => (
            <span key={item} className="flex items-center font-mono text-base uppercase tracking-[0.12em]">
              {item}
              <span className="pl-4 pr-2">✦</span>
            </span>
          ))}
        </div>
      ) : (
        <div className="flex items-center py-5 pr-16 md:py-7">
          <div ref={trackRef} aria-hidden="true" className="flex w-max will-change-transform">
            <Row />
            <Row />
          </div>
          <div className="absolute inset-y-0 right-0 flex items-center bg-linear-to-l from-milk via-milk to-transparent pl-10 pr-3">
            <VideoControl
              compact
              isPlaying={!paused}
              onToggle={toggle}
              label={ticker.label}
              pauseText={ticker.pause}
              playText={ticker.play}
            />
          </div>
        </div>
      )}
    </section>
  );
}
