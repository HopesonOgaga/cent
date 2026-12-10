import { useRef } from 'react';
import { gsap, useGSAP, MEDIA, EASE, readConditions, byBreakpoint } from '../lib/gsap';
import { SplitText } from '../lib/splitText';
import { useAutoplayVideo } from '../hooks/useAutoplayVideo';
import { VideoControl } from './VideoControl';
import { NodeNetwork } from './NodeNetwork';
import { media, reassurance } from '../content';

/**
 * Autoplaying herd video.
 * Scroll in: a rounded card expands to full-bleed.
 * Pinned: the message brightens word by word.
 * Scroll out: the video zooms away into the page (scale, rounded corners, dim).
 */
export function Reassurance() {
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

          const inset = byBreakpoint(c, '8%', '5%');
          const radius = byBreakpoint(c, '32px', '24px');

          // Scroll in: rounded card → full-bleed.
          gsap.fromTo(
            '[data-frame]',
            { clipPath: `inset(${inset} ${inset} ${inset} ${inset} round ${radius})` },
            {
              clipPath: 'inset(0% 0% 0% 0% round 0px)',
              ease: 'none',
              scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: 0.6 },
            },
          );

          // Pinned: words brighten, then the video zooms away.
          gsap
            .timeline({
              scrollTrigger: {
                trigger: root.current,
                start: 'top top',
                end: byBreakpoint(c, '+=140%', '+=100%'),
                pin: true,
                scrub: 0.6,
              },
            })
            .from('[data-panel]', { y: 60, opacity: 0, duration: 0.15, ease: EASE.out })
            .fromTo('.split-word', { opacity: 0.15 }, { opacity: 1, ease: 'none', stagger: 0.02, duration: 0.1 }, 0.1)
            .to({}, { duration: 0.1 })
            .addLabel('out')
            .to('[data-frame-inner]', { scale: 0.85, borderRadius: radius, yPercent: -6, ease: EASE.inOut, duration: 0.3 }, 'out')
            .to('[data-dim]', { opacity: 0.35, ease: 'none', duration: 0.3 }, 'out')
            .to('[data-panel]', { yPercent: -30, opacity: 0, ease: EASE.inOut, duration: 0.25 }, 'out+=0.05');
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="reassure-heading" className="relative h-[100svh] min-h-[600px]">
      <div data-frame className="absolute inset-0 will-change-[clip-path]">
        <div data-frame-inner className="absolute inset-0 overflow-hidden bg-ink will-change-transform">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={media.herdVideo}
            poster={media.herdPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={reassurance.videoLabel}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/50 via-transparent to-transparent" />
          <NodeNetwork />
          <div data-dim aria-hidden="true" className="absolute inset-0 bg-ink opacity-0" />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-4 pb-24 md:px-10 md:pb-16">
        <div data-panel className="glass max-w-3xl rounded-[2rem] p-7 md:p-12">
          <p className="label mb-4">{reassurance.label}</p>
          <h2 id="reassure-heading" className="display text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[0.98]">
            {reassurance.heading}
          </h2>
          <SplitText
            as="p"
            mask={false}
            text={reassurance.message}
            className="mt-6 max-w-[42ch] text-xl leading-[1.6] md:text-[1.5rem] md:leading-[1.55]"
          />
        </div>
      </div>

      <VideoControl
        isPlaying={playback.isPlaying}
        onToggle={playback.toggle}
        label={reassurance.videoLabel}
        className="absolute bottom-6 right-4 z-20 md:right-8"
      />
    </section>
  );
}
