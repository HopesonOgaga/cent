import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { LockKeyhole, PhoneCall, ShieldCheck, type LucideIcon } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';
import {
  authStats,
  authTrust,
  brandHeadlines,
  brandImage,
  defaultBrandHeadline,
  type AuthStat,
  type TrustIconName,
} from '../../data/auth';

const TRUST_ICONS: Record<TrustIconName, LucideIcon> = {
  lock: LockKeyhole,
  shield: ShieldCheck,
  phone: PhoneCall,
};

const numberFormat = (decimals = 0): Intl.NumberFormat =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

function formatStat(stat: AuthStat, value: number): string {
  return `${stat.prefix ?? ''}${numberFormat(stat.decimals).format(value)}${stat.suffix ?? ''}`;
}

interface BrandPanelProps {
  /** Mobile: a compact banner (image + headline only). */
  compact?: boolean;
}

export function BrandPanel({ compact = false }: BrandPanelProps) {
  const root = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const headline = brandHeadlines[pathname] ?? defaultBrandHeadline;

  // Ken Burns zoom (20s loop) and stats counting up on load.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo('[data-kenburns]', { scale: 1 }, { scale: 1.12, duration: 20, ease: 'sine.inOut', repeat: -1, yoyo: true });

      gsap.utils.toArray<HTMLElement>('[data-stat-index]').forEach((el) => {
        const stat = authStats[Number(el.dataset.statIndex)];
        if (!stat) return;
        const counter = { value: 0 };
        el.textContent = formatStat(stat, 0);
        gsap.to(counter, {
          value: stat.value,
          duration: 1.8,
          delay: 0.3,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = formatStat(stat, stat.decimals ? counter.value : Math.round(counter.value));
          },
          onComplete: () => {
            el.textContent = formatStat(stat, stat.value);
          },
        });
      });
    },
    { scope: root },
  );

  // Soft fade when the headline changes (login ⇄ sign up).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo('[data-brand-headline]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
    },
    { scope: root, dependencies: [headline], revertOnUpdate: false },
  );

  if (compact) {
    return (
      <section ref={root} aria-label="About Steadfast" className="flex items-center gap-4 bg-milk px-5 py-4">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-t-full rounded-b-xl bg-ink">
          <img data-kenburns src={brandImage.src} alt="" className="h-full w-full object-cover object-[50%_30%]" />
        </div>
        <p data-brand-headline className="font-serif text-[1.375rem] font-semibold leading-tight text-charcoal">
          {headline}
        </p>
      </section>
    );
  }

  return (
    <section ref={root} aria-label="About Steadfast" className="flex h-full flex-col bg-milk px-10 py-12 xl:px-16 xl:py-14">
      <div className="relative mx-auto w-full max-w-md flex-1">
        <div className="relative h-full max-h-[46svh] min-h-[16rem] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-ink shadow-[0_30px_60px_-30px_rgb(17_17_17/0.45)]">
          <img
            data-kenburns
            src={brandImage.src}
            alt={brandImage.alt}
            className="h-full w-full object-cover object-[50%_30%] will-change-transform"
          />
        </div>
      </div>

      <p
        data-brand-headline
        className="mx-auto mt-10 max-w-md text-center font-serif text-[clamp(2rem,2.8vw,2.75rem)] font-semibold leading-[1.1] text-charcoal"
      >
        {headline}
      </p>

      <dl className="mx-auto mt-10 grid w-full max-w-lg grid-cols-3 gap-4 border-y border-line py-6 text-center">
        {authStats.map((stat, i) => (
          <div key={stat.label} className="flex flex-col-reverse gap-1">
            <dt className="text-lg text-subtle">{stat.label}</dt>
            <dd className="font-serif text-[2rem] font-semibold leading-none text-charcoal tabular-nums">
              <span className="sr-only">{formatStat(stat, stat.value)}</span>
              <span aria-hidden="true" data-stat-index={i}>
                {formatStat(stat, stat.value)}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mx-auto mt-6 flex w-full max-w-lg flex-wrap justify-center gap-x-6 gap-y-3">
        {authTrust.map((item) => {
          const Icon = TRUST_ICONS[item.icon];
          return (
            <li key={item.text} className="flex items-center gap-2 text-lg text-charcoal">
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.8} />
              {item.text}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
