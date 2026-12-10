import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { contactLink, socialLinks, type MegaMenu, type NavLinkItem } from '../../data/navigation';
import { SocialIcon } from './SocialIcon';

interface MegaMenuPanelProps {
  menu: MegaMenu;
  onNavigate: () => void;
}

/** One large menu link: internal routes use <Link>, external ones open a new tab. */
export function MenuLink({ link, onNavigate, className = '' }: { link: NavLinkItem; onNavigate: () => void; className?: string }) {
  const inner = (
    <>
      <span className="transition-transform duration-300 ease-out group-hover/link:translate-x-1 motion-reduce:transition-none">
        {link.label}
      </span>
      {link.external && (
        <>
          <ArrowUpRight
            aria-hidden="true"
            className="h-5 w-5 text-subtle transition-transform duration-300 ease-out group-hover/link:-translate-y-0.5 group-hover/link:translate-x-1.5 motion-reduce:transition-none"
          />
          <span className="sr-only">(opens in a new tab)</span>
        </>
      )}
    </>
  );
  const classes = `group/link inline-flex min-h-12 items-center gap-2 ${className}`;

  return link.external ? (
    <a href={link.to} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={classes}>
      {inner}
    </a>
  ) : (
    <Link to={link.to} onClick={onNavigate} className={classes}>
      {inner}
    </Link>
  );
}

/** The content of one open mega-menu: headline, link columns, feature card. */
export function MegaMenuPanel({ menu, onNavigate }: MegaMenuPanelProps) {
  return (
    <div className="mx-auto grid max-w-[90rem] grid-cols-12 gap-10 px-8 py-14 xl:gap-14 xl:px-12">
      {/* Left: headline, contact, socials */}
      <div data-mm-col className="col-span-4 flex flex-col justify-between gap-12">
        <p className="display text-[clamp(2.5rem,4vw,4rem)] leading-[1.02] text-charcoal">{menu.headline}</p>
        <div>
          <Link
            to={contactLink.to}
            onClick={onNavigate}
            className="group/link inline-flex min-h-12 items-center gap-2 text-lg font-bold text-charcoal"
          >
            {contactLink.label}
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 transition-transform duration-300 group-hover/link:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
          <ul aria-label="Social media" className="mt-3 flex gap-1">
            {socialLinks.map((social) => (
              <li key={social.platform}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} (opens in a new tab)`}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full text-muted transition-colors duration-300 hover:bg-milk hover:text-charcoal"
                >
                  <SocialIcon platform={social.platform} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Middle: link columns */}
      <div className="col-span-5 grid grid-cols-2 gap-8">
        {menu.columns.map((column) => (
          <div key={column.heading} data-mm-col>
            <p className="mb-3 text-lg text-subtle">{column.heading}</p>
            <ul>
              {column.links.map((link) => (
                <li key={`${link.label}-${link.to}`}>
                  <MenuLink link={link} onNavigate={onNavigate} className="text-[1.375rem] font-medium text-charcoal" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Right: feature card */}
      {menu.feature && (
        <div data-mm-col className="col-span-3">
          <Link to={menu.feature.to} onClick={onNavigate} className="group/card block rounded-3xl">
            <p className="mb-3 text-lg text-subtle">{menu.feature.eyebrow}</p>
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink">
              <img
                src={menu.feature.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[50%_30%] transition-transform duration-500 ease-out group-hover/card:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
            <p className="mt-4 font-display text-xl font-semibold leading-snug text-charcoal">{menu.feature.title}</p>
            <p className="mt-1 line-clamp-2 text-lg leading-snug text-subtle">{menu.feature.excerpt}</p>
          </Link>
        </div>
      )}
    </div>
  );
}
