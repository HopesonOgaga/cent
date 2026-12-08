import { useRef, useState } from 'react';
import { gsap, useGSAP, MEDIA, EASE, readConditions } from '../lib/gsap';
import { features } from '../content';

/**
 * Desktop: pinned, vertical scroll drives a horizontal track.
 * Mobile / reduced motion: panels stack (via the `md:motion-safe:` classes),
 * so layout never depends on JavaScript having run.
 */
export function FeatureTour() {
  const root = useRef<HTMLElement>(null);
  const total = features.items.length;
  const [step, setStep] = useState(1);
  const stepRef = useRef(1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const { desktop, mobile } = readConditions(ctx);
          const panels = gsap.utils.toArray<HTMLElement>('[data-panel]');

          if (desktop) {
            const pinEl = root.current?.querySelector<HTMLElement>('[data-tour-pin]');
            const track = root.current?.querySelector<HTMLElement>('[data-track]');
            const bar = root.current?.querySelector<HTMLElement>('[data-progress]');
            if (!pinEl || !track) return;

            const distance = (): number => Math.max(0, track.scrollWidth - window.innerWidth);

            const horizontal = gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: pinEl,
                start: 'top top',
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 0.8,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  if (bar) gsap.set(bar, { scaleX: self.progress });
                  const next = Math.min(total, Math.floor(self.progress * total) + 1);
                  if (next !== stepRef.current) {
                    stepRef.current = next;
                    setStep(next);
                  }
                },
              },
            });

            panels.forEach((panel) => {
              const frame = panel.querySelector<HTMLElement>('[data-panel-frame]');
              const img = panel.querySelector<HTMLElement>('[data-panel-img]');
              if (frame) {
                gsap.fromTo(
                  frame,
                  { clipPath: 'inset(100% 0% 0% 0%)' },
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    ease: EASE.out,
                    scrollTrigger: {
                      trigger: panel,
                      containerAnimation: horizontal,
                      start: 'left 90%',
                      end: 'left 40%',
                      scrub: true,
                    },
                  },
                );
              }
              if (img) {
                gsap.fromTo(
                  img,
                  { xPercent: -6 },
                  {
                    xPercent: 6,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: panel,
                      containerAnimation: horizontal,
                      start: 'left right',
                      end: 'right left',
                      scrub: true,
                    },
                  },
                );
              }
            });

            return () => {
              stepRef.current = 1;
              setStep(1);
            };
          }

          if (mobile) {
            panels.forEach((panel) => {
              const frame = panel.querySelector<HTMLElement>('[data-panel-frame]');
              const text = panel.querySelector<HTMLElement>('[data-panel-text]');
              const trigger = { trigger: panel, start: 'top 85%' };
              if (frame) {
                gsap.fromTo(
                  frame,
                  { clipPath: 'inset(100% 0% 0% 0%)' },
                  { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE.expo, scrollTrigger: trigger },
                );
              }
              if (text) {
                gsap.from(text, { opacity: 0, y: 30, duration: 1.1, delay: 0.2, ease: EASE.out, scrollTrigger: trigger });
              }
            });
          }
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how-it-works" aria-labelledby="tour-heading" className="relative bg-ink">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-32 md:px-10 md:pt-40">
        <p className="eyebrow mb-5">{features.label}</p>
        <h2 id="tour-heading" className="font-display text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95]">
          {features.heading}
        </h2>
        <p className="mt-6 max-w-[60ch] text-xl leading-[1.6]">{features.intro}</p>
      </div>

      <div
        data-tour-pin
        className="relative md:motion-safe:flex md:motion-safe:h-[100svh] md:motion-safe:flex-col md:motion-safe:overflow-hidden"
      >
        {/* Progress — desktop horizontal mode only */}
        <div className="hidden items-center gap-6 px-10 pb-4 pt-24 md:motion-safe:flex">
          <p className="eyebrow whitespace-nowrap">
            Step {step} of {total}
          </p>
          <div aria-hidden="true" className="h-[2px] flex-1 bg-cream/20">
            <div data-progress className="h-full origin-left scale-x-0 bg-cream" />
          </div>
        </div>

        <ol
          data-track
          className="flex flex-col gap-24 px-6 pb-32 md:px-10 md:motion-safe:w-max md:motion-safe:flex-1 md:motion-safe:flex-row md:motion-safe:items-center md:motion-safe:gap-[6vw] md:motion-safe:pb-12 md:motion-safe:pr-[14vw]"
        >
          {features.items.map((feature, i) => (
            <li
              key={feature.number}
              data-panel
              className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-12 md:motion-safe:w-[80vw] lg:motion-safe:w-[70vw]"
            >
              <div
                data-panel-frame
                className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brown md:aspect-auto md:h-[60vh]"
              >
                <img
                  data-panel-img
                  src={feature.image.src}
                  alt={feature.image.alt}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 h-full w-full scale-[1.15] object-cover ${feature.image.graded ? 'grade-brown' : ''}`}
                  style={{ objectPosition: feature.image.objectPosition }}
                />
                {feature.image.graded && (
                  <div aria-hidden="true" className="absolute inset-0 bg-brown mix-blend-color" />
                )}
              </div>

              <div data-panel-text className="max-w-[34rem]">
                <p className="eyebrow md:motion-safe:hidden">
                  Step {i + 1} of {total}
                </p>
                <p aria-hidden="true" className="mt-2 font-display text-7xl font-medium leading-none md:text-8xl">
                  {feature.number}
                </p>
                <h3 className="mt-6 font-display text-[clamp(2.25rem,3.6vw,3.5rem)] font-medium leading-[1.05]">
                  {feature.title}
                </h3>
                <p className="mt-5 text-xl leading-[1.6]">{feature.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
