import { Pause, Play } from 'lucide-react';

interface VideoControlProps {
  isPlaying: boolean;
  onToggle: () => void;
  /** What the video shows, read after the button text by screen readers. */
  label: string;
  className?: string;
}

/** Visible pause/play control for moving video (WCAG 2.2.2). */
export function VideoControl({ isPlaying, onToggle, label, className = '' }: VideoControlProps) {
  const Icon = isPlaying ? Pause : Play;
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex min-h-[48px] min-w-[48px] items-center gap-2 rounded-full border border-cream/60 bg-ink/75 px-5 text-base font-bold text-cream backdrop-blur-sm transition-colors duration-300 hover:border-cream ${className}`}
    >
      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
      <span>{isPlaying ? 'Pause video' : 'Play video'}</span>
      <span className="sr-only">: {label}</span>
    </button>
  );
}
