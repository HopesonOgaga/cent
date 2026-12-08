import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, MEDIA } from '../lib/gsap';

/**
 * Smooth scrolling, driven by GSAP's ticker so Lenis and ScrollTrigger
 * share one clock. Skipped entirely for reduced-motion users.
 */
export function useLenis(): void {
  useEffect(() => {
    if (window.matchMedia(MEDIA.reduced).matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number): void => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);
}
