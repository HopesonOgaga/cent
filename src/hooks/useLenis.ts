import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, MEDIA } from '../lib/gsap';
import { scrollState, setLenis } from '../lib/scrollStore';

/**
 * Smooth scrolling on desktop AND touch devices, driven by GSAP's ticker so
 * Lenis and ScrollTrigger share one clock. Also feeds the shared scroll
 * state (progress, velocity, direction) used by the star field and ticker.
 * Reduced-motion users keep native scrolling; the state still updates.
 */
export function useLenis(): void {
  useEffect(() => {
    if (window.matchMedia(MEDIA.reduced).matches) {
      const onScroll = (): void => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollState.progress = max > 0 ? window.scrollY / max : 0;
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.085,
      touchMultiplier: 1.1,
    });

    setLenis(lenis);
    if (import.meta.env.DEV) window.__lenis = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      ScrollTrigger.update();
      scrollState.progress = instance.progress;
      scrollState.velocity = instance.velocity;
      if (instance.direction === 1 || instance.direction === -1) {
        scrollState.direction = instance.direction;
      }
    });

    const tick = (time: number): void => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
      if (import.meta.env.DEV) delete window.__lenis;
      scrollState.velocity = 0;
    };
  }, []);
}
