import { useEffect, type RefObject } from 'react';
import { ScrollTrigger, prefersReducedMotion } from '../lib/gsap';
import { useVideoPlayback, type VideoPlayback } from './useVideoPlayback';

/**
 * Autoplaying, muted, looping video on every device:
 * - plays when it enters the viewport and pauses when it leaves (battery),
 * - never overrides a user's own pause,
 * - stays on its poster under prefers-reduced-motion until the user presses play,
 * - refreshes ScrollTrigger once metadata (and so the real size) is known.
 */
export function useAutoplayVideo(ref: RefObject<HTMLVideoElement | null>, threshold = 0.2): VideoPlayback {
  const playback = useVideoPlayback(ref);
  const { playIfAllowed, pause } = playback;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const onMetadata = (): void => ScrollTrigger.refresh();
    if (video.readyState >= 1) onMetadata();
    video.addEventListener('loadedmetadata', onMetadata);

    const reduced = prefersReducedMotion();
    if (reduced) video.removeAttribute('autoplay');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting) pause();
        else if (!reduced) playIfAllowed();
      },
      { threshold },
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener('loadedmetadata', onMetadata);
    };
  }, [ref, playIfAllowed, pause, threshold]);

  return playback;
}
