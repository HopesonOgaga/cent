import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrambleTo } from './useScrambleText';

const UP_TINT = 'rgba(47, 122, 79, 0.14)';
const DOWN_TINT = 'rgba(181, 65, 58, 0.14)';

/** Briefly tint the price and roll its digits when it changes (once, calmly; nothing with reduced motion). */
export function usePriceFlash(price: number, text: string) {
  const cellRef = useRef<HTMLElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const previous = useRef<{ price: number; text: string } | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = { price, text };
    if (!before || before.price === price || prefersReducedMotion()) return;
    const cell = cellRef.current;
    if (cell) {
      gsap.fromTo(
        cell,
        { backgroundColor: price > before.price ? UP_TINT : DOWN_TINT },
        { backgroundColor: 'rgba(0, 0, 0, 0)', duration: 0.3, delay: 0.6, ease: 'power1.out', clearProps: 'backgroundColor' },
      );
    }
    if (textRef.current && before.text !== text) scrambleTo(textRef.current, text, { from: before.text, duration: 0.5 });
  }, [price, text]);

  return { cellRef, textRef };
}
