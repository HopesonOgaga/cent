import { scrollState, type ScrollState } from '../lib/scrollStore';

/**
 * Shared scroll progress, velocity, direction and night-chapter mix.
 * Returns a stable, mutable object: read it inside animation frames
 * (e.g. R3F's useFrame) rather than during render. Lenis keeps it current.
 */
export function useScrollProgress(): Readonly<ScrollState> {
  return scrollState;
}
