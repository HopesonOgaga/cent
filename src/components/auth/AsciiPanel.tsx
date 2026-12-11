import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';

interface AsciiPanelProps {
  /** Every image the panel can show; all are stacked so switching is a cross-fade. */
  images: readonly string[];
  /** The one to show now. */
  active: string;
  /** 'cover' fills and crops; 'contain' shows the whole image on `background`. */
  fit?: 'cover' | 'contain';
  /** Panel colour behind the image; match the image's own background when using 'contain'. */
  background?: string;
}

/**
 * The left half of the auth pages: only the image, decorative (alt="").
 * On load it is revealed top to bottom behind a scanline, then glows and
 * flickers very faintly. It lives in the layout, so the reveal never replays
 * when moving between login, sign up and reset; the image just cross-fades.
 * Static with reduced motion.
 */
export function AsciiPanel({ images, active, fit = 'cover', background = '#0e0e0c' }: AsciiPanelProps) {
  const root = useRef<HTMLDivElement>(null);

  // Once, on load: the scanline reveal, then the faint glow loop.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: 'power1.inOut', duration: 1.6 } })
        .fromTo('[data-panel-stack]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' })
        .fromTo('[data-panel-scan]', { top: '0%', opacity: 1 }, { top: '100%' }, 0)
        .to('[data-panel-scan]', { opacity: 0, duration: 0.3 })
        .to('[data-panel-stack]', {
          opacity: 0.94,
          filter: 'brightness(1.06)',
          duration: 2.8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
    },
    { scope: root },
  );

  // When the page changes: cross-fade to its image.
  useGSAP(
    () => {
      const duration = prefersReducedMotion() ? 0 : 0.6;
      gsap.utils.toArray<HTMLImageElement>('[data-panel-img]').forEach((img) => {
        gsap.to(img, { opacity: img.dataset.src === active ? 1 : 0, duration, ease: 'power2.out' });
      });
    },
    { scope: root, dependencies: [active], revertOnUpdate: false },
  );

  return (
    <div ref={root} className="relative h-full w-full overflow-hidden" style={{ backgroundColor: background }}>
      <div data-panel-stack className="absolute inset-0 will-change-[clip-path,opacity]">
        {images.map((src) => (
          <img
            key={src}
            data-panel-img
            data-src={src}
            src={src}
            alt=""
            decoding="async"
            style={{ opacity: src === active ? 1 : 0 }}
            className={`absolute inset-0 h-full w-full ${
              fit === 'cover' ? 'object-cover object-[50%_30%]' : 'object-contain'
            }`}
          />
        ))}
      </div>
      <span
        data-panel-scan
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/70 opacity-0 shadow-[0_0_14px_3px_rgb(255_255_255/0.35)]"
      />
    </div>
  );
}
