import { useRef } from 'react';
import { BellRing, LockKeyhole, PhoneCall, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { useMotionMode } from '../hooks/useMotionMode';
import { EmberCanvas } from './EmberCanvas';
import { media, strength, type Stat, type TrustIcon } from '../content';

const ICONS: Record<TrustIcon, LucideIcon> = {
  lock: LockKeyhole,
  bell: BellRing,
  phone: PhoneCall,
};

const numberFormat = new Intl.NumberFormat('en-US');

export function formatStat(stat: Stat, value: number): string {
  return `${stat.prefix ?? ''}${numberFormat.format(value)}${stat.suffix ?? ''}`;
}

export function Strength() {
  const root = useRef<HTMLElement>(null);
  const mode = useMotionMode();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const { reduced } = readConditions(ctx);
          if (reduced) return;

          gsap.fromTo(
            '[data-parallax]',
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: { trigger: '[data-parallax-wrap]', start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );

          gsap.to('[data-glow]', { opacity: 0.55, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });

          gsap.from('[data-strength-head] > *', {
            opacity: 0,
            y: 30,
            duration: 1.1,
            stagger: 0.12,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-strength-head]', start: 'top 80%' },
          });

          gsap.from('[data-trust-card]', {
            opacity: 0,
            y: 40,
            duration: 1.1,
            stagger: 0.15,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-trust-grid]', start: 'top 80%' },
          });

          // Counters: the final value is in the markup; JS rewinds to 0 and counts up once.
          const counters = gsap.utils.toArray<HTMLElement>('[data-stat-index]');
          counters.forEach((el) => {
            const stat = strength.stats[Number(el.dataset.statIndex)];
            if (!stat) return;
            const counter = { value: 0 };
            el.textContent = formatStat(stat, 0);
            gsap.to(counter, {
              value: stat.value,
              duration: 2.2,
              ease: EASE.expo,
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
              onUpdate: () => {
                el.textContent = formatStat(stat, Math.round(counter.value));
              },
            });
          });

          return () => {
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
    <section ref={root} aria-labelledby="strength-heading" className="relative overflow-hidden bg-ink">
      <div data-parallax-wrap className="relative h-[70vh] min-h-[420px] overflow-hidden md:h-[92vh]">
        <img
          data-parallax
          src={media.strength}
          alt={strength.imageAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 -top-[12%] h-[124%] w-full object-cover"
        />
        <div
          data-glow
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6%] left-1/2 h-[38%] w-[64%] -translate-x-1/2 opacity-90 mix-blend-screen"
          style={{ background: 'radial-gradient(closest-side, rgba(225,220,201,0.28), rgba(225,220,201,0))' }}
        />
        {mode !== 'reduced' && (
          <EmberCanvas
            count={mode === 'desktop' ? 70 : 26}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="relative mx-auto -mt-20 max-w-7xl px-6 pb-32 md:-mt-36 md:px-10 md:pb-40">
        <div data-strength-head className="max-w-4xl">
          <p className="eyebrow mb-5">{strength.label}</p>
          <h2
            id="strength-heading"
            className="font-display text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95]"
          >
            {strength.heading}
          </h2>
          <p className="mt-6 max-w-[60ch] text-xl leading-[1.6]">{strength.intro}</p>
        </div>

        <ul data-trust-grid className="mt-16 grid gap-6 md:grid-cols-3">
          {strength.trust.map((point) => {
            const Icon = ICONS[point.icon];
            return (
              <li key={point.title} data-trust-card className="rounded-3xl border border-cream/15 bg-brown p-8">
                <Icon aria-hidden="true" className="h-9 w-9" strokeWidth={1.4} />
                <h3 className="mt-6 font-display text-3xl font-medium leading-tight">{point.title}</h3>
                <p className="mt-3 text-lg leading-[1.6]">{point.body}</p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-20 grid gap-10 border-t border-cream/20 pt-12 md:grid-cols-3">
          {strength.stats.map((stat, i) => (
            <div key={stat.label} className="flex flex-col-reverse gap-3">
              <dt className="max-w-[24ch] text-lg leading-[1.6]">{stat.label}</dt>
              <dd className="font-display text-[clamp(3.25rem,6vw,5.5rem)] font-medium leading-none">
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
