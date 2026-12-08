import { Fragment } from 'react';

/** Split a sentence into words, keeping punctuation attached. */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

type SplitTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

interface SplitTextProps {
  text: string;
  as?: SplitTag;
  id?: string;
  className?: string;
  /** Wrap each word in an overflow mask (for slide-up reveals). */
  mask?: boolean;
}

/**
 * Renders text as animatable `.split-word` spans.
 * - Headings get an aria-label (headings can be named).
 * - Other elements get a visually hidden copy, because aria-label is not
 *   reliably announced on <p>/<span>.
 * The visual spans are aria-hidden either way, so screen readers hear
 * the sentence once, whole.
 * Words are fully visible in markup; GSAP sets the hidden start state.
 */
export function SplitText({ text, as: Tag = 'span', id, className, mask = true }: SplitTextProps) {
  const words = splitWords(text);
  const isHeading = Tag.startsWith('h');

  return (
    <Tag id={id} className={className} aria-label={isHeading ? text : undefined}>
      {!isHeading && <span className="sr-only">{text}</span>}
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span
            aria-hidden="true"
            className={
              mask
                ? 'inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom'
                : 'inline-block'
            }
          >
            <span className="split-word inline-block will-change-transform">{word}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
