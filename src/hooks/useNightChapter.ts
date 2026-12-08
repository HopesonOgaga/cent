import { type RefObject } from 'react';
import { gsap, useGSAP, ScrollTrigger } from '../lib/gsap';
import { clearNight, setNight } from '../lib/scrollStore';

interface NightOptions {
  /** Fade back to day when the section's bottom leaves (false for the footer). */
  exit?: boolean;
}

/**
 * Turns the page to night while `ref` is on screen: the background fades
 * white → ink and the stars turn milk. The section keeps its own ink
 * background in markup (so it is readable without JS); JS makes it
 * transparent so the whole page, stars included, changes together.
 * A colour change is not motion, so this also runs under reduced motion.
 */
export function useNightChapter(ref: RefObject<HTMLElement | null>, source: string, { exit = true }: NightOptions = {}): void {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      let enter = 0;
      let leave = 0;
      const apply = (): void => setNight(source, enter * (1 - leave));

      gsap.set(el, { backgroundColor: 'transparent' });

      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        end: 'top 45%',
        onUpdate: (self) => {
          enter = self.progress;
          apply();
        },
        onRefresh: (self) => {
          enter = self.progress;
          apply();
        },
      });

      if (exit) {
        ScrollTrigger.create({
          trigger: el,
          start: 'bottom 50%',
          end: 'bottom 28%',
          onUpdate: (self) => {
            leave = self.progress;
            apply();
          },
          onRefresh: (self) => {
            leave = self.progress;
            apply();
          },
        });
      }

      return () => clearNight(source);
    },
    { scope: ref },
  );
}
