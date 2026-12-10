import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, EASE, prefersReducedMotion } from '../../lib/gsap';
import type { FaqCategory, FaqItem } from '../../data/faq';
import { Collapsible } from './Collapsible';
import { CategoryIcon } from './CategoryIcon';

export interface FaqGroup {
  category: FaqCategory;
  items: FaqItem[];
}

interface FaqAccordionProps {
  groups: FaqGroup[];
  /** The active category title, when filtered to one. */
  activeTitle: string | null;
  query: string;
  onShowAll: () => void;
  onClearSearch: () => void;
  onAskDirectly: () => void;
}

// ── "Was this helpful?" (stored on this device for now) ──────────────────
type Vote = 'yes' | 'no';
const FEEDBACK_KEY = 'steadfast.faq-feedback';

function readVotes(): Record<string, Vote> {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, Vote>) : {};
  } catch {
    return {};
  }
}

function FaqFeedback({ itemId, onAskDirectly }: { itemId: string; onAskDirectly: () => void }) {
  const [vote, setVote] = useState<Vote | undefined>(() => readVotes()[itemId]);

  const cast = (value: Vote): void => {
    setVote(value);
    try {
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify({ ...readVotes(), [itemId]: value }));
    } catch {
      /* storage full or blocked: the thank-you still shows */
    }
  };

  const choice = (value: Vote, label: string) => (
    <button
      type="button"
      onClick={() => cast(value)}
      aria-pressed={vote === value}
      className={`inline-flex min-h-12 min-w-20 items-center justify-center rounded-full border-2 px-5 text-lg font-bold transition-colors duration-200 ${
        vote === value ? 'border-accent bg-accent text-white' : 'border-line bg-white text-charcoal hover:border-charcoal'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <p className="mr-1 text-lg text-charcoal" id={`${itemId}-helpful`}>
        Was this helpful?
      </p>
      <div role="group" aria-labelledby={`${itemId}-helpful`} className="flex gap-2">
        {choice('yes', 'Yes')}
        {choice('no', 'No')}
      </div>
      <p aria-live="polite" className="w-full text-lg text-subtle empty:hidden">
        {vote === 'yes' && 'Thank you for telling us.'}
        {vote === 'no' && (
          <>
            Sorry it didn't help.{' '}
            <button
              type="button"
              onClick={onAskDirectly}
              className="inline-flex min-h-12 items-center font-bold text-charcoal underline decoration-2 underline-offset-4"
            >
              Ask us directly
            </button>
          </>
        )}
      </p>
    </div>
  );
}

// ── One question ─────────────────────────────────────────────────────────
function Answer({ text }: { text: string }) {
  return (
    <>
      {text.split('\n\n').map((block, i) => {
        const lines = block.split('\n');
        if (lines.every((l) => l.startsWith('• '))) {
          return (
            <ul key={i} className="mt-4 list-disc space-y-2 pl-6 first:mt-0">
              {lines.map((l) => (
                <li key={l}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="mt-4 first:mt-0">
            {block}
          </p>
        );
      })}
    </>
  );
}

function FaqRow({ item, onAskDirectly }: { item: FaqItem; onAskDirectly: () => void }) {
  const [open, setOpen] = useState(false);
  const baseId = useId();
  const buttonId = `${baseId}-q`;
  const panelId = `${baseId}-a`;

  return (
    <li className="border-b border-line last:border-b-0">
      <h4>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left text-xl font-bold text-charcoal transition-colors duration-200 hover:text-accent"
        >
          <span>{item.question}</span>
          {/* Plus that turns into a minus: the vertical bar rotates flat. */}
          <span
            aria-hidden="true"
            className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
              open ? 'border-accent bg-accent text-white' : 'border-line text-charcoal'
            }`}
          >
            <span className="absolute h-0.5 w-4 rounded-full bg-current" />
            <span
              className={`absolute h-4 w-0.5 rounded-full bg-current transition-transform duration-300 ease-out motion-reduce:transition-none ${
                open ? 'rotate-90' : 'rotate-0'
              }`}
            />
          </span>
        </button>
      </h4>
      <Collapsible open={open} id={panelId} role="region" aria-labelledby={buttonId}>
        <div className="pb-7 pr-2 text-lg leading-relaxed text-charcoal md:pr-16 md:text-xl">
          <Answer text={item.answer} />
          <FaqFeedback itemId={item.id} onAskDirectly={onAskDirectly} />
        </div>
      </Collapsible>
    </li>
  );
}

// ── The list ─────────────────────────────────────────────────────────────
export function FaqAccordion({ groups, activeTitle, query, onShowAll, onClearSearch, onAskDirectly }: FaqAccordionProps) {
  const root = useRef<HTMLElement>(null);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const filterKey = `${activeTitle ?? ''}|${query}`;
  const firstFilter = useRef(filterKey);

  // Groups rise in as they scroll into view (first visit only).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const groupEls = gsap.utils.toArray<HTMLElement>('[data-faq-group]');
      groupEls.forEach((el) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: EASE.out,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    },
    { scope: root },
  );

  // Once the reader filters or searches, show everything straight away and
  // re-measure (the page height changed), so nothing waits on a trigger.
  useEffect(() => {
    if (filterKey === firstFilter.current) return;
    firstFilter.current = '';
    const groupEls = root.current?.querySelectorAll('[data-faq-group]');
    if (groupEls) gsap.set(groupEls, { opacity: 1, y: 0 });
    ScrollTrigger.refresh();
  }, [filterKey]);

  return (
    <section
      ref={root}
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-28 bg-milk px-6 py-20 outline-none md:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <h2 id="faq-title" className="font-serif text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight text-charcoal">
          Common questions
        </h2>

        {(activeTitle || query) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg text-charcoal">
            <p>
              {query ? (
                <>
                  {total} {total === 1 ? 'answer' : 'answers'} for <strong className="break-words">'{query}'</strong>
                </>
              ) : (
                <>
                  Showing: <strong>{activeTitle}</strong>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={query ? onClearSearch : onShowAll}
              className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4"
            >
              {query ? 'Clear search' : 'Show all questions'}
            </button>
          </div>
        )}

        {total === 0 ? (
          <div className="mt-10 rounded-3xl border-2 border-line bg-white p-8 text-center">
            <p className="text-[1.375rem] font-bold text-charcoal">No answers found — ask us directly below.</p>
            <p className="mt-2 text-lg text-subtle">Try fewer or different words, or send us your question. A real person will reply.</p>
            <button
              type="button"
              onClick={onAskDirectly}
              className="mt-6 inline-flex min-h-14 items-center gap-2 rounded-2xl bg-accent px-8 text-lg font-bold text-white hover:bg-accent/90"
            >
              Ask us directly
              <ArrowDown aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {groups.map(({ category, items }) => (
              <section
                key={category.id}
                data-faq-group
                aria-labelledby={`faq-group-${category.id}`}
                className="rounded-3xl bg-white px-6 pt-6 shadow-[0_20px_50px_-36px_rgb(17_17_17/0.4)] md:px-8 md:pt-8"
              >
                <h3 id={`faq-group-${category.id}`} className="flex items-center gap-3 text-lg font-bold uppercase tracking-[0.08em] text-subtle">
                  <CategoryIcon name={category.icon} className="h-5 w-5" />
                  {category.title}
                </h3>
                <ul className="mt-2">
                  {items.map((item) => (
                    <FaqRow key={item.id} item={item} onAskDirectly={onAskDirectly} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
