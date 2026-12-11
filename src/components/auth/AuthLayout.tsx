import { useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { HorseMark } from '../HorseMark';
import { AsciiPanel } from './AsciiPanel';
import { brand } from '../../content';

/** Order used to decide which way the form slides when switching pages. */
const ORDER = ['/login', '/signup', '/forgot-password'];

/** Left-panel image per page. Forgot password shares the login image. */
const PANEL_IMAGES: Record<string, string> = {
  '/login': '/images/login.jpg',
  '/signup': '/images/signup.jpg',
  '/forgot-password': '/images/login.jpg',
};
const ALL_PANEL_IMAGES = [...new Set(Object.values(PANEL_IMAGES))];

/**
 * Layout route for /login, /signup and /forgot-password. It stays mounted
 * while you move between them: the ASCII panel animates once, and only the
 * form content slides when the page changes.
 * Desktop: 50/50 split. Below 1024px the ASCII panel is hidden so the form comes first.
 */
export function AuthLayout() {
  const { pathname } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const prevPath = useRef<string | null>(null);

  useGSAP(
    () => {
      const form = root.current?.querySelector<HTMLElement>('[data-auth-form]');
      if (!form) return;
      const fields = form.querySelectorAll<HTMLElement>('[data-auth-field]');
      const first = prevPath.current === null;
      const from = ORDER.indexOf(prevPath.current ?? '');
      prevPath.current = pathname;

      if (prefersReducedMotion()) {
        gsap.fromTo(form, { opacity: 0 }, { opacity: 1, duration: 0.25 });
        return;
      }

      if (first) {
        // Page load: form elements stagger in.
        gsap.fromTo(
          fields,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.2, ease: EASE.out },
        );
        return;
      }

      // Login ⇄ Sign up ⇄ Reset: only the form content slides and cross-fades.
      const dir = ORDER.indexOf(pathname) >= from ? 1 : -1;
      gsap.fromTo(form, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: EASE.out });
    },
    { scope: root, dependencies: [pathname] },
  );

  return (
    <div ref={root} className="min-h-[100svh] bg-white text-charcoal lg:grid lg:grid-cols-2">
      {/* Left: ASCII art only (desktop). */}
      <aside aria-hidden="true" className="sticky top-0 hidden h-[100svh] lg:block">
        <AsciiPanel images={ALL_PANEL_IMAGES} active={PANEL_IMAGES[pathname] ?? '/images/login.jpg'} />
      </aside>

      {/* Right: logo + form. */}
      <div className="flex min-h-[100svh] flex-col">
        <header className="px-5 pt-6 md:px-10">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full pr-2 font-display text-[1.375rem] font-semibold tracking-[-0.03em]"
          >
            <HorseMark className="h-8 w-8" />
            <span>{brand.name}</span>
            <span className="sr-only">: back to home</span>
          </Link>
        </header>

        <main id="main-content" className="flex flex-1 items-center justify-center overflow-x-clip px-5 py-12 md:px-10">
          <div data-auth-form className="w-full max-w-[27.5rem]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
