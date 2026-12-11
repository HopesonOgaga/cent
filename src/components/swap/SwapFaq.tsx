import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../../lib/gsap';
import { swapFaq } from '../../data/swap';

/**
 * Swap FAQ, in the same style as the landing-page FAQ: height animates with a
 * CSS grid-rows transition, the + turns into ×, closed answers are `inert`.
 */
export function SwapFaq() {
  const root = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          if (readConditions(ctx).reduced) return;
          gsap.from('[data-swap-faq-item]', {
            opacity: 0,
            y: 24,
            duration: 0.8,
            stagger: 0.07,
            ease: EASE.out,
            scrollTrigger: { trigger: '[data-swap-faq-list]', start: 'top 85%' },
          });
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="swap-faq-heading" className="mx-auto w-full max-w-[640px] px-5 py-24 md:py-32">
      <h2
        id="swap-faq-heading"
        className="display text-center text-[clamp(2rem,4vw,3rem)] leading-[1.02]"
      >
        Frequently Asked Questions
      </h2>

      <ul data-swap-faq-list className="mt-12 border-t border-ink/15">
        {swapFaq.map((item) => {
          const open = openId === item.id;
          const buttonId = `swap-faq-${item.id}-button`;
          const panelId = `swap-faq-${item.id}-panel`;
          return (
            <li key={item.id} data-swap-faq-item className="border-b border-ink/15">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex min-h-20 w-full items-center justify-between gap-6 py-5 text-left font-display text-[clamp(1.25rem,2.2vw,1.5rem)] font-semibold leading-tight tracking-[-0.02em]"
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
    </section>
  );
}
