import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  /** What the button explains, for screen readers: "What is market cap?". */
  label: string;
  /** The plain-English explanation. */
  text: string;
  /** Which side the bubble lines up with (it is always kept on screen). */
  align?: 'left' | 'right';
}

const GAP = 8;
const EDGE = 12;
const WIDTH = 288;

/**
 * A small "i" button (48px touch target) that opens a plain-English
 * explanation. The bubble is rendered at the end of <body>, so scrolling
 * tables and cards can't clip it, and it is kept inside the screen.
 * Click or Enter opens it; Escape, a click elsewhere, scrolling or resizing closes it.
 */
export function InfoTooltip({ label, text, align = 'left' }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const id = useId();

  // Place the bubble under the button, flipped above if there is no room, clamped to the screen.
  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const r = buttonRef.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const width = Math.min(WIDTH, vw - EDGE * 2);
    const preferred = align === 'right' ? r.right - width : r.left;
    const left = Math.max(EDGE, Math.min(preferred, vw - width - EDGE));
    const height = bubbleRef.current?.offsetHeight ?? 120;
    const below = r.bottom + GAP;
    const top = below + height > window.innerHeight - EDGE && r.top - GAP - height > EDGE ? r.top - GAP - height : below;
    setPos({ top, left, width });
  }, [open, align]);

  useEffect(() => {
    if (!open) return;
    const close = (): void => setOpen(false);
    const onDown = (e: PointerEvent): void => {
      const target = e.target as Node;
      if (!buttonRef.current?.contains(target) && !bubbleRef.current?.contains(target)) close();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className="-my-3 inline-flex h-12 w-10 shrink-0 items-center justify-center rounded-full text-subtle transition-colors duration-200 hover:text-charcoal"
      >
        <Info aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2} />
        <span className="sr-only">{label}</span>
      </button>
      {open &&
        createPortal(
          <span
            ref={bubbleRef}
            id={id}
            role="note"
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? 0, width: pos?.width ?? WIDTH }}
            className="fixed z-[60] block rounded-2xl border border-line bg-white p-4 text-left text-base font-normal normal-case leading-snug tracking-normal text-charcoal shadow-[0_20px_40px_-20px_rgb(17_17_17/0.35)]"
          >
            {text}
          </span>,
          document.body,
        )}
    </>
  );
}
