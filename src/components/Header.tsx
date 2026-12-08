import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, EASE, prefersReducedMotion } from '../lib/gsap';
import { lockScroll, scrollToTarget } from '../lib/scrollStore';
import { HorseMark } from './HorseMark';
import { brand, nav } from '../content';

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

/** In-page links scroll smoothly through Lenis and move focus to the target. */
function useAnchorScroll(onNavigate?: () => void) {
  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const href = event.currentTarget.getAttribute('href');
      if (!href?.startsWith('#') || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      onNavigate?.();
      scrollToTarget(target);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      history.replaceState(null, '', href);
    },
    [onNavigate],
  );
}

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);

  const closeMenu = useCallback(() => setOpen(false), []);
  const onAnchor = useAnchorScroll();
  const onMenuAnchor = useAnchorScroll(closeMenu);

  useGSAP(
    () => {
      const header = headerRef.current;
      const pill = pillRef.current;
      const menu = menuRef.current;
      if (!header || !pill || !menu) return;
      const reduced = prefersReducedMotion();

      // 1. Hide on scroll down, reveal on scroll up.
      const show = gsap.quickTo(header, 'yPercent', { duration: reduced ? 0 : 0.6, ease: EASE.out });
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (openRef.current) return;
          const hide = self.direction === 1 && self.scroll() > 160;
          show(hide ? -160 : 0);
        },
      });

      // 2. After the hero: slightly smaller and more opaque.
      const hero = document.getElementById('hero');
      if (hero) {
        ScrollTrigger.create({
          trigger: hero,
          start: 'bottom top+=120',
          endTrigger: document.documentElement,
          end: 'bottom bottom',
          toggleClass: { targets: pill, className: 'is-compact' },
        });
      }

      // 3. Active-section dot under the nav links.
      const navEl = navRef.current;
      const dot = dotRef.current;
      if (navEl && dot) {
        let activeTarget: string | null = null;
        const moveTo = (target: string | null): void => {
          activeTarget = target;
          const links = navEl.querySelectorAll<HTMLAnchorElement>('[data-nav-link]');
          let current: HTMLAnchorElement | null = null;
          links.forEach((link) => {
            const match = link.dataset.navLink === target;
            if (match) {
              current = link;
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
          const link = current as HTMLAnchorElement | null;
          if (!link) {
            gsap.to(dot, { autoAlpha: 0, duration: 0.3 });
            return;
          }
          gsap.to(dot, {
            x: link.offsetLeft + link.offsetWidth / 2 - 3,
            autoAlpha: 1,
            duration: reduced ? 0 : 0.6,
            ease: EASE.out,
          });
        };

        nav.links.forEach(({ target }) => {
          const section = document.getElementById(target);
          if (!section) return;
          ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            refreshPriority: -1, // measure after the pinned sections above it
            onToggle: (self) => {
              if (self.isActive) moveTo(target);
              else if (activeTarget === target) moveTo(null);
            },
          });
        });
      }

      // 4. Mobile menu: clip reveal plus staggered mask slide-up links.
      gsap.set(menu, { autoAlpha: 0 });
      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.expo } });
      if (reduced) {
        tl.to(menu, { autoAlpha: 1, duration: 0.2 });
      } else {
        tl.set(menu, { autoAlpha: 1 })
          .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 })
          .fromTo(menu.querySelectorAll('[data-menu-link]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06 }, 0.2)
          .fromTo(menu.querySelectorAll('[data-menu-fade]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.45);
      }
      menuTl.current = tl;
    },
    { scope: headerRef },
  );

  // Open / close side effects: animation, scroll lock, focus.
  useEffect(() => {
    openRef.current = open;
    const tl = menuTl.current;
    if (!tl) return;
    if (open) {
      gsap.set(headerRef.current, { yPercent: 0 });
      tl.timeScale(1).play();
      lockScroll(true);
      // Wait one tick: the timeline makes the menu visible on its first frame.
      const focusFirst = gsap.delayedCall(0.05, () => {
        menuRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
      });
      return () => {
        focusFirst.kill();
      };
    } else if (tl.progress() > 0) {
      tl.timeScale(1.6).reverse();
      lockScroll(false);
      toggleRef.current?.focus();
    }
  }, [open]);

  // Escape closes; Tab is trapped within the toggle and the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const menu = menuRef.current;
      const toggle = toggleRef.current;
      if (!menu || !toggle) return;
      const items = [toggle, ...Array.from(menu.querySelectorAll<HTMLElement>(FOCUSABLE))];
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Close the menu if the viewport grows to desktop.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = (): void => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => {
      query.removeEventListener('change', onChange);
      lockScroll(false);
    };
  }, []);

  return (
    <>
      <a
        href="#main-content"
        onClick={onAnchor}
        className="sr-only z-[100] rounded-full bg-ink px-6 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {nav.skip}
      </a>

      <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-3 md:px-6">
        <div
          ref={pillRef}
          className="group pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full border border-ink/10 bg-milk/70 py-1.5 pl-3 pr-1.5 shadow-[0_8px_32px_-12px_rgb(14_14_12/0.3)] backdrop-blur-xl transition-[max-width,background-color,padding] duration-500 ease-out md:pl-5 [&.is-compact]:max-w-5xl [&.is-compact]:bg-milk/90 md:[&.is-compact]:py-1"
        >
          <a
            href="#top"
            onClick={onAnchor}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full pr-2 font-display text-[1.375rem] font-semibold tracking-[-0.03em]"
          >
            <HorseMark className="h-8 w-8" />
            <span>{brand.name}</span>
          </a>

          <nav ref={navRef} aria-label="Main" className="relative hidden lg:block">
            <ul className="flex items-center">
              {nav.links.map((link) => (
                <li key={link.target}>
                  <a
                    href={`#${link.target}`}
                    data-nav-link={link.target}
                    onClick={onAnchor}
                    className="inline-flex min-h-12 items-center rounded-full px-4 text-lg transition-colors duration-300 hover:bg-ink/5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <span
              ref={dotRef}
              aria-hidden="true"
              className="invisible absolute bottom-0.5 left-0 h-1.5 w-1.5 rounded-full bg-ink opacity-0"
            />
          </nav>

          <div className="ml-auto hidden items-center gap-1 md:flex lg:ml-0">
            <a
              href={nav.login.href}
              className="inline-flex min-h-12 items-center rounded-full px-4 text-lg font-bold transition-colors duration-300 hover:bg-ink/5"
            >
              {nav.login.label}
            </a>
            <a href={nav.cta.href} onClick={onAnchor} className="btn-primary min-h-12 px-6 text-base">
              {nav.cta.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white lg:hidden"
          >
            <span className="sr-only">{open ? nav.menuClose : nav.menuOpen}</span>
            <span
              aria-hidden="true"
              className={`absolute h-0.5 w-5 rounded-full bg-white transition-transform duration-500 ease-out motion-reduce:transition-none ${
                open ? 'translate-y-0 rotate-45' : '-translate-y-[4px]'
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-0.5 w-5 rounded-full bg-white transition-transform duration-500 ease-out motion-reduce:transition-none ${
                open ? 'translate-y-0 -rotate-45' : 'translate-y-[4px]'
              }`}
            />
          </button>
        </div>

      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        inert={!open}
        className="invisible fixed inset-0 z-40 flex flex-col overflow-y-auto bg-milk px-6 pb-10 pt-32 lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {nav.links.map((link) => (
              <li key={link.target} className="overflow-hidden">
                <a
                  data-menu-link
                  href={`#${link.target}`}
                  onClick={onMenuAnchor}
                  className="display inline-flex min-h-16 items-center text-[clamp(2.5rem,12vw,3.75rem)] leading-none"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="overflow-hidden">
              <a data-menu-link href={nav.login.href} className="display inline-flex min-h-16 items-center text-[clamp(2.5rem,12vw,3.75rem)] leading-none">
                {nav.login.label}
              </a>
            </li>
          </ul>
        </nav>

        <div className="mt-auto space-y-6 pt-12">
          <div data-menu-fade className="border-t border-ink/15 pt-6">
            <p className="text-lg">{nav.menuHelp}</p>
            <a href={brand.supportPhoneHref} className="mt-1 inline-flex min-h-12 items-center gap-3 font-mono text-2xl">
              <Phone aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
              {brand.supportPhoneDisplay}
            </a>
            <p className="text-lg">{brand.supportHours}</p>
          </div>
          <a data-menu-fade href={nav.cta.href} onClick={onMenuAnchor} className="btn-primary w-full">
            {nav.cta.label}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
      </div>
    </>
  );
}
