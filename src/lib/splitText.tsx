import { Fragment, type ReactNode } from 'react';

/** Split a sentence into words, keeping punctuation attached. */
function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/** Split explicit lines. Use "\n" in content.ts to mark line breaks. */
function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Split into characters (graphemes are fine for our Latin copy). */
function splitChars(text: string): string[] {
  return Array.from(text);
}

/** The readable form of the text, with line breaks turned into spaces. */
function plainText(text: string): string {
  return splitLines(text).join(' ');
}

export type SplitMode = 'words' | 'lines' | 'chars';
type SplitTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

interface SplitTextProps {
  text: string;
  as?: SplitTag;
  id?: string;
  className?: string;
  /** words (default), lines (split on "\n"), or chars (for wordmarks). */
  by?: SplitMode;
  /** Wrap each piece in an overflow mask, for slide-up reveals. */
  mask?: boolean;
}

const MASK = 'inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom';

/**
 * Renders text as animatable spans with the class `.split-word`,
 * `.split-line` or `.split-char`.
 * - Headings get an aria-label (headings can be named).
 * - Other elements get a visually hidden copy, because aria-label is not
 *   reliably announced on <p>/<span>.
 * The visual spans are aria-hidden either way, so screen readers hear
 * the sentence once, whole.
 * Everything is fully visible in markup. GSAP sets the hidden start state,
 * so if JavaScript animation fails the text is still there.
 */
export function SplitText({ text, as: Tag = 'span', id, className, by = 'words', mask = true }: SplitTextProps) {
  const readable = plainText(text);
  const isHeading = Tag.startsWith('h');

  let pieces: ReactNode;

  if (by === 'lines') {
    pieces = splitLines(text).map((line, i) => (
      <span key={`${line}-${i}`} aria-hidden="true" className={mask ? `${MASK} w-full` : 'block'}>
        <span className="split-line block will-change-transform">{line}</span>
      </span>
    ));
  } else if (by === 'chars') {
    pieces = splitChars(readable).map((char, i) => (
      <span key={`${char}-${i}`} aria-hidden="true" className={mask ? MASK : 'inline-block'}>
        <span className="split-char inline-block will-change-transform">{char === ' ' ? ' ' : char}</span>
      </span>
    ));
  } else {
    const words = splitWords(readable);
    pieces = words.map((word, i) => (
      <Fragment key={`${word}-${i}`}>
        <span aria-hidden="true" className={mask ? MASK : 'inline-block'}>
          <span className="split-word inline-block will-change-transform">{word}</span>
        </span>
        {i < words.length - 1 ? ' ' : null}
      </Fragment>
    ));
  }

  return (
    <Tag id={id} className={className} aria-label={isHeading ? readable : undefined}>
      {!isHeading && <span className="sr-only">{readable}</span>}
      {pieces}
    </Tag>
  );
}
