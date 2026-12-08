import { useRef } from 'react';
import { gsap, useGSAP, MEDIA, EASE, readConditions, byBreakpoint } from '../lib/gsap';
import { useAutoplayVideo } from '../hooks/useAutoplayVideo';
import { VideoControl } from './VideoControl';
import { freedom, media } from '../content';

/**
 * Pinned on desktop AND mobile (shorter pin on mobile):
 * an expanding circle reveals the autoplaying video, the headline splits
 * apart and flips from ink to white, then the video shrinks back into a
 * rounded card and slides up with a slight blur as the section leaves.
 */
export function Freedom() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playback = useAutoplayVideo(videoRef);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          if (c.reduced) return;

          const spread = (): number => window.innerWidth * byBreakpoint(c, 0.12, 0.05);

          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: root.current,
                start: 'top top',
                end: byBreakpoint(c, '+=170%', '+=110%'),
                pin: true,
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(
              '[data-circle]',
              { clipPath: 'circle(8% at 50% 50%)' },
              { clipPath: 'circle(75% at 50% 50%)', ease: EASE.inOut, duration: 1 },
              0,
            )
            .fromTo('[data-veil]', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.2)
            .fromTo('[data-half-left]', { x: 0 }, { x: () => -spread(), ease: EASE.inOut, duration: 1 }, 0)
            .fromTo('[data-half-right]', { x: 0 }, { x: () => spread(), ease: EASE.inOut, duration: 1 }, 0)
            .fromTo('[data-headline]', { color: '#0e0e0c' }, { color: '#ffffff', duration: 0.3 }, 0.3)
            .from('[data-freedom-body]', { opacity: 0, y: 40, ease: EASE.out, duration: 0.35 }, 0.75)
            .to({}, { duration: 0.6 })
            .addLabel('out')
            .to(
              '[data-shell]',
              { scale: byBreakpoint(c, 0.82, 0.88), borderRadius: 32, yPercent: -8, filter: 'blur(4px)', ease: EASE.inOut, duration: 0.5 },
              'out',
            )
            .to('[data-headline], [data-freedom-body], [data-freedom-control]', { opacity: 0, duration: 0.3 }, 'out');
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="freedom-heading" className="relative h-[100svh] min-h-[600px] overflow-hidden">
      <div data-shell className="absolute inset-0 overflow-hidden will-change-transform">
        <div data-circle className="absolute inset-0 bg-ink will-change-[clip-path]">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={media.droneVideo}
            poster={media.dronePoster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={freedom.videoLabel}
          />
          <div data-veil aria-hidden="true" className="absolute inset-0 bg-ink/45" />
        </div>
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-48 text-center md:pb-28">
        <h2
          id="freedom-heading"
          data-headline
          aria-label={`${freedom.headlineLeft} ${freedom.headlineRight}`}
          className="display flex flex-wrap justify-center gap-x-[0.28em] text-[clamp(3.5rem,11vw,10.5rem)] leading-[0.9] text-white"
        >
          <span aria-hidden="true" data-half-left className="inline-block">
            {freedom.headlineLeft}
          </span>
          <span aria-hidden="true" data-half-right className="inline-block">
            {freedom.headlineRight}
          </span>
        </h2>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-6 md:pb-10">
        <div data-freedom-body className="glass mx-auto max-w-2xl rounded-[1.75rem] p-6 text-center md:p-8">
          <p className="label mb-3">{freedom.label}</p>
          <p className="text-xl leading-[1.6] md:text-[1.375rem]">{freedom.body}</p>
        </div>
      </div>

      <div data-freedom-control className="absolute right-4 top-24 z-20 md:right-8 md:top-28">
        <VideoControl isPlaying={playback.isPlaying} onToggle={playback.toggle} label={freedom.videoLabel} />
      </div>
    </section>
  );
}
