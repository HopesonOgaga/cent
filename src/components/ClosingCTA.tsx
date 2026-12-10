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
            .from('.split-line', { yPercent: 110, duration: 1.3, stagger: 0.14, ease: EASE.expo })
            .from('[data-closing-fade]', { opacity: 0, y: 24, duration: 1, stagger: 0.12 }, 0.5);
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
      id="pricing"
      aria-labelledby="closing-heading"
      className="relative overflow-hidden border-t border-ink/10 bg-milk/80 py-32 md:py-48"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 text-center md:px-10">
        <p data-closing-fade className="label mb-6">
          {closing.label}
        </p>
        <SplitText
          as="h2"
          id="closing-heading"
          by="lines"
          text={closing.heading}
          className="display text-[clamp(3.25rem,10vw,9.5rem)] leading-[0.92]"
        />
        <p data-closing-fade className="mx-auto mt-8 max-w-[42ch] text-xl leading-[1.6] md:text-2xl">
          {closing.support}
        </p>
        <p data-closing-fade className="mt-5 font-mono text-sm uppercase tracking-[0.14em]">
          {closing.pricingNote}
        </p>
        <p data-closing-fade className="mx-auto mt-6 max-w-[46ch] text-lg leading-[1.6]">
          {closing.riskNote}
        </p>

        <div
          id="get-started"
          data-closing-fade
          className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10"
        >
          <a href={closing.primaryCta.href} className="btn-primary min-h-16 px-10 text-xl">
            {closing.primaryCta.label}
            <ArrowRight aria-hidden="true" className="h-6 w-6" />
          </a>
          <a href={brand.supportPhoneHref} className="btn-text text-xl">
            <Phone aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
            <span>
              {closing.secondaryLabel}
              <span className="ml-2 whitespace-nowrap font-mono">{brand.supportPhoneDisplay}</span>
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
