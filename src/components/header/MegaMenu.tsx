import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { megaMenus, menuForPath } from '../../data/navigation';
import { MegaMenuPanel } from './MegaMenuPanel';

const OPEN_DELAY = 120;
const CLOSE_DELAY = 200;
const PANEL_ID = 'mega-menu-panel';

interface MegaMenuProps {
  className?: string;
  /** Lets the header stay visible (not hide on scroll) while a menu is open. */
  onOpenChange?: (open: boolean) => void;
}

type Pending = 'open' | 'switch' | null;

/**
 * Desktop nav triggers plus the full-width panel that drops below the
 * header bar. The panel is absolutely positioned against the <header>,
 * so nothing between them may be `position: relative`.
 */
export function MegaMenu({ className = '', onOpenChange }: MegaMenuProps) {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  /** Which menu is (or is becoming) open. */
  const [openId, setOpenId] = useState<string | null>(null);
  /** Which menu's content is rendered (lags openId while cross-fading or closing). */
  const [displayId, setDisplayId] = useState<string | null>(null);
  const openRef = useRef<string | null>(null);
  const pending = useRef<Pending>(null);
  const focusFirstLink = useRef(false);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  const currentMenu = menuForPath(pathname);
  const displayMenu = megaMenus.find((m) => m.id === displayId) ?? null;

  const clearTimers = (): void => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  };

  const setOpen = useCallback(
    (id: string | null) => {
      openRef.current = id;
      setOpenId(id);
      onOpenChange?.(id !== null);
    },
    [onOpenChange],
  );

  const { contextSafe } = useGSAP({ scope: navRef });

  // contextSafe only wraps these handlers; refs are read when they run, never during render.
  // eslint-disable-next-line react-hooks/refs
  const open = contextSafe((id: string) => {
    clearTimers();
    const wasOpen = openRef.current !== null;
    if (openRef.current === id) return;
    setOpen(id);
    const content = contentRef.current;

    if (!wasOpen) {
      gsap.killTweensOf([panelRef.current, backdropRef.current, content]);
      pending.current = 'open';
      setDisplayId(id);
      return;
    }
    // Already open: cross-fade the content only, never re-open the panel.
    pending.current = 'switch';
    if (prefersReducedMotion() || !content) {
      setDisplayId(id);
      return;
    }
    gsap.to(content, { opacity: 0, duration: 0.12, ease: 'power1.out', overwrite: true, onComplete: () => setDisplayId(id) });
  });

  // eslint-disable-next-line react-hooks/refs
  const close = contextSafe((returnFocus = false) => {
    clearTimers();
    const id = openRef.current;
    if (id === null) return;
    setOpen(null);
    pending.current = null;
    if (returnFocus) navRef.current?.querySelector<HTMLButtonElement>(`[data-trigger="${id}"]`)?.focus();

    const reduced = prefersReducedMotion();
    gsap.to(backdropRef.current, { autoAlpha: 0, duration: reduced ? 0 : 0.25, overwrite: true });
    gsap.to(panelRef.current, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: reduced ? 0 : 0.25,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => {
        gsap.set(panelRef.current, { autoAlpha: 0 });
        if (openRef.current === null) setDisplayId(null);
      },
    });
  });

  // Run the entry animation once the new content has rendered.
  useGSAP(
    () => {
      const panel = panelRef.current;
      const content = contentRef.current;
      if (!panel || !content || !displayId) return;
      const reduced = prefersReducedMotion();
      const cols = content.querySelectorAll<HTMLElement>('[data-mm-col]');

      if (pending.current === 'open') {
        gsap.set(panel, { autoAlpha: 1 });
        gsap.set(content, { opacity: 1 });
        if (reduced) {
          gsap.set(panel, { clipPath: 'inset(0% 0% 0% 0%)' });
          gsap.set(backdropRef.current, { autoAlpha: 1 });
        } else {
          gsap.fromTo(panel, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: EASE.out });
          gsap.fromTo(backdropRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
          gsap.fromTo(cols, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, delay: 0.15, ease: EASE.out });
        }
      } else if (pending.current === 'switch') {
        if (reduced) gsap.set(content, { opacity: 1 });
        else {
          gsap.to(content, { opacity: 1, duration: 0.2, ease: 'power1.out' });
          gsap.fromTo(cols, { y: 8 }, { y: 0, duration: 0.3, stagger: 0.04, ease: EASE.out });
        }
      }
      pending.current = null;

      if (focusFirstLink.current) {
        focusFirstLink.current = false;
        content.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
      }
    },
    { scope: navRef, dependencies: [displayId], revertOnUpdate: false },
  );

  // Close on route change.
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Escape closes and returns focus; clicks outside the nav close.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close(true);
    };
    const onPointerDown = (e: globalThis.PointerEvent): void => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openId, close]);

  useEffect(() => () => clearTimers(), []);

  // Hover intent (mouse only; touch uses tap).
  const onTriggerEnter = (id: string) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (openRef.current) {
      open(id);
      return;
    }
    openTimer.current = window.setTimeout(() => {
      hoverOpenedAt.current = Date.now();
      open(id);
    }, OPEN_DELAY);
  };

  const scheduleClose = (e: PointerEvent<HTMLElement>): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => close(), CLOSE_DELAY);
  };

  const cancelClose = (): void => window.clearTimeout(closeTimer.current);

  // Click / tap / Enter / Space toggles.
  const onTriggerClick = (id: string) => (e: MouseEvent<HTMLButtonElement>) => {
    const keyboard = e.detail === 0;
    if (openRef.current === id) {
      // A click right after hover-open is the same intent: keep it open.
      if (!keyboard && Date.now() - hoverOpenedAt.current < 500) return;
      close();
      return;
    }
    focusFirstLink.current = keyboard;
    open(id);
  };

  const activeMenu = megaMenus.find((m) => m.id === openId);

  return (
    <nav ref={navRef} aria-label="Main" className={className}>
      <ul className="flex items-center">
        {megaMenus.map((menu) => {
          const isOpen = openId === menu.id;
          const isCurrent = currentMenu === menu.id;
          return (
            <li key={menu.id}>
              <button
                type="button"
                data-trigger={menu.id}
                aria-expanded={isOpen}
                aria-controls={PANEL_ID}
                onClick={onTriggerClick(menu.id)}
                onPointerEnter={onTriggerEnter(menu.id)}
                onPointerLeave={scheduleClose}
                className={`group/trigger relative inline-flex min-h-12 items-center gap-1.5 px-4 text-lg transition-colors duration-300 ${
                  isOpen || isCurrent ? 'text-charcoal' : 'text-charcoal/80 hover:text-charcoal'
                } ${isCurrent ? 'font-bold' : ''}`}
              >
                {menu.label}
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                  strokeWidth={2}
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-center rounded-full bg-charcoal transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    isOpen || isCurrent ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Dimmed backdrop below the panel; clicking it closes the menu. */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => close()}
        className="invisible absolute inset-x-0 top-full h-[100vh] bg-ink/20 opacity-0"
      />

      <div
        ref={panelRef}
        id={PANEL_ID}
        role="region"
        aria-label={activeMenu ? `${activeMenu.label} menu` : 'Menu'}
        onPointerEnter={cancelClose}
        onPointerLeave={scheduleClose}
        className="invisible absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_24px_48px_-24px_rgb(17_17_17/0.25)]"
      >
        <div ref={contentRef}>{displayMenu && <MegaMenuPanel menu={displayMenu} onNavigate={() => close()} />}</div>
      </div>
    </nav>
  );
}
