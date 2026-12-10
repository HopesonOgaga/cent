import { getLenis } from './scrollStore';
import { prefersReducedMotion } from './gsap';

/**
 * Smoothly scroll to a section and move keyboard focus there, so screen
 * reader and keyboard users land in the same place as everyone else.
 * The target should have a scroll-margin for the fixed header.
 */
export function scrollToSection(id: string, focusTarget: string | null = null): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = prefersReducedMotion();
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { offset: -104, immediate: reduced });
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

  const focusEl = (focusTarget ? document.getElementById(focusTarget) : null) ?? el;
  if (!focusEl.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(focusEl.tagName)) {
    focusEl.setAttribute('tabindex', '-1');
  }
  focusEl.focus({ preventScroll: true });
}
