import { useRef } from 'react';
import { ArrowRight, Check, Compass, Glasses, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { paths, type PathIcon } from '../content';

const ICONS: Record<PathIcon, LucideIcon> = {
  compass: Compass,
  glasses: Glasses,
};

export function TwoPaths() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          if (c.reduced) return;

          gsap.from('[data-paths-head] > *', {
            opacity: 0,
            y: 30,
            duration: 1.1,
            stagger: 0.12,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-paths-head]', start: 'top 80%' },
          });

          const cards = gsap.utils.toArray<HTMLElement>('[data-path-reveal]');

          if (c.desktop) {
            // Animate a wrapper, so the card's own CSS hover lift is never overridden.
            gsap.from(cards, {
              opacity: 0,
              y: 60,
              duration: 1.2,
              stagger: 0.18,
              ease: EASE.out,
              scrollTrigger: { trigger: '[data-paths-grid]', start: 'top 80%' },
            });

            // A soft glow on the border follows the pointer.
            const cleanups = gsap.utils.toArray<HTMLElement>('.glow-card').map((card) => {
              const onMove = (e: PointerEvent): void => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
                card.style.setProperty('--glow', '1');
              };
              const onLeave = (): void => card.style.setProperty('--glow', '0');
              card.addEventListener('pointermove', onMove);
              card.addEventListener('pointerleave', onLeave);
              return () => {
                card.removeEventListener('pointermove', onMove);
                card.removeEventListener('pointerleave', onLeave);
              };
            });
            return () => cleanups.forEach((fn) => fn());
          }

          // Mobile: a scroll-linked rise and scale for each card.
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { y: 80, scale: 0.92, opacity: 0.3 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                ease: 'none',
                scrollTrigger: { trigger: card, start: 'top 98%', end: 'top 55%', scrub: 0.5 },
              },
            );
          });
          return undefined;
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="paths-heading" className="relative bg-milk/90 py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div data-paths-head className="max-w-3xl">
          <p className="label mb-5">{paths.label}</p>
          <h2 id="paths-heading" className="display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95]">
            {paths.heading}
          </h2>
        </div>

        <ul data-paths-grid className="mt-14 grid gap-6 md:mt-20 md:grid-cols-2 md:gap-8">
          {paths.items.map((path) => {
            const Icon = ICONS[path.icon];
            const headingId = `path-${path.id}-title`;
            return (
              <li key={path.id} data-path-reveal>
                <article
                  aria-labelledby={headingId}
                  className="glow-card flex h-full flex-col rounded-[2rem] border border-ink/10 bg-white p-7 shadow-[0_20px_60px_-30px_rgb(14_14_12/0.35)] transition-[transform,border-color,box-shadow] duration-500 ease-out focus-within:-translate-y-1.5 focus-within:border-ink/40 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-30px_rgb(14_14_12/0.45)] motion-reduce:transform-none md:p-12"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white">
                    <Icon aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
                  </span>
                  <h3 id={headingId} className="display mt-8 text-[clamp(2rem,3.4vw,3rem)] leading-[1.02]">
                    {path.title}
                  </h3>
                  <p className="mt-4 text-xl leading-[1.6]">{path.intro}</p>
                  <ul className="mt-8 space-y-4 border-t border-ink/10 pt-8">
                    {path.benefits.map((benefit) => (
                      <li key={benefit} className="flex gap-4 text-lg leading-[1.6]">
                        <Check aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" strokeWidth={1.8} />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-10">
                    <a href={path.cta.href} className="btn-primary">
                      {path.cta.label}
                      <ArrowRight aria-hidden="true" className="h-5 w-5" />
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
