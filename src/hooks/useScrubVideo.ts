import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger } from '../lib/gsap';

/**
 * Returns a `scrubTo(progress)` function that maps 0–1 onto the video's
 * timeline. Seeks are throttled to one per animation frame.
 * Also refreshes ScrollTrigger once metadata (and so the real size) loads.
 */
export function useScrubVideo(ref: RefObject<HTMLVideoElement | null>): (progress: number) => void {
  const target = useRef(0);
  const frame = useRef<number | null>(null);
  const duration = useRef(0);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const onMetadata = (): void => {
      duration.current = Number.isFinite(video.duration) ? video.duration : 0;
      ScrollTrigger.refresh();
    };

    if (video.readyState >= 1) onMetadata();
    video.addEventListener('loadedmetadata', onMetadata);

    return () => {
      video.removeEventListener('loadedmetadata', onMetadata);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [ref]);

  return useCallback(
    (progress: number) => {
      target.current = Math.min(1, Math.max(0, progress));
      if (frame.current !== null) return;

      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        const video = ref.current;
        if (!video || duration.current === 0) return;
        // Stay just short of the end so the last frame never goes black.
        const time = target.current * Math.max(0, duration.current - 0.05);
        if (Math.abs(video.currentTime - time) > 0.01) video.currentTime = time;
      });
    },
    [ref],
  );
}
