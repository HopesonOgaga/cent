import { useRef } from 'react';
import { ArrowRight, BellRing, PiggyBank, ShieldCheck, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions, byBreakpoint } from '../lib/gsap';
import { SplitText } from '../lib/splitText';
import { hero, media } from '../content';

const CHIP_ICONS: Record<string, LucideIcon> = {
  bills: BellRing,
  saved: PiggyBank,
  fraud: ShieldCheck,
};

/** Where each chip floats around the window, and how fast it parallaxes. */
const CHIP_LAYOUT: Record<string, { className: string; speed: number }> = {
  bills: { className: 'left-3 top-[8%] md:-left-16 md:top-[12%]', speed: 1.3 },
  saved: { className: 'right-3 top-[42%] md:-right-12 md:top-[44%]', speed: 0.6 },
  fraud: { className: 'bottom-[8%] left-6 md:-left-10 md:bottom-[10%]', speed: 1 },
};

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);

          if (c.reduced) {
            gsap.from('[data-hero-fade]', { opacity: 0, duration: 0.8, stagger: 0.1, ease: EASE.out });
            return;
          }

          // 1. Load: the horse emerges from the dark, the words rise line by line.
          gsap
            .timeline({ defaults: { ease: EASE.out } })
            .fromTo(
              '[data-hero-img]',
              { scale: 1.15, filter: 'brightness(0.2)' },
              { scale: 1, filter: 'brightness(1)', duration: 2.5, ease: EASE.expo },
            )
            .from('[data-hero-window]', { clipPath: 'inset(8% 8% 8% 8% round 2rem)', duration: 1.6, ease: EASE.expo }, 0)
            .from('[data-hero-eyebrow]', { opacity: 0, y: 16, duration: 0.9 }, 0.3)
            .from('.split-line', { yPercent: 110, duration: 1.3, stagger: 0.14, ease: EASE.expo }, 0.4)
            .from('[data-hero-sub], [data-hero-actions]', { opacity: 0, y: 24, duration: 1, stagger: 0.12 }, 1)
            .from('[data-chip-in]', { opacity: 0, y: 30, scale: 0.94, duration: 1.1, stagger: 0.15 }, 1.2)
            .from('[data-scroll-cue]', { opacity: 0, duration: 1 }, 1.6);

          // Chips bob gently, each at its own pace.
          gsap.utils.toArray<HTMLElement>('[data-chip-bob]').forEach((el, i) => {
            gsap.to(el, { y: -8, duration: 2.4 + i * 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
          });

          gsap.fromTo(
            '[data-scroll-line]',
            { scaleY: 0, transformOrigin: '50% 0%' },
            { scaleY: 1, duration: 1.6, ease: EASE.inOut, repeat: -1, yoyo: true },
          );

          // 2. Scroll: the window moves toward the viewer, the copy drifts up and fades.
          const scroll = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
          gsap
            .timeline({ scrollTrigger: scroll })
            .to('[data-hero-window]', { scale: byBreakpoint(c, 1.14, 1.08), yPercent: byBreakpoint(c, 4, 2), ease: 'none' }, 0)
            .to('[data-hero-copy]', { y: byBreakpoint(c, -120, -60), opacity: 0, ease: 'none' }, 0)
            .to('[data-scroll-cue]', { opacity: 0, ease: 'none', duration: 0.2 }, 0);

          // Chips parallax at different speeds.
          gsap.utils.toArray<HTMLElement>('[data-chip]').forEach((chip) => {
            const speed = Number(chip.dataset.speed ?? 1);
            gsap.to(chip, { y: -speed * byBreakpoint(c, 160, 70), ease: 'none', scrollTrigger: scroll });
          });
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
      id="hero"
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip pb-20 pt-28 md:min-h-[100svh] md:pb-32 md:pt-36"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:grid-cols-[1.12fr_0.88fr] md:gap-10 md:px-10">
        <div data-hero-copy className="relative z-10">
          <p data-hero-eyebrow data-hero-fade className="label mb-6 inline-flex items-center gap-3">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ink" />
            {hero.eyebrow}
          </p>
          <SplitText
            as="h1"
            id="hero-heading"
            by="lines"
            text={hero.headline}
            className="display text-[clamp(3.5rem,11vw,10.5rem)] leading-[0.9]"
          />
          <p data-hero-sub data-hero-fade className="mt-8 max-w-[34ch] text-xl leading-[1.6] md:text-[1.375rem]">
            {hero.subheading}
          </p>
          <div data-hero-actions data-hero-fade className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={hero.primaryCta.href} className="btn-primary">
              {hero.primaryCta.label}
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </a>
            <a href={hero.secondaryCta.href} className="btn-text">
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[30rem] md:max-w-none">
          <div
            data-hero-window
            className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-ink will-change-transform md:aspect-auto md:h-[min(78svh,52rem)]"
          >
            <img
              data-hero-img
              src={media.hero}
              alt={hero.imageAlt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-[50%_30%]"
            />
          </div>

          {hero.chips.map((chip) => {
            const Icon = CHIP_ICONS[chip.id] ?? ShieldCheck;
            const layout = CHIP_LAYOUT[chip.id];
            return (
              <div
                key={chip.id}
                data-chip
                data-speed={layout?.speed ?? 1}
                aria-hidden="true"
                className={`absolute z-10 ${layout?.className ?? ''}`}
              >
                <div data-chip-in>
                  <div data-chip-bob className="glass flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 md:py-3 md:pl-3 md:pr-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-white md:h-10 md:w-10">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em]">{chip.label}</span>
                      <span className="font-display text-base font-semibold leading-tight md:text-lg">{chip.value}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        data-scroll-cue
        aria-hidden="true"
        className="absolute bottom-8 left-10 hidden items-end gap-4 md:flex xl:left-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]"
      >
        <span className="label">{hero.scrollLabel}</span>
        <span className="relative order-first block h-12 w-px overflow-hidden bg-ink/20">
          <span data-scroll-line className="absolute inset-0 bg-ink" />
        </span>
      </div>
    </section>
  );
}
