import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MEDIA, EASE, readConditions } from '../lib/gsap';
import { useInViewPlayback, useVideoPlayback } from '../hooks/useVideoPlayback';
import { useMotionMode } from '../hooks/useMotionMode';
import { VideoControl } from './VideoControl';
import { freedom, media } from '../content';

export function Freedom() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isOpen = useRef(false);
  const mode = useMotionMode();
  const playback = useVideoPlayback(videoRef);
  const { playIfAllowed, pause } = playback;

  // Desktop plays only once the circle is fully open; mobile plays when in view.
  useInViewPlayback(videoRef, playback, () => (mode === 'desktop' ? isOpen.current : mode === 'mobile'));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const { desktop, mobile } = readConditions(ctx);

          if (desktop) {
            const spread = (): number => window.innerWidth * 0.12;

            gsap
              .timeline({
                scrollTrigger: {
                  trigger: root.current,
                  start: 'top top',
                  end: '+=160%',
                  pin: true,
                  scrub: 0.8,
                  invalidateOnRefresh: true,
                  onUpdate: (self) => {
                    const open = self.progress > 0.97;
                    if (open === isOpen.current) return;
                    isOpen.current = open;
                    if (open) playIfAllowed();
                    else pause();
                  },
                },
              })
              .fromTo(
                '[data-circle]',
                { clipPath: 'circle(8% at 50% 50%)' },
                { clipPath: 'circle(75% at 50% 50%)', ease: EASE.inOut, duration: 1 },
                0,
              )
              .fromTo('[data-half-left]', { x: 0 }, { x: () => -spread(), ease: EASE.inOut, duration: 1 }, 0)
              .fromTo('[data-half-right]', { x: 0 }, { x: () => spread(), ease: EASE.inOut, duration: 1 }, 0)
              .from('[data-freedom-body]', { opacity: 0, y: 30, ease: EASE.out, duration: 0.3 }, 0.75);

            return () => {
              isOpen.current = false;
            };
          }

          if (mobile) {
            const scrollTrigger = { trigger: root.current, start: 'top 80%', end: 'top 10%', scrub: true };
            gsap.fromTo(
              '[data-circle]',
              { clipPath: 'circle(18% at 50% 50%)' },
              { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger },
            );
            gsap.fromTo('[data-half-left]', { x: 0 }, { x: () => -window.innerWidth * 0.06, ease: 'none', scrollTrigger });
            gsap.fromTo('[data-half-right]', { x: 0 }, { x: () => window.innerWidth * 0.06, ease: 'none', scrollTrigger });
          }
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [playIfAllowed, pause] },
  );

  return (
    <section
      ref={root}
      aria-labelledby="freedom-heading"
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink"
    >
      <div data-circle className="absolute inset-0 will-change-[clip-path]">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          src={media.droneVideo}
          poster={media.dronePoster}
          muted
          playsInline
          loop
          preload="auto"
          aria-label={freedom.videoLabel}
          onLoadedMetadata={() => ScrollTrigger.refresh()}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-ink/45" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brown via-brown/80 to-transparent"
        />
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow mb-6">{freedom.label}</p>
        <h2
          id="freedom-heading"
          aria-label={`${freedom.headlineLeft} ${freedom.headlineRight}`}
          className="flex flex-wrap justify-center gap-x-[0.25em] font-display text-[clamp(3.5rem,11vw,10rem)] font-medium leading-[0.9]"
        >
          <span aria-hidden="true" data-half-left className="inline-block">
            {freedom.headlineLeft}
          </span>
          <span aria-hidden="true" data-half-right className="inline-block">
            {freedom.headlineRight}
          </span>
        </h2>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-28 md:pb-20">
        <p data-freedom-body className="mx-auto max-w-[44ch] text-center text-xl leading-[1.6] md:text-2xl">
          {freedom.body}
        </p>
      </div>

      <VideoControl
        isPlaying={playback.isPlaying}
        onToggle={playback.toggle}
        label={freedom.videoLabel}
        className="absolute bottom-6 right-6 z-20"
      />
    </section>
  );
}
