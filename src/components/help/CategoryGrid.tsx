import { useRef } from 'react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import type { FaqCategory } from '../../data/faq';
import { CategoryIcon } from './CategoryIcon';

interface CategoryGridProps {
  categories: FaqCategory[];
  active: string | null;
  /** null = show every category. */
  onSelect: (id: string | null) => void;
}

export function CategoryGrid({ categories, active, onSelect }: CategoryGridProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-cat-card]', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: EASE.out,
        scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="topics" aria-labelledby="topics-title" className="scroll-mt-28 px-6 py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="topics-title" className="font-serif text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight text-charcoal">
              Browse by topic
            </h2>
            <p className="mt-2 text-xl text-subtle">Choose a topic to see the most common questions about it.</p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(null)}
            aria-pressed={active === null}
            className={`inline-flex min-h-12 items-center rounded-full border-2 px-6 text-lg font-bold transition-colors duration-200 ${
              active === null ? 'border-accent bg-accent text-white' : 'border-line bg-white text-charcoal hover:border-charcoal'
            }`}
          >
            All topics
          </button>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const selected = c.id === active;
            return (
              <li key={c.id} data-cat-card>
                <button
                  type="button"
                  onClick={() => onSelect(c.id)}
                  aria-pressed={selected}
                  className={`group flex h-full min-h-44 w-full flex-col items-start gap-4 rounded-3xl border-2 p-6 text-left transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                    selected
                      ? 'border-accent bg-milk shadow-[0_18px_40px_-26px_rgb(31_21_12/0.6)]'
                      : 'border-line bg-white hover:border-subtle/50 hover:shadow-[0_18px_40px_-28px_rgb(17_17_17/0.35)]'
                  }`}
                >
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-300 ${
                      selected ? 'bg-accent text-white' : 'bg-milk text-charcoal'
                    }`}
                  >
                    <CategoryIcon name={c.icon} className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-xl font-bold text-charcoal">{c.title}</span>
                    <span className="mt-1 block text-lg leading-snug text-subtle">{c.description}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
