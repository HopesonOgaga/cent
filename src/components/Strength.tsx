import { useRef } from 'react';
import { LockKeyhole, PhoneCall, ShieldCheck, Vault, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, MEDIA, EASE, readConditions, byBreakpoint } from '../lib/gsap';
import { scrambleTo, scrambledVersion } from '../hooks/useScrambleText';
import { DrawChart } from './DrawChart';
import { useNightChapter } from '../hooks/useNightChapter';
import { media, strength, type Stat, type TrustIcon } from '../content';

const ICONS: Record<TrustIcon, LucideIcon> = {
  lock: LockKeyhole,
  vault: Vault,
  shield: ShieldCheck,
  phone: PhoneCall,
};

const numberFormat = new Intl.NumberFormat('en-US');

function formatStat(stat: Stat, value: number): string {
  return `${stat.prefix ?? ''}${numberFormat.format(value)}${stat.suffix ?? ''}`;
}

/** The night chapter: the page turns ink and the stars turn milk. */
export function Strength() {
  const root = useRef<HTMLElement>(null);
  useNightChapter(root, 'strength');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          if (c.reduced) return;

          // Gentle parallax inside the ink window, and a breathing glow over the fire.
          gsap.fromTo(
            '[data-parallax]',
            { yPercent: byBreakpoint(c, -8, -5) },
            {
              yPercent: byBreakpoint(c, 8, 5),
              ease: 'none',
              scrollTrigger: { trigger: '[data-window]', start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
          gsap.fromTo('[data-glow]', { opacity: 0.35 }, { opacity: 0.85, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });

          gsap.from('[data-window]', {
            clipPath: 'inset(12% 10% 12% 10% round 2rem)',
            ease: 'none',
            scrollTrigger: { trigger: '[data-window]', start: 'top 95%', end: 'top 35%', scrub: 0.6 },
          });

          gsap.from('[data-strength-head] > *', {
            opacity: 0,
            y: 30,
            duration: 1.1,
            stagger: 0.12,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-strength-head]', start: 'top 80%' },
          });

          // Cards rise in a stagger (desktop and mobile).
          gsap.from('[data-trust-card]', {
            opacity: 0,
            y: 50,
            duration: 1.1,
            stagger: 0.15,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-trust-grid]', start: 'top 85%' },
          });

          // Desktop: cards tilt subtly toward the pointer.
          const cleanups: Array<() => void> = [];
          if (c.desktop) {
            gsap.utils.toArray<HTMLElement>('[data-tilt]').forEach((card) => {
              gsap.set(card, { transformPerspective: 900 });
              const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: EASE.out });
              const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: EASE.out });
              const onMove = (e: PointerEvent): void => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                rx(-py * 6);
                ry(px * 8);
              };
              const onLeave = (): void => {
                rx(0);
                ry(0);
              };
              card.addEventListener('pointermove', onMove);
              card.addEventListener('pointerleave', onLeave);
              cleanups.push(() => {
                card.removeEventListener('pointermove', onMove);
                card.removeEventListener('pointerleave', onLeave);
              });
            });
          }

          // Stats: the final value is in the markup; JS swaps in glyphs, then decodes once in view.
          const counters = gsap.utils.toArray<HTMLElement>('[data-stat-index]');
          counters.forEach((el) => {
            const stat = strength.stats[Number(el.dataset.statIndex)];
            if (!stat) return;
            const final = formatStat(stat, stat.value);
            el.textContent = scrambledVersion(final);
            ScrollTrigger.create({
              trigger: el,
              start: 'top 88%',
              once: true,
              onEnter: () => scrambleTo(el, final, { duration: 0.8 }),
            });
          });

          return () => {
            cleanups.forEach((fn) => fn());
            counters.forEach((el) => {
              const stat = strength.stats[Number(el.dataset.statIndex)];
              if (stat) el.textContent = formatStat(stat, stat.value);
            });
          };
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="security"
      aria-labelledby="strength-heading"
      className="on-dark relative bg-ink pb-56 pt-36 text-milk md:pb-72 md:pt-44"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:px-10">
        <div
          data-window
          className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-milk/10 bg-ink md:aspect-auto md:h-[min(82svh,54rem)]"
        >
          <img
            data-parallax
            src={media.strength}
            alt={strength.imageAlt}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover object-[50%_45%]"
          />
          <div
            data-glow
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[4%] left-1/2 h-[30%] w-[90%] -translate-x-1/2 mix-blend-screen"
            style={{ background: 'radial-gradient(closest-side, rgb(247 243 234 / 0.32), rgb(247 243 234 / 0))' }}
          />
        </div>

        <div>
          <div data-strength-head>
            <p className="label mb-5">{strength.label}</p>
            <h2 id="strength-heading" className="display text-[clamp(2.5rem,5.6vw,5rem)] leading-[0.98]">
              {strength.heading}
            </h2>
            <p className="mt-6 max-w-[52ch] text-xl leading-[1.6]">{strength.intro}</p>
          </div>

          <ul data-trust-grid className="mt-12 grid gap-4">
            {strength.trust.map((point) => {
              const Icon = ICONS[point.icon];
              return (
                <li key={point.title} data-trust-card>
                  <div
                    data-tilt
                    className="glass-dark flex gap-5 rounded-3xl bg-linear-to-br from-milk/[0.07] to-transparent p-6 md:p-7"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-milk/20">
                      <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.5} />
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">{point.title}</h3>
                      <p className="mt-1.5 text-lg leading-[1.6]">{point.body}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <DrawChart className="mt-20 md:mt-28" />
        <dl className="mt-16 grid gap-10 border-t border-milk/15 pt-12 md:mt-20 md:grid-cols-2 lg:grid-cols-4">
          {strength.stats.map((stat, i) => (
            <div key={stat.label} className="flex flex-col-reverse gap-3">
              <dt className="max-w-[24ch] text-lg leading-[1.6]">{stat.label}</dt>
              <dd className="font-mono text-[clamp(3rem,6vw,5.25rem)] font-medium leading-none tracking-[-0.04em]">
                <span className="sr-only">{formatStat(stat, stat.value)}</span>
                <span aria-hidden="true" data-stat-index={i} className="tabular-nums">
                  {formatStat(stat, stat.value)}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
