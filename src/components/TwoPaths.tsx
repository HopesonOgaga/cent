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
          if (readConditions(ctx).reduced) return;
          gsap.from('[data-paths-head] > *', {
            opacity: 0,
            y: 30,
            duration: 1.1,
            stagger: 0.12,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-paths-head]', start: 'top 80%' },
          });
          // Animate a wrapper, so the card's own CSS hover lift is never overridden.
          gsap.from('[data-path-reveal]', {
            opacity: 0,
            y: 50,
            duration: 1.2,
            stagger: 0.18,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-paths-grid]', start: 'top 80%' },
          });
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="paths-heading" className="relative bg-ink py-32 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div data-paths-head className="max-w-3xl">
          <p className="eyebrow mb-5">{paths.label}</p>
          <h2 id="paths-heading" className="font-display text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95]">
            {paths.heading}
          </h2>
        </div>

        <ul data-paths-grid className="mt-16 grid gap-8 md:grid-cols-2">
          {paths.items.map((path) => {
            const Icon = ICONS[path.icon];
            const headingId = `path-${path.id}-title`;
            return (
              <li key={path.id} data-path-reveal>
                <article
                  aria-labelledby={headingId}
                  className="flex h-full flex-col rounded-[2rem] border border-cream/25 bg-brown p-8 transition-[transform,border-color] duration-500 ease-out focus-within:-translate-y-1.5 focus-within:border-cream hover:-translate-y-1.5 hover:border-cream motion-reduce:transform-none md:p-12"
                >
                  <Icon aria-hidden="true" className="h-10 w-10" strokeWidth={1.4} />
                  <h3 id={headingId} className="mt-8 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.05]">
                    {path.title}
                  </h3>
                  <p className="mt-4 text-xl leading-[1.6]">{path.intro}</p>
                  <ul className="mt-8 space-y-4 border-t border-cream/20 pt-8">
                    {path.benefits.map((benefit) => (
                      <li key={benefit} className="flex gap-4 text-lg leading-[1.6]">
                        <Check aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" strokeWidth={1.8} />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-10">
                    <a href={path.cta.href} className="btn-outline">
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
