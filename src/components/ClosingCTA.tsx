import { useRef } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { SplitText } from '../lib/splitText';
import { brand, closing } from '../content';

export function ClosingCTA() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          if (readConditions(ctx).reduced) return;
          gsap
            .timeline({
              defaults: { ease: EASE.out },
              scrollTrigger: { trigger: root.current, start: 'top 65%' },
            })
            .from('.split-word', { yPercent: 110, duration: 1.3, stagger: 0.1 })
            .from('[data-closing-fade]', { opacity: 0, y: 24, duration: 1, stagger: 0.15 }, 0.6);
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
      id="get-started"
      aria-labelledby="closing-heading"
      className="relative bg-gradient-to-b from-ink to-brown pb-48 pt-36 md:pb-56 md:pt-48"
    >
      <div className="mx-auto max-w-6xl px-6 text-center md:px-10">
        <SplitText
          as="h2"
          id="closing-heading"
          text={closing.heading}
          className="font-display text-[clamp(3.25rem,10vw,9rem)] font-medium leading-[0.92]"
        />
        <p data-closing-fade className="mx-auto mt-8 max-w-[44ch] text-xl leading-[1.6] md:text-2xl">
          {closing.support}
        </p>

        <div data-closing-fade className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
          <a href={closing.primaryCta.href} className="btn-primary min-h-[64px] px-10 text-xl">
            {closing.primaryCta.label}
            <ArrowRight aria-hidden="true" className="h-6 w-6" />
          </a>
          <a href={brand.supportPhoneHref} className="btn-text text-xl">
            <Phone aria-hidden="true" className="h-6 w-6" />
            <span>
              {closing.secondaryLabel}
              <span className="ml-2 whitespace-nowrap">{brand.supportPhoneDisplay}</span>
            </span>
          </a>
        </div>

        <p data-closing-fade className="mt-6 text-lg leading-[1.6]">
          {brand.supportHours}
        </p>
      </div>
    </section>
  );
}
