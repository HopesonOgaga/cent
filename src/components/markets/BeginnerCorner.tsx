import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, ShieldCheck } from 'lucide-react';
import { learnCards } from '../../data/marketGlossary';

/** Three "Learn" cards that open a short plain-English answer, plus a calm risk note. */
export function BeginnerCorner() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section aria-labelledby="learn-heading">
      <h2 id="learn-heading" className="font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-semibold leading-[1.05]">
        New to crypto?
      </h2>
      <p className="mt-3 text-xl text-subtle">Three short answers to start with.</p>

      <ul className="mt-8 grid items-start gap-4 md:grid-cols-3">
        {learnCards.map((card) => {
          const open = openId === card.id;
          const buttonId = `learn-${card.id}-button`;
          const panelId = `learn-${card.id}-panel`;
          return (
            <li key={card.id} className="rounded-3xl border border-line bg-white">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : card.id)}
                  className="flex min-h-20 w-full items-center gap-3 p-5 text-left font-display text-xl font-semibold tracking-[-0.02em]"
                >
                  <BookOpen aria-hidden="true" className="h-6 w-6 shrink-0 text-subtle" strokeWidth={1.8} />
                  <span className="flex-1">{card.title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                  />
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
                  <div className="px-5 pb-5">
                    <p className="text-lg leading-[1.6]">{card.body}</p>
                    <Link
                      to="/help"
                      className="mt-3 inline-flex min-h-12 items-center text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal"
                    >
                      More answers in Help
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 flex gap-3 rounded-3xl bg-milk p-5 text-lg">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-accent" strokeWidth={1.8} />
        Crypto prices can go up and down quickly. Only invest what you're comfortable with.
      </p>
    </section>
  );
}
