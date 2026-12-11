import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { gsap, EASE, prefersReducedMotion } from '../../lib/gsap';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Hide the close button (e.g. while a swap is in progress). */
  locked?: boolean;
}

/**
 * Centred dialog on the native <dialog> element: focus is kept inside,
 * Escape and the backdrop close it, and focus returns to the opener.
 */
export function Modal({ open, onClose, title, children, locked = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      if (!prefersReducedMotion()) {
        gsap.fromTo(dialog, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: EASE.out });
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (e.target === e.currentTarget && !locked) onClose();
      }}
      className="m-auto max-h-[min(90svh,44rem)] w-[calc(100%-2rem)] max-w-[440px] overflow-y-auto rounded-3xl border border-line bg-white p-0 text-charcoal shadow-[0_30px_80px_-20px_rgb(17_17_17/0.35)] backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id={titleId} className="font-display text-2xl font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          {!locked && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-200 hover:bg-milk"
            >
              <X aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
              <span className="sr-only">Close</span>
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
