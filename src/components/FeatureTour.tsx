import { useRef, useState } from 'react';
import { gsap, useGSAP, ScrollTrigger, MEDIA, EASE, readConditions } from '../lib/gsap';
import { FeatureMock } from './FeatureMock';
import { features } from '../content';

/*
 * Layout is CSS-first so nothing depends on JavaScript having run:
 * - default (no JS, reduced motion): a simple vertical list of cards;
 * - mobile with motion: the same cards become sticky "stacking cards";
 * - desktop with motion: JS sets data-layout="row" and the track pins and
 *   scrolls horizontally.
 */
export function FeatureTour() {
  const root = useRef<HTMLElement>(null);
  const total = features.items.length;
  const [step, setStep] = useState(1);
  const stepRef = useRef(1);

  const updateStep = (next: number): void => {
    const clamped = Math.min(total, Math.max(1, next));
    if (clamped === stepRef.current) return;
    stepRef.current = clamped;
    setStep(clamped);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        MEDIA,
        (ctx) => {
          const c = readConditions(ctx);
          const section = root.current;
          if (c.reduced || !section) return;

          const panels = gsap.utils.toArray<HTMLElement>('[data-panel]');
          const bar = section.querySelector<HTMLElement>('[data-progress]');

          if (c.desktop) {
            section.dataset.layout = 'row';
            const pinEl = section.querySelector<HTMLElement>('[data-tour-pin]');
            const track = section.querySelector<HTMLElement>('[data-track]');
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
                  updateStep(Math.floor(self.progress * total * 0.999) + 1);
                },
              },
            });

            panels.forEach((panel) => {
              const frame = panel.querySelector<HTMLElement>('[data-panel-frame]');
              const img = panel.querySelector<HTMLElement>('[data-panel-img]');
              const mock = panel.querySelector<HTMLElement>('[data-panel-mock]');
              if (frame) {
                gsap.fromTo(
                  frame,
                  { clipPath: 'inset(100% 0% 0% 0% round 1.5rem)' },
                  {
                    clipPath: 'inset(0% 0% 0% 0% round 1.5rem)',
                    ease: EASE.out,
                    scrollTrigger: { trigger: panel, containerAnimation: horizontal, start: 'left 95%', end: 'left 45%', scrub: true },
                  },
                );
              }
              if (img) {
                gsap.fromTo(
                  img,
                  { xPercent: -7 },
                  {
                    xPercent: 7,
                    ease: 'none',
                    scrollTrigger: { trigger: panel, containerAnimation: horizontal, start: 'left right', end: 'right left', scrub: true },
                  },
                );
              }
              if (mock) {
                gsap.from(mock, {
                  y: 60,
                  opacity: 0,
                  ease: EASE.out,
                  scrollTrigger: { trigger: panel, containerAnimation: horizontal, start: 'left 75%', end: 'left 40%', scrub: true },
                });
              }
            });

            return () => {
              delete section.dataset.layout;
              updateStep(1);
            };
          }

          // Mobile: sticky stacking cards. The card underneath scales down and darkens.
          panels.forEach((panel, i) => {
            const card = panel.querySelector<HTMLElement>('[data-card]');
            const dim = panel.querySelector<HTMLElement>('[data-card-dim]');
            const frame = panel.querySelector<HTMLElement>('[data-panel-frame]');
            const img = panel.querySelector<HTMLElement>('[data-panel-img]');
            const next = panels[i + 1];

            if (next && card) {
              const stack = { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true };
              gsap.to(card, { scale: 0.9, ease: 'none', scrollTrigger: stack });
              if (dim) gsap.to(dim, { opacity: 0.45, ease: 'none', scrollTrigger: stack });
            }
            if (frame) {
              gsap.fromTo(
                frame,
                { clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
                {
                  clipPath: 'inset(0% 0% 0% 0% round 1.25rem)',
                  ease: 'none',
                  scrollTrigger: { trigger: panel, start: 'top 95%', end: 'top 35%', scrub: 0.5 },
                },
              );
            }
            if (img) {
              gsap.fromTo(
                img,
                { yPercent: -6 },
                { yPercent: 6, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } },
              );
            }
            ScrollTrigger.create({
              trigger: panel,
              start: 'top 55%',
              onEnter: () => updateStep(i + 1),
              onLeaveBack: () => updateStep(i),
            });
          });

          if (bar) {
            gsap.fromTo(
              bar,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: { trigger: '[data-track]', start: 'top 55%', end: 'bottom bottom', scrub: true },
              },
            );
          }

          return () => updateStep(1);
        },
        root,
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how-it-works" aria-labelledby="tour-heading" className="group/tour relative">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-32 md:px-10 md:pb-16 md:pt-40">
        <p className="label mb-5">{features.label}</p>
        <h2 id="tour-heading" className="display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95]">
          {features.heading}
        </h2>
        <p className="mt-6 max-w-[52ch] text-xl leading-[1.6]">{features.intro}</p>
      </div>

      <div
        data-tour-pin
        className="relative group-data-[layout=row]/tour:flex group-data-[layout=row]/tour:h-[100svh] group-data-[layout=row]/tour:flex-col group-data-[layout=row]/tour:justify-center group-data-[layout=row]/tour:overflow-hidden"
      >
        {/* Progress: sticky on mobile, pinned with the track on desktop. Each card also states its step. */}
        <div
          aria-hidden="true"
          className="z-20 mx-4 mb-4 flex items-center gap-4 rounded-full border border-ink/10 bg-milk/90 px-5 py-3 backdrop-blur-xl motion-reduce:hidden max-md:sticky max-md:top-3 md:mx-10 md:mb-8 md:bg-transparent md:px-0 md:backdrop-blur-none md:border-0 group-data-[layout=row]/tour:mx-10"
        >
          <p className="label whitespace-nowrap tabular-nums">
            Step {step} of {total}
          </p>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-ink/15">
            <div data-progress className="h-full origin-left scale-x-0 bg-ink" />
          </div>
        </div>

        <ol
          data-track
          className="flex flex-col gap-6 px-4 pb-28 md:gap-10 md:px-10 group-data-[layout=row]/tour:w-max group-data-[layout=row]/tour:flex-row group-data-[layout=row]/tour:items-stretch group-data-[layout=row]/tour:gap-[4vw] group-data-[layout=row]/tour:pb-0 group-data-[layout=row]/tour:pr-[12vw]"
        >
          {features.items.map((feature, i) => (
            <li
              key={feature.number}
              data-panel
              className="max-md:motion-safe:sticky max-md:motion-safe:top-[5.5rem]"
            >
              <article
                data-card
                className="relative origin-top overflow-hidden rounded-[2rem] border border-ink/10 bg-milk p-3 will-change-transform md:grid md:grid-cols-[1fr_1fr] md:items-center md:gap-12 md:p-5 group-data-[layout=row]/tour:w-[78vw] lg:group-data-[layout=row]/tour:w-[68vw]"
              >
                <div
                  data-panel-frame
                  className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-ink md:aspect-[4/5] group-data-[layout=row]/tour:aspect-auto group-data-[layout=row]/tour:h-[64svh]"
                >
                  <img
                    data-panel-img
                    src={feature.image.src}
                    alt={feature.image.alt}
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full scale-[1.16] object-cover ${feature.image.graded ? 'grade-mono' : ''}`}
                    style={{ objectPosition: feature.image.objectPosition }}
                  />
                  <div data-panel-mock className="absolute bottom-3 right-3 flex origin-bottom-right justify-end max-md:scale-[0.8] md:bottom-6 md:right-6">
                    <FeatureMock kind={feature.mock} />
                  </div>
                </div>

                <div className="px-2 pb-3 pt-5 md:p-0 md:pr-6">
                  <p className="label">
                    <span aria-hidden="true">{feature.number} / 0{total}</span>
                    <span className="sr-only">
                      Step {i + 1} of {total}
                    </span>
                  </p>
                  <h3
                    id={`feature-${feature.number}`}
                    className="display mt-3 text-[clamp(1.75rem,3.4vw,3.25rem)] leading-[1.02] md:mt-5"
                  >
                    {feature.title}
                  </h3>
                  <p className="mt-3 max-w-[40ch] text-lg leading-[1.6] md:mt-5 md:text-xl">{feature.body}</p>
                </div>

                <div data-card-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
