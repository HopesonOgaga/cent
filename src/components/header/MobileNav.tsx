import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ChevronDown } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../lib/gsap';
import { lockScroll } from '../../lib/scrollStore';
import { megaMenus } from '../../data/navigation';
import { SegmentedToggle } from './SegmentedToggle';
import { MenuLink } from './MegaMenuPanel';

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  /** The header's menu button: part of the focus loop, and focus returns to it. */
  toggleRef: RefObject<HTMLButtonElement | null>;
  /** "Log in" / "Get started" (or account actions), pinned to the bottom. */
  actions: ReactNode;
}

/** Full-screen white drawer for screens under 1024px. */
export function MobileNav({ open, onClose, toggleRef, actions }: MobileNavProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const drawer = drawerRef.current;
      if (!drawer) return;
      gsap.set(drawer, { autoAlpha: 0 });
      const reduced = prefersReducedMotion();
      const t = gsap.timeline({ paused: true });
      if (reduced) {
        t.to(drawer, { autoAlpha: 1, duration: 0.15 });
      } else {
        t.set(drawer, { autoAlpha: 1 })
          .fromTo(drawer, { yPercent: -100 }, { yPercent: 0, duration: 0.5, ease: EASE.out })
          .fromTo(
            drawer.querySelectorAll('[data-drawer-item]'),
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: EASE.out },
            0.2,
          );
      }
      tl.current = t;
    },
    { scope: drawerRef },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (open) {
      t.timeScale(1).play();
      lockScroll(true);
      const id = window.setTimeout(() => drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus(), 60);
      return () => window.clearTimeout(id);
    }
    if (t.progress() > 0) {
      t.timeScale(1.8).reverse();
      lockScroll(false);
      setExpanded(null);
    }
    return undefined;
  }, [open]);

  // Escape closes; Tab stays inside the drawer (plus the menu button).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onClose();
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const drawer = drawerRef.current;
      const toggle = toggleRef.current;
      if (!drawer || !toggle) return;
      const items = [toggle, ...Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE))].filter(
        (el) => !el.closest('[inert]'),
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, toggleRef]);

  useEffect(() => () => lockScroll(false), []);

  return (
    <div
      ref={drawerRef}
      id="mobile-nav"
      inert={!open}
      className="invisible fixed inset-0 z-40 flex flex-col bg-white pt-20 lg:hidden"
    >
      <div className="flex-1 overflow-y-auto px-5 pb-6 pt-6">
        <div data-drawer-item>
          <SegmentedToggle onNavigate={onClose} />
        </div>

        <ul className="mt-6 border-t border-line">
          {megaMenus.map((menu) => {
            const isOpen = expanded === menu.id;
            const panelId = `mobile-${menu.id}`;
            return (
              <li key={menu.id} data-drawer-item className="border-b border-line">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setExpanded(isOpen ? null : menu.id)}
                  className="flex min-h-14 w-full items-center justify-between py-3 text-left font-display text-2xl font-semibold tracking-[-0.02em] text-charcoal"
                >
                  {menu.label}
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-6 w-6 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div
                  id={panelId}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-5 pb-5">
                      {menu.columns.map((column) => (
                        <div key={column.heading}>
                          <p className="text-lg text-subtle">{column.heading}</p>
                          <ul>
                            {column.links.map((link) => (
                              <li key={`${link.label}-${link.to}`}>
                                <MenuLink
                                  link={link}
                                  onNavigate={onClose}
                                  className="min-h-14 w-full text-xl font-medium text-charcoal"
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div data-drawer-item className="flex flex-col gap-3 border-t border-line bg-white px-5 pb-8 pt-4">
        {actions}
      </div>
    </div>
  );
}
