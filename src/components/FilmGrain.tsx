const NOISE_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.882 0 0 0 0 0.863 0 0 0 0 0.788 0 0 0 1 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>";

/**
 * Static cream-tinted grain at very low opacity. Pointer-events none, and
 * light enough (4%) that it never meaningfully touches text contrast.
 */
export function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] opacity-[0.04] mix-blend-overlay"
      style={{ backgroundImage: `url("${NOISE_SVG}")`, backgroundSize: '200px 200px' }}
    />
  );
}
