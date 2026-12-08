import { useRef, useState, type FormEvent, type JSX } from 'react';
import { ArrowRight, ArrowUp, Phone, Smartphone } from 'lucide-react';
import { gsap, useGSAP, MEDIA, EASE, readConditions, byBreakpoint } from '../lib/gsap';
import { scrollToTarget } from '../lib/scrollStore';
import { useNightChapter } from '../hooks/useNightChapter';
import { HorseMark } from './HorseMark';
import { brand, footer, type SocialIcon } from '../content';

/* lucide-react v1 has no brand logos, so these are minimal inline marks. */
const SOCIAL_ICONS: Record<SocialIcon, () => JSX.Element> = {
  facebook: () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  ),
  instagram: () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  youtube: () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  ),
  linkedin: () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M6.9 8.8H3.6V20h3.3V8.8ZM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-1.6-4.9-4.2-4.9-1.6 0-2.6.9-3 1.6V8.8H9.9V20h3.3v-5.6c0-1.5.5-2.8 2.1-2.8s2 1.4 2 2.9V20h3.1v-6.4Z" />
    </svg>
  ),
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'invalid' | 'done'>('idle');
  useNightChapter(root, 'footer', { exit: false });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          if (c.reduced) return;

          gsap.from('[data-footer-fade]', {
            opacity: 0,
            y: 30,
            duration: 1,
            stagger: 0.1,
            ease: EASE.out,
            scrollTrigger: { trigger: root.current, start: 'top 75%' },
          });

          // Giant wordmark: letters slide up out of their masks, with a subtle parallax.
          gsap.from('[data-wordmark-char]', {
            yPercent: 110,
            duration: 1.4,
            stagger: 0.06,
            ease: EASE.expo,
            scrollTrigger: { trigger: '[data-wordmark]', start: 'top 92%' },
          });
          gsap.fromTo(
            '[data-wordmark]',
            { yPercent: byBreakpoint(c, 18, 10) },
            {
              yPercent: 0,
              ease: 'none',
              scrollTrigger: { trigger: '[data-wordmark]', start: 'top bottom', end: 'bottom bottom', scrub: true },
            },
          );
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setStatus(EMAIL_PATTERN.test(email.trim()) ? 'done' : 'invalid');
  };

  const backToTop = (): void => {
    scrollToTarget(0);
    document.getElementById('top')?.focus({ preventScroll: true });
  };

  const year = new Date().getFullYear();

  return (
    <footer ref={root} aria-labelledby="footer-heading" className="on-dark relative z-10 overflow-hidden bg-ink text-milk">
      <h2 id="footer-heading" className="sr-only">
        {brand.name}: site links and newsletter
      </h2>

      <div className="mx-auto max-w-7xl px-5 pt-24 md:px-10 md:pt-32">
        {/* Newsletter */}
        <div data-footer-fade className="grid gap-8 border-b border-milk/15 pb-16 md:grid-cols-2 md:items-end">
          <div>
            <p className="display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">{footer.newsletterHeading}</p>
            <p className="mt-4 max-w-[44ch] text-lg leading-[1.6]">{footer.newsletterIntro}</p>
          </div>
          <form onSubmit={onSubmit} noValidate className="w-full">
            <label htmlFor="footer-email" className="mb-3 block text-lg font-bold">
              {footer.emailLabel}
            </label>
            <div className="flex flex-col gap-3 rounded-[1.75rem] border border-milk/25 bg-milk/[0.06] p-2 sm:flex-row sm:rounded-full">
              <input
                id="footer-email"
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                aria-invalid={status === 'invalid'}
                aria-describedby="footer-email-status"
                className="min-h-14 flex-1 rounded-full bg-transparent px-5 text-xl text-milk placeholder:text-milk/60 focus-visible:outline-milk"
                placeholder="name@example.com"
              />
              <button
                type="submit"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-milk px-7 text-lg font-bold text-ink transition-colors duration-300 hover:bg-white"
              >
                {footer.submitLabel}
                <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <p id="footer-email-status" aria-live="polite" className="mt-3 min-h-[1.6em] text-lg">
              {status === 'done' ? footer.thanks : status === 'invalid' ? footer.invalid : ''}
            </p>
          </form>
        </div>

        {/* Links, contact, apps */}
        <div className="grid gap-12 py-16 md:grid-cols-[1.2fr_2fr] md:gap-16">
          <div data-footer-fade>
            <a href="#top" className="inline-flex min-h-12 items-center gap-3 font-display text-2xl font-semibold tracking-[-0.03em]">
              <HorseMark className="h-9 w-9" />
              {brand.name}
            </a>
            <p className="mt-6 text-lg">Questions? Call a real person:</p>
            <a href={brand.supportPhoneHref} className="mt-1 inline-flex min-h-12 items-center gap-3 font-mono text-2xl">
              <Phone aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
              {brand.supportPhoneDisplay}
            </a>
            <p className="text-lg">{brand.supportHours}</p>

            <ul className="mt-8 flex gap-2" aria-label="Social media">
              {footer.socials.map((social) => {
                const Icon = SOCIAL_ICONS[social.icon];
                return (
                  <li key={social.icon}>
                    <a
                      href={social.href}
                      aria-label={social.label}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-milk/25 transition-colors duration-300 hover:bg-milk hover:text-ink"
                    >
                      <Icon />
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              {footer.stores.map((store) => (
                <a
                  key={store.store}
                  href={store.href}
                  className="inline-flex min-h-14 items-center gap-3 rounded-2xl border border-milk/25 px-4 py-2 transition-colors duration-300 hover:bg-milk hover:text-ink"
                >
                  <Smartphone aria-hidden="true" className="h-6 w-6" strokeWidth={1.5} />
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm">{store.label}</span>
                    <span className="font-display text-lg font-semibold">{store.store}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          <nav data-footer-fade aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {footer.columns.map((column) => (
              <div key={column.title}>
                <h3 className="label mb-4">{column.title}</h3>
                <ul className="space-y-1">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="inline-flex min-h-12 items-center text-lg underline decoration-transparent underline-offset-4 transition-colors duration-300 hover:decoration-milk"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Giant wordmark */}
      <div data-wordmark aria-hidden="true" className="select-none px-3 md:px-6">
        <p className="display flex justify-center whitespace-nowrap text-[23vw] leading-[0.8] tracking-[-0.06em]">
          {Array.from(brand.name).map((char, i) => (
            <span key={`${char}-${i}`} className="inline-block pb-[0.06em] [clip-path:inset(-20%_-30%_0_-30%)]">
              <span data-wordmark-char className="inline-block">
                {char}
              </span>
            </span>
          ))}
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 pt-8 md:px-10">
        <div className="flex flex-col gap-6 border-t border-milk/15 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="text-lg">
            © {year} {brand.name}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={backToTop}
            className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border border-milk/25 px-5 text-lg font-bold transition-colors duration-300 hover:bg-milk hover:text-ink md:self-auto"
          >
            <ArrowUp aria-hidden="true" className="h-5 w-5" />
            {footer.backToTop}
          </button>
        </div>
        <p className="mt-6 max-w-[80ch] text-base leading-[1.6]">{footer.disclaimer}</p>
      </div>
    </footer>
  );
}
