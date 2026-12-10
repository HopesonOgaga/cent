import { useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Phone } from "lucide-react";
import { gsap, useGSAP, EASE, prefersReducedMotion } from "../../lib/gsap";
import { HorseMark } from "../HorseMark";
import { BrandPanel } from "./BrandPanel";
import { brand } from "../../content";

/** Order used to decide which way the form slides when switching pages. */
const ORDER = ["/login", "/signup", "/forgot-password"];

/**
 * Layout route for /login, /signup and /forgot-password. It stays mounted
 * while you move between them, so only the form panel animates and the
 * brand headline swaps with a soft fade.
 */
export function AuthLayout() {
  const { pathname } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const prevPath = useRef<string | null>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const form = root.current?.querySelector<HTMLElement>("[data-auth-form]");
      if (!form) return;
      const fields = form.querySelectorAll<HTMLElement>("[data-auth-field]");
      const first = prevPath.current === null;

      if (reduced) {
        gsap.fromTo(form, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      } else if (first) {
        // Page load: brand panel slides in from the left; fields stagger in.
        gsap.from("[data-brand-desktop]", {
          x: -40,
          opacity: 0,
          duration: 0.8,
          ease: EASE.out,
        });
        gsap.fromTo(
          fields,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            delay: 0.2,
            ease: EASE.out,
          },
        );
      } else {
        // Switching pages: the form panel cross-fades and slides horizontally.
        const from = ORDER.indexOf(prevPath.current ?? "");
        const to = ORDER.indexOf(pathname);
        const dir = to >= from ? 1 : -1;
        gsap.fromTo(
          form,
          { x: 32 * dir, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.45, ease: EASE.out },
        );
        gsap.fromTo(
          fields,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.04,
            delay: 0.05,
            ease: EASE.out,
          },
        );
      }
      prevPath.current = pathname;
    },
    { scope: root, dependencies: [pathname] },
  );

  return (
    <div
      ref={root}
      className="min-h-[100svh] bg-white text-charcoal lg:grid lg:grid-cols-2"
    >
      {/* Form side (right on desktop, everything on mobile) */}
      <div className="flex min-h-[100svh] flex-col lg:order-2">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 md:px-8">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full pr-2 font-display text-[1.375rem] font-semibold tracking-[-0.03em]"
          >
            <HorseMark className="h-8 w-8" />
            <span>{brand.name}</span>
            <span className="sr-only">: back to home</span>
          </Link>
          <a
            href={brand.supportPhoneHref}
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-charcoal"
          >
            <Phone aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
            <span className="hidden sm:inline">? Call us</span>
            <span className="sm:hidden">Call us</span>
            <span className="sr-only">at {brand.supportPhoneDisplay}</span>
          </a>
        </header>

        <div className="lg:hidden">
          <BrandPanel compact />
        </div>

        <main
          id="main-content"
          className="flex flex-1 justify-center px-5 py-10 md:px-8 lg:items-center lg:py-14"
        >
          <div data-auth-form className="w-full max-w-[30rem]">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Brand side (desktop only) */}
      <aside
        data-brand-desktop
        className="sticky top-0 hidden h-[100svh] lg:order-1 lg:block"
      >
        <BrandPanel />
      </aside>
    </div>
  );
}
