import { useRef } from 'react';
import { Check } from 'lucide-react';
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../lib/gsap';

interface AddressTypeOnProps {
  address?: string;
  network?: string;
}

/**
 * Demonstrates the address checker: a wallet address types itself in,
 * then a check confirms the network. Starts once when it's on screen
 * (IntersectionObserver, so it also works inside the horizontal tour).
 * Decorative: it sits inside an aria-hidden mock.
 */
export function AddressTypeOn({ address = '0x7a3F…9c2E', network = 'Ethereum' }: AddressTypeOnProps) {
  const root = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const text = textRef.current;
      if (!el || !text || prefersReducedMotion()) return;

      text.textContent = '';
      gsap.set('[data-check]', { autoAlpha: 0, y: 6 });
      gsap.set('[data-caret]', { autoAlpha: 1 });
      const blink = gsap.to('[data-caret]', { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)' });

      const typing = { n: 0 };
      const chars = Array.from(address);
      const tl = gsap
        .timeline({ paused: true, delay: 0.3 })
        .to(typing, {
          n: chars.length,
          duration: chars.length * 0.07,
          ease: 'none',
          onUpdate: () => {
            text.textContent = chars.slice(0, Math.round(typing.n)).join('');
          },
        })
        .add(() => {
          blink.kill();
          gsap.set('[data-caret]', { autoAlpha: 0 });
        }, '+=0.25')
        .to('[data-check]', { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE.out });

      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            tl.play();
            io.disconnect();
          }
        },
        { threshold: 0.6 },
      );
      io.observe(el);

      return () => {
        io.disconnect();
        text.textContent = address;
      };
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-white/70 px-3 py-2 font-mono text-sm">
        <span className="text-ink/60">To</span>
        <span ref={textRef} className="tabular-nums">
          {address}
        </span>
        <span data-caret className="invisible -ml-1 h-4 w-[2px] bg-ink" />
      </div>
      <p data-check className="mt-2 flex items-center gap-2 text-sm font-bold">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
        Address checked — {network} network
      </p>
    </div>
  );
}
