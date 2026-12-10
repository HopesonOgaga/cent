import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, EASE, prefersReducedMotion } from '../lib/gsap';
import { chain } from '../content';

const GAP = 44; // px between block centres
const BLOCK = 10; // px

/**
 * A thin chain of linked blocks down the left edge (≥1280px). The link line
 * draws with page scroll; each block "confirms" (fills, with a soft pulse)
 * when its section is reached, so it doubles as a progress indicator.
 * Decorative: every section already has its own heading.
 *
 * Mount it AFTER the sections, so its triggers measure the pinned sections
 * with their pin spacing in place.
 */
export function BlockchainThread() {
  const root = useRef<HTMLDivElement>(null);
  const height = GAP * (chain.length - 1);

  useGSAP(
    () => {
      const line = root.current?.querySelector<SVGLineElement>('[data-chain-line]');
      const blocks = gsap.utils.toArray<HTMLElement>('[data-chain-block]');
      const labels = gsap.utils.toArray<HTMLElement>('[data-chain-label]');
      if (!line) return;
      const reduced = prefersReducedMotion();

      // The link line: drawn with scroll (fully drawn with reduced motion).
      if (reduced) gsap.set(line, { strokeDashoffset: 0 });
      else {
        gsap.fromTo(
          line,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.6 } },
        );
      }

      // The label shows briefly as its block confirms, then fades, so it never
      // sits over the content for long.
      let current = -1;
      const showLabel = (index: number): void => {
        if (index === current) return;
        current = index;
        labels.forEach((label, i) => {
          if (i !== index) {
            gsap.to(label, { autoAlpha: 0, x: -6, duration: reduced ? 0 : 0.4, ease: EASE.out, overwrite: true });
            return;
          }
          gsap
            .timeline({ overwrite: true })
            .to(label, { autoAlpha: 1, x: 0, duration: reduced ? 0 : 0.5, ease: EASE.out })
            .to(label, { autoAlpha: 0, duration: reduced ? 0 : 0.8, ease: 'power2.inOut' }, '+=2.2');
        });
      };

      const confirm = (i: number, on: boolean): void => {
        const block = blocks[i];
        if (!block) return;
        const fill = block.querySelector('[data-fill]');
        const pulse = block.querySelector('[data-pulse]');
        gsap.to(fill, { scale: on ? 1 : 0, duration: reduced ? 0 : 0.5, ease: EASE.out, overwrite: true });
        if (on && !reduced && pulse) {
          gsap.fromTo(pulse, { scale: 1, opacity: 0.6 }, { scale: 2.6, opacity: 0, duration: 1, ease: 'power3.out', overwrite: true });
        }
        showLabel(on ? i : i - 1);
      };

      chain.forEach((link, i) => {
        const target = document.querySelector(link.target);
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: i === 0 ? 'top bottom' : 'top 55%',
          onEnter: () => confirm(i, true),
          onLeaveBack: () => confirm(i, false),
        });
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 text-white opacity-70 mix-blend-difference xl:block"
      style={{ height: height + BLOCK }}
    >
      <svg className="absolute left-0 top-0 overflow-visible" width={BLOCK} height={height + BLOCK}>
        <line
          x1={BLOCK / 2}
          x2={BLOCK / 2}
          y1={BLOCK / 2}
          y2={height + BLOCK / 2}
          stroke="currentColor"
          strokeOpacity={0.55}
          strokeWidth={1}
          pathLength={1}
          strokeDasharray={1}
          data-chain-line
        />
      </svg>
      {chain.map((link, i) => (
        <div key={link.label} className="absolute left-0 flex items-center" style={{ top: i * GAP, height: BLOCK }}>
          <span data-chain-block className="relative block bg-ink" style={{ width: BLOCK, height: BLOCK }}>
            <span className="absolute inset-0 border border-current" />
            <span data-fill className="absolute inset-[2px] bg-current" style={{ transform: 'scale(0)' }} />
            <span data-pulse className="absolute inset-0 border border-current opacity-0" />
          </span>
          <span data-chain-label className="label invisible ml-4 hidden whitespace-nowrap opacity-0 2xl:inline">
            Block {i + 1} · {link.label}
          </span>
        </div>
      ))}
    </div>
  );
}
