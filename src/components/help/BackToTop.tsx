import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { getLenis } from '../../lib/scrollStore';
import { prefersReducedMotion } from '../../lib/gsap';

/** Appears after scrolling down; returns to the top and moves focus there. */
export function BackToTop({ targetId }: { targetId: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setVisible(window.scrollY > 900);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goUp = (): void => {
    const lenis = getLenis();
    const reduced = prefersReducedMotion();
    if (lenis) lenis.scrollTo(0, { immediate: reduced });
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    document.getElementById(targetId)?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={goUp}
      tabIndex={visible ? 0 : -1}
      aria-hidden={visible ? undefined : true}
      className={`fixed bottom-6 right-6 z-40 inline-flex min-h-14 items-center gap-2 rounded-full bg-accent px-6 text-lg font-bold text-white shadow-[0_12px_30px_-12px_rgb(17_17_17/0.5)] transition-[opacity,transform] duration-300 hover:bg-accent/90 motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <ArrowUp aria-hidden="true" className="h-5 w-5" />
      Back to top
    </button>
  );
}
