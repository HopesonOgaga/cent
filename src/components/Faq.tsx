import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { faq } from '../content';

/**
 * Plain-answer accordion. Height animates with a CSS grid-rows transition
 * (no measuring, no layout jumps). Closed answers are `inert`, so they are
 * skipped by keyboard and screen readers until opened.
 */
export function Faq() {
  const root = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(faq.items[0]?.id ?? null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          if (readConditions(ctx).reduced) return;
          gsap.from('[data-faq-head] > *', {
            opacity: 0,
            y: 30,
            duration: 1.1,
            stagger: 0.12,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-faq-head]', start: 'top 80%' },
          });
          gsap.from('[data-faq-item]', {
            opacity: 0,
            y: 30,
            duration: 0.9,
            stagger: 0.08,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-faq-list]', start: 'top 85%' },
          });
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="help" aria-labelledby="faq-heading" className="relative py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-10">
        <div data-faq-head className="md:sticky md:top-32 md:self-start">
          <p className="label mb-5">{faq.label}</p>
          <h2 id="faq-heading" className="display text-[clamp(2.5rem,5.5vw,5rem)] leading-[0.98]">
            {faq.heading}
          </h2>
        </div>

        <ul data-faq-list className="border-t border-ink/15">
          {faq.items.map((item) => {
            const open = openId === item.id;
            const buttonId = `faq-${item.id}-button`;
            const panelId = `faq-${item.id}-panel`;
            return (
              <li key={item.id} data-faq-item className="border-b border-ink/15">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex min-h-20 w-full items-center justify-between gap-6 py-5 text-left font-display text-[clamp(1.375rem,2.4vw,1.875rem)] font-semibold leading-tight tracking-[-0.02em]"
                  >
                    {item.question}
                    <span
                      aria-hidden="true"
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/20 transition-[transform,background-color,color] duration-500 ease-out motion-reduce:transition-none ${
                        open ? 'rotate-45 bg-ink text-white' : ''
                      }`}
                    >
                      <Plus className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  inert={!open}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                    open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[60ch] pb-7 pr-14 text-xl leading-[1.6]">{item.answer}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
