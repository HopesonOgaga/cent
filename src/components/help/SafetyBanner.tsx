import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';

/** Always visible. Links to the Security & scams answers. */
export function SafetyBanner({ onShowScams }: { onShowScams: () => void }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(root.current, { y: 20, opacity: 0, duration: 0.7, delay: 1, ease: EASE.out });
    },
    { scope: root },
  );

  // A real link (works in a new tab), handled in-page on a plain click.
  const onClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onShowScams();
  };

  return (
    <section ref={root} aria-labelledby="safety-title" className="px-6">
      <div className="mx-auto -mt-2 flex max-w-6xl flex-col gap-5 rounded-3xl border-2 border-accent/15 bg-white p-6 shadow-[0_20px_50px_-30px_rgb(17_17_17/0.4)] sm:flex-row sm:items-start md:p-8">
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-white">
          <ShieldCheck aria-hidden="true" className="h-7 w-7" strokeWidth={1.8} />
        </span>
        <div className="flex-1">
          <h2 id="safety-title" className="text-[1.375rem] font-bold text-charcoal">
            Keep your crypto safe
          </h2>
          <p className="mt-2 text-xl leading-relaxed text-charcoal">
            We will <strong>never</strong> ask for your recovery phrase (seed phrase), password, or 2FA codes — not by
            phone, email, or chat. <strong>Anyone who asks is a scammer.</strong>
          </p>
          <Link
            to={{ pathname: '/help', search: '?category=security-scams' }}
            preventScrollReset
            onClick={onClick}
            className="mt-3 inline-flex min-h-12 items-center gap-2 text-lg font-bold text-charcoal underline decoration-2 underline-offset-4"
          >
            How to spot a scam
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
