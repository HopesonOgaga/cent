import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export interface VideoPlayback {
  isPlaying: boolean;
  /** For the visible pause/play button. Remembers a user's choice to pause. */
  toggle: () => void;
  /** Plays unless the user has paused it themselves. */
  playIfAllowed: () => void;
  /** Pauses without recording it as the user's choice (e.g. scrolled away). */
  pause: () => void;
}

export function useVideoPlayback(ref: RefObject<HTMLVideoElement | null>): VideoPlayback {
  const [isPlaying, setIsPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true; // property, so autoplay policies are satisfied

    const onPlay = (): void => setIsPlaying(true);
    const onPause = (): void => setIsPlaying(false);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, [ref]);

  const play = useCallback((): void => {
    const video = ref.current;
    if (!video) return;
    video.play().catch(() => {
      /* Autoplay refused — the poster and play button stay visible. */
    });
  }, [ref]);

  const playIfAllowed = useCallback((): void => {
    if (!userPaused.current) play();
  }, [play]);

  const pause = useCallback((): void => {
    ref.current?.pause();
  }, [ref]);

  const toggle = useCallback((): void => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      play();
    } else {
      userPaused.current = true;
      video.pause();
    }
  }, [ref, play]);

  return { isPlaying, toggle, playIfAllowed, pause };
}

/**
 * Pauses the video whenever it leaves the viewport, and plays it on
 * entry when `canAutoplay()` says so.
 */
export function useInViewPlayback(
  ref: RefObject<HTMLVideoElement | null>,
  playback: Pick<VideoPlayback, 'playIfAllowed' | 'pause'>,
  canAutoplay: () => boolean,
  threshold = 0.35,
): void {
  const canAutoplayRef = useRef(canAutoplay);
  useEffect(() => {
    canAutoplayRef.current = canAutoplay;
  });

  const { playIfAllowed, pause } = playback;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting) pause();
        else if (canAutoplayRef.current()) playIfAllowed();
      },
      { threshold },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [ref, playIfAllowed, pause, threshold]);
}
