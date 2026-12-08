import { useEffect, useRef } from 'react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { SplitText } from '../lib/splitText';
import { useScrubVideo } from '../hooks/useScrubVideo';
import { useInViewPlayback, useVideoPlayback } from '../hooks/useVideoPlayback';
import { useMotionMode } from '../hooks/useMotionMode';
import { VideoControl } from './VideoControl';
import { media, reassurance } from '../content';

export function Reassurance() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mode = useMotionMode();
  const scrubTo = useScrubVideo(videoRef);
  const playback = useVideoPlayback(videoRef);

  // Desktop: scroll drives the video. Mobile: plain autoplay loop. Reduced: poster + play button.
  useInViewPlayback(videoRef, playback, () => mode === 'mobile');

  useEffect(() => {
    if (mode !== 'mobile') videoRef.current?.pause();
  }, [mode]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const { desktop, mobile } = readConditions(ctx);

          if (desktop) {
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: root.current,
                  start: 'top top',
                  end: '+=150%',
                  pin: true,
                  scrub: 0.6,
                  onUpdate: (self) => scrubTo(self.progress),
                },
              })
              .from('[data-reassure-head]', { opacity: 0, y: 30, ease: EASE.out, duration: 0.25 })
              .fromTo('.split-word', { opacity: 0.15 }, { opacity: 1, ease: 'none', stagger: 0.06, duration: 0.3 }, 0.1)
              .to({}, { duration: 0.2 }); // short hold at full opacity before unpinning
          } else if (mobile) {
            gsap.fromTo(
              '.split-word',
              { opacity: 0.15 },
              {
                opacity: 1,
                ease: 'none',
                stagger: 0.06,
                scrollTrigger: { trigger: '[data-reassure-message]', start: 'top 85%', end: 'bottom 60%', scrub: true },
              },
            );
          }
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [scrubTo] },
  );

  return (
    <section
      ref={root}
      aria-labelledby="reassure-heading"
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={media.herdVideo}
        poster={media.herdPoster}
        muted
        playsInline
        preload="auto"
        loop={mode === 'mobile'}
        aria-label={reassurance.videoLabel}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/30" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-brown via-brown/85 to-transparent"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-28 md:px-10 md:pb-24">
        <div data-reassure-head>
          <p className="eyebrow mb-5">{reassurance.label}</p>
          <h2
            id="reassure-heading"
            className="font-display text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95]"
          >
            {reassurance.heading}
          </h2>
        </div>
        <div data-reassure-message className="mt-8">
          <SplitText
            as="p"
            mask={false}
            text={reassurance.message}
            className="max-w-[36ch] text-2xl leading-[1.5] md:text-[1.875rem]"
          />
        </div>
      </div>

      {mode !== 'desktop' && (
        <VideoControl
          isPlaying={playback.isPlaying}
          onToggle={playback.toggle}
          label={reassurance.videoLabel}
          className="absolute bottom-6 right-6 z-20"
        />
      )}
    </section>
  );
}
