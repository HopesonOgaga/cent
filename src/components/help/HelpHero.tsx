import { useRef, type ComponentProps } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { SplitText } from '../../lib/splitText';
import { HelpSearch } from './HelpSearch';

const HEADLINE = 'You have a question? We have the answers.';

export function HelpHero(searchProps: ComponentProps<typeof HelpSearch>) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.from('.split-word', { yPercent: 110, duration: 0.9, stagger: 0.06 })
        .from('[data-hero-fade]', { y: 20, opacity: 0, duration: 0.7, stagger: 0.12 }, '-=0.45')
        .from('[data-hero-image]', { y: 24, opacity: 0, duration: 1 }, 0.2);
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="help-title" className="bg-milk px-6 pb-14 pt-32 md:pb-20 md:pt-40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p data-hero-fade className="label mb-5 text-subtle">
            Help &amp; support
          </p>
          <SplitText
            as="h1"
            id="help-title"
            text={HEADLINE}
            className="font-serif text-[clamp(2.75rem,6vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.01em] text-charcoal outline-none"
          />
          <p data-hero-fade className="mt-6 max-w-xl text-xl leading-relaxed text-subtle md:text-[1.375rem]">
            Find a quick answer, or ask us directly. A real person will reply.
          </p>
          <div className="mt-10">
            <HelpSearch {...searchProps} />
          </div>
        </div>

        <div data-hero-image className="hidden lg:col-span-5 lg:block">
          <div className="mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-t-[999px] rounded-b-3xl bg-ink shadow-[0_30px_60px_-30px_rgb(17_17_17/0.6)]">
            <img src="/images/horse3.jpg" alt="" className="h-full w-full object-cover" loading="eager" />
          </div>
        </div>
      </div>
    </section>
  );
}
