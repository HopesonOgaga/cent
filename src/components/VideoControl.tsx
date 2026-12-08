import { Pause, Play } from 'lucide-react';

interface VideoControlProps {
  isPlaying: boolean;
  onToggle: () => void;
  /** What is moving, read after the button text by screen readers. */
  label: string;
  className?: string;
  /** Icon-only round button (the label stays available to screen readers). */
  compact?: boolean;
  playText?: string;
  pauseText?: string;
}

/** Visible pause/play control for moving content (WCAG 2.2.2). */
export function VideoControl({
  isPlaying,
  onToggle,
  label,
  className = '',
  compact = false,
  playText = 'Play video',
  pauseText = 'Pause video',
}: VideoControlProps) {
  const Icon = isPlaying ? Pause : Play;
  const text = isPlaying ? pauseText : playText;
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`glass inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full text-base font-bold text-ink transition-colors duration-300 hover:bg-milk ${
        compact ? 'h-12 w-12' : 'px-5'
      } ${className}`}
    >
      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
      <span className={compact ? 'sr-only' : undefined}>{text}</span>
      <span className="sr-only">: {label}</span>
    </button>
  );
}
