import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { SplitText } from '../lib/splitText';
import { hero, media } from '../content';

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const { reduced } = readConditions(ctx);

          if (reduced) {
            gsap.from('[data-hero-fade]', { opacity: 0, duration: 0.8, stagger: 0.12, ease: EASE.out });
            return;
          }

          // 1. Load: the horse emerges from the dark, then the words rise.
          gsap
            .timeline({ defaults: { ease: EASE.out } })
            .fromTo(
              '[data-hero-img]',
              { scale: 1.2, filter: 'brightness(0.2)' },
              { scale: 1, filter: 'brightness(1)', duration: 2.5, ease: EASE.expo },
            )
            .from('[data-hero-eyebrow]', { opacity: 0, y: 16, duration: 0.9 }, 0.5)
            .from('.split-word', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.6)
            .from('[data-hero-sub], [data-hero-actions]', { opacity: 0, y: 24, duration: 1, stagger: 0.15 }, 1.3)
            .from('[data-scroll-cue-inner]', { opacity: 0, duration: 1 }, 1.8);

          gsap.fromTo(
            '[data-scroll-line]',
            { scaleY: 0, transformOrigin: '50% 0%' },
            { scaleY: 1, duration: 1.6, ease: 'power2.inOut', repeat: -1, yoyo: true },
          );

          // 2. Scroll: image settles into an arched frame, copy drifts up and fades.
          gsap
            .timeline({
              scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
            })
            .fromTo(
              '[data-hero-frame]',
              { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)' },
              { clipPath: 'inset(8% 16% 4% 16% round 40vw 40vw 2vw 2vw)', ease: 'none' },
              0,
            )
            .to('[data-hero-copy]', { yPercent: -25, opacity: 0, ease: 'none' }, 0)
            .to('[data-scroll-cue]', { opacity: 0, ease: 'none', duration: 0.25 }, 0);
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
      aria-labelledby="hero-heading"
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink"
    >
      <div data-hero-frame className="absolute inset-0 overflow-hidden will-change-[clip-path]">
        <img
          data-hero-img
          src={media.hero}
          alt={hero.imageAlt}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-[65%_center]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/25 to-transparent" />
      </div>

      <div
        data-hero-copy
        className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-36 md:px-10 md:pb-28"
      >
        <p data-hero-eyebrow data-hero-fade className="eyebrow mb-6">
          {hero.eyebrow}
        </p>
        <SplitText
          as="h1"
          id="hero-heading"
          text={hero.headline}
          className="font-display text-[clamp(3.5rem,12vw,11rem)] font-medium leading-[0.92] tracking-[-0.01em]"
        />
        <p data-hero-sub data-hero-fade className="mt-6 max-w-[38ch] text-xl leading-[1.6] md:text-2xl">
          {hero.subheading}
        </p>
        <div data-hero-actions data-hero-fade className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href={hero.primaryCta.href} className="btn-primary">
            {hero.primaryCta.label}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
          <a href={hero.secondaryCta.href} className="btn-text">
            {hero.secondaryCta.label}
          </a>
        </div>
      </div>

      <div data-scroll-cue aria-hidden="true" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <div data-scroll-cue-inner className="flex flex-col items-center gap-3">
          <span className="eyebrow">{hero.scrollLabel}</span>
          <span className="relative block h-14 w-px overflow-hidden bg-cream/25">
            <span data-scroll-line className="absolute inset-0 bg-cream" />
          </span>
        </div>
      </div>
    </section>
  );
}
