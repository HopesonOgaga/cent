interface HorseMarkProps {
  className?: string;
}

/** Minimal line monogram: a horse head in profile. Decorative. */
export function HorseMark({ className = '' }: HorseMarkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M11 29v-9.5c0-6 3-11 8-13.5l1.6-3.5 1 4.2c3.6 2 5.6 5.6 5.9 9.3l.9 4.6c.3 1.7-1.6 2.9-3.1 2l-4-2.4c-1.9-.4-3.3 1.2-3.3 3.6V29" />
      <path d="M14.5 10.5c-1.4 2-2.1 4.3-2.1 6.9" />
      <circle cx="21.6" cy="12.4" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
