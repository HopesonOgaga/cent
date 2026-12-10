import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

/** Hex digits plus the Bitcoin and Ether signs. */
export const SCRAMBLE_GLYPHS = '0123456789ABCDEF₿Ξ';

export interface ScrambleOptions {
  /** Seconds. Capped at 0.8 to stay calm. */
  duration?: number;
  glyphs?: string;
  /** Previous text: characters that match at the same position never scramble. */
  from?: string;
  /** Characters that never scramble (spaces and punctuation by default). */
  keep?: RegExp;
}

const randomGlyph = (glyphs: string): string => glyphs[Math.floor(Math.random() * glyphs.length)] ?? '0';

/** A random-glyph version of `text`, keeping spaces and punctuation. */
export function scrambledVersion(text: string, glyphs = SCRAMBLE_GLYPHS, keep = /[\s.,:;$%+−\-▲▼/]/): string {
  return Array.from(text, (ch) => (keep.test(ch) ? ch : randomGlyph(glyphs))).join('');
}

/**
 * Decode `el`'s text from random glyphs into `finalText`, left to right,
 * like data decrypting. Always ends on the final text, even if killed.
 * Put this on aria-hidden text only: screen readers should get the final
 * text from an aria-label or an sr-only copy.
 */
export function scrambleTo(el: HTMLElement, finalText: string, options: ScrambleOptions = {}): gsap.core.Tween {
  const { duration = 0.8, glyphs = SCRAMBLE_GLYPHS, from, keep = /[\s.,:;$%+−\-▲▼/]/ } = options;
  const chars = Array.from(finalText);
  const previous = from ? Array.from(from) : null;
  // Each position settles at its own moment, biased left to right.
  const settleAt = chars.map((_, i) => Math.min(1, (i / Math.max(1, chars.length)) * 0.7 + Math.random() * 0.3));
  const proxy = { p: 0 };
  const finish = (): void => {
    el.textContent = finalText;
  };

  return gsap.to(proxy, {
    p: 1,
    duration: Math.min(duration, 0.8),
    ease: 'power3.out',
    onUpdate: () => {
      el.textContent = chars
        .map((ch, i) => {
          if (proxy.p >= (settleAt[i] ?? 1) || keep.test(ch) || previous?.[i] === ch) return ch;
          return randomGlyph(glyphs);
        })
        .join('');
    },
    onComplete: finish,
    onInterrupt: finish,
  });
}

interface UseScrambleTextOptions extends ScrambleOptions {
  /** ScrollTrigger start. */
  start?: string;
  delay?: number;
}

/**
 * Decode the element's text once, when it scrolls into view.
 * With reduced motion the final text simply shows.
 * Usage: const ref = useScrambleText<HTMLSpanElement>('$1,240.00');
 *        <span ref={ref} aria-hidden="true">$1,240.00</span>
 */
export function useScrambleText<T extends HTMLElement>(text: string, options: UseScrambleTextOptions = {}) {
  const ref = useRef<T>(null);
  const { start = 'top 90%', delay = 0, ...scramble } = options;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      el.textContent = text;
      if (prefersReducedMotion()) return;
      el.textContent = scrambledVersion(text, scramble.glyphs);
      ScrollTrigger.create({
        trigger: el,
        start,
        once: true,
        onEnter: () => {
          gsap.delayedCall(delay, () => scrambleTo(el, text, scramble));
        },
      });
      return () => {
        el.textContent = text;
      };
    },
    { dependencies: [text] },
  );

  return ref;
}
