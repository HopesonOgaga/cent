import { useRef } from "react";
import {
  gsap,
  useGSAP,
  MEDIA,
  EASE,
  readConditions,
  byBreakpoint,
} from "../lib/gsap";
import { SplitText } from "../lib/splitText";
import { useAutoplayVideo } from "../hooks/useAutoplayVideo";
import { VideoControl } from "./VideoControl";
import { scrambleTo } from "../hooks/useScrambleText";
import { hero, media } from "../content";

export function Hero() {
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

          if (c.reduced) {
            gsap.from("[data-hero-fade]", {
              opacity: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: EASE.out,
            });
            return;
          }

          // 1. Load: the video emerges from the dark, the words rise.
          gsap
            .timeline({ defaults: { ease: EASE.out } })
            .fromTo(
              "[data-hero-video]",
              { scale: 1.15, filter: "brightness(0.2)" },
              {
                scale: 1,
                filter: "brightness(1)",
                duration: 2.5,
                ease: EASE.expo,
              },
            )
            .from(
              ".split-line",
              { yPercent: 110, duration: 1.3, stagger: 0.14, ease: EASE.expo },
              0.4,
            )
            .from(
              "[data-hero-sub], [data-hero-actions]",
              { opacity: 0, y: 24, duration: 1, stagger: 0.12 },
              1,
            )
            .from("[data-scroll-cue]", { opacity: 0, duration: 1 }, 1.6)
            // The last line ("held steady.") decodes from glyphs as it rises.
            .add(() => {
              const lines = gsap.utils.toArray<HTMLElement>(".split-line");
              const last = lines[lines.length - 1];
              if (last) scrambleTo(last, last.textContent ?? "", { duration: 0.8 });
            }, 0.75);

          gsap.fromTo(
            "[data-scroll-line]",
            { scaleY: 0, transformOrigin: "50% 0%" },
            {
              scaleY: 1,
              duration: 1.6,
              ease: EASE.inOut,
              repeat: -1,
              yoyo: true,
            },
          );

          // 2. Scroll: the video eases toward the viewer, the copy drifts up and fades.
          gsap
            .timeline({
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            })
            .to(
              "[data-hero-bg]",
              { scale: byBreakpoint(c, 1.12, 1.06), ease: "none" },
              0,
            )
            .to(
              "[data-hero-copy]",
              { y: byBreakpoint(c, -120, -60), opacity: 0, ease: "none" },
              0,
            )
            .to(
              "[data-scroll-cue]",
              { opacity: 0, ease: "none", duration: 0.2 },
              0,
            );
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="hero"
      aria-labelledby="hero-heading"
      className="on-dark relative flex h-[100svh] min-h-[640px] items-center justify-center overflow-hidden bg-ink text-white"
    >
      {/* Background video */}
      <div data-hero-bg className="absolute inset-0 will-change-transform">
        <video
          ref={videoRef}
          data-hero-video
          className="h-full w-full object-cover"
          src={media.heroVideo}
          poster={media.heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={hero.videoLabel}
        />
        {/* Ink veil so white text stays readable over any frame. */}
        <div aria-hidden="true" className="absolute inset-0 bg-ink/55" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-ink/40 via-transparent to-ink/60"
        />
      </div>

      {/* Centred copy */}
      <div
        data-hero-copy
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-5 text-center md:px-10"
      >
        <SplitText
          as="h1"
          id="hero-heading"
          by="lines"
          text={hero.headline}
          className="display w-full text-center text-[clamp(1rem,7.5vw,8.5rem)] leading-[1]"
        />
        <p
          data-hero-sub
          data-hero-fade
          className="mx-auto blur-[0.67px] mt-8 max-w-[38ch] text-xl leading-[1.6] md:text-[1.375rem]"
        >
          {hero.subheading}
        </p>
      </div>

      <div
        data-scroll-cue
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-8 z-10 mx-auto hidden w-fit flex-col items-center gap-3 md:flex"
      >
        {/* Negative right margin cancels the trailing letter-spacing so the text sits truly centred. */}
        <span className="label -mr-[0.16em]">{hero.scrollLabel}</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/25">
          <span data-scroll-line className="absolute inset-0 bg-white" />
        </span>
      </div>

      <VideoControl
        isPlaying={playback.isPlaying}
        onToggle={playback.toggle}
        label={hero.videoLabel}
        className="absolute bottom-6 right-4 z-20 md:right-8"
      />
    </section>
  );
}
