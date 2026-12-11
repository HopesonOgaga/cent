import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Globe, LogOut, UserRound } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, EASE, prefersReducedMotion } from '../lib/gsap';
import { useAuth } from '../hooks/useAuth';
import { HorseMark } from './HorseMark';
import { SegmentedToggle } from './header/SegmentedToggle';
import { MegaMenu } from './header/MegaMenu';
import { MobileNav } from './header/MobileNav';
import { brand, nav } from '../content';

const CTA_PILL =
  'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-charcoal px-6 text-lg font-bold text-white transition-[background-color,transform] duration-300 hover:bg-charcoal/85 active:scale-[0.98]';
const TEXT_LINK =
  'inline-flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-lg font-bold text-charcoal transition-colors duration-300 hover:bg-milk';

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pinned = useRef(false);
  useEffect(() => {
    pinned.current = drawerOpen || menuOpen;
  }, [drawerOpen, menuOpen]);

  // Close the drawer on route change (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return;
      const reduced = prefersReducedMotion();
      const show = gsap.quickTo(header, 'yPercent', { duration: reduced ? 0 : 0.5, ease: EASE.out });

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const y = self.scroll();
          // Subtle shadow once the page has scrolled.
          header.classList.toggle('is-scrolled', y > 10);
          // Hide on scroll down, reveal on scroll up (never while a menu is open).
          if (pinned.current) {
            show(0);
            return;
          }
          show(self.direction === 1 && y > 160 ? -110 : 0);
        },
      });
    },
    { scope: headerRef },
  );

  // Close the drawer when the screen grows to desktop.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = (): void => {
      if (query.matches) setDrawerOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const logOut = async (): Promise<void> => {
    setDrawerOpen(false);
    // Leave first, so a protected page doesn't bounce to /login as the user clears.
    navigate('/');
    await signOut();
  };

  const accountActions = (variant: 'bar' | 'drawer') =>
    user ? (
      <>
        <Link
          to="/dashboard"
          onClick={closeDrawer}
          className={variant === 'bar' ? TEXT_LINK : `${CTA_PILL} min-h-14 w-full`}
        >
          <UserRound aria-hidden="true" className="h-5 w-5" />
          My account
        </Link>
        <button
          type="button"
          onClick={logOut}
          className={
            variant === 'bar'
              ? TEXT_LINK
              : 'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full border border-line text-lg font-bold text-charcoal'
          }
        >
          <LogOut aria-hidden="true" className="h-5 w-5" />
          Log out
        </button>
      </>
    ) : (
      <>
        <Link
          to="/login"
          onClick={closeDrawer}
          className={
            variant === 'bar'
              ? TEXT_LINK
              : 'inline-flex min-h-14 w-full items-center justify-center rounded-full border border-line text-lg font-bold text-charcoal'
          }
        >
          Log in
        </Link>
        <Link to="/signup" onClick={closeDrawer} className={variant === 'bar' ? CTA_PILL : `${CTA_PILL} min-h-14 w-full hidden `}>
          Get started
          <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </>
    );

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-full bg-charcoal px-6 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {nav.skip}
      </a>

      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white transition-shadow duration-300 [&.is-scrolled]:shadow-[0_6px_24px_-12px_rgb(17_17_17/0.18)]"
      >
        <div className="mx-auto flex h-20 max-w-[90rem] items-center gap-4 px-4 md:px-6 xl:gap-6 xl:px-8">
          <Link
            to="/"
            className="inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-full pr-2 font-display text-[1.375rem] font-semibold tracking-[-0.03em] text-charcoal"
          >
            <HorseMark className="h-8 w-8" />
            <span>{brand.name}</span>
          </Link>

          {/* 1024–1279px is too narrow for everything; the toggle and globe return at xl (and live in the drawer below lg). */}
          <SegmentedToggle className="hidden xl:block" />

          <MegaMenu className="hidden lg:block" onOpenChange={setMenuOpen} />

          <div className="ml-auto hidden items-center gap-1 lg:flex">
            {/* TODO: open a language picker when more languages are available. */}
            <button
              type="button"
              aria-label="Language: English"
              title="Language: English"
              className="mr-1 hidden h-12 w-12 items-center xl:inline-flex justify-center rounded-full border border-line text-charcoal transition-colors duration-300 hover:bg-milk"
            >
              <Globe aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
            </button>
            {accountActions('bar')}
          </div>

          {/* Mobile: Get started (or My account) + menu button */}
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <Link
              to={user ? '/dashboard' : '/signup'}
              className={`${CTA_PILL} hidden px-5 sm:inline-flex`}
            >
              {user ? 'My account' : 'Get started'}
              {!user && <ArrowUpRight aria-hidden="true" className="h-5 w-5" />}
            </Link>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav"
              onClick={() => setDrawerOpen((v) => !v)}
              className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line text-charcoal"
            >
              <span className="sr-only">{drawerOpen ? nav.menuClose : nav.menuOpen}</span>
              <span
                aria-hidden="true"
                className={`absolute h-0.5 w-5 rounded-full bg-charcoal transition-transform duration-500 ease-out motion-reduce:transition-none ${
                  drawerOpen ? 'translate-y-0 rotate-45' : '-translate-y-[4px]'
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute h-0.5 w-5 rounded-full bg-charcoal transition-transform duration-500 ease-out motion-reduce:transition-none ${
                  drawerOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[4px]'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={drawerOpen} onClose={closeDrawer} toggleRef={toggleRef} actions={accountActions('drawer')} />
    </>
  );
}
