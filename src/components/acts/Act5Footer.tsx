import { lazy, Suspense, useRef } from 'react'
import { about, bookingHref, contact, hero, invitation, nav, orderHref, secretMenu } from '../../data/content'
import { loopDrawings, useMotion } from '../../lib/motion'
import { type Page, sectionHref } from '../../lib/page'
import { Swallow } from '../Doodles'

// à part : les fermetures viennent du serveur, le footer ne les attend pas
const ClosureNotice = lazy(() => import('../ClosureNotice').catch(() => ({ default: () => null })))

const labelClass = 'text-sm uppercase tracking-[0.08em] text-ink'
const linkClass = 'inline-flex min-h-11 items-center uppercase tracking-[0.06em] transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/** Une section de l'accueil, ou une page du site. */
const links: ({ label: string; section: string } | { label: string; page: Page; href: string })[] = [
  { label: 'La maison', section: '#maison' },
  { label: about.label, page: 'a-propos', href: about.href },
  { label: nav.menuLabel, page: 'carte', href: nav.menuHref },
  { label: secretMenu.title, section: '#carte-secrete' },
  { label: nav.orderLabel, page: 'commander', href: orderHref },
  { label: nav.reserveLabel, page: 'reservation', href: bookingHref },
]

/**
 * Footer en quatre colonnes (grammaire de Fleur) : le nom et l'hirondelle qui respire, la navigation,
 * l'adresse et l'accès (#acces, ancre du header), les horaires. Les actions sont dans « Réserver », juste au-dessus.
 */
export function Act5Footer({ page }: { page: Page }) {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, loopDrawings)
  return (
    <footer ref={ref} className="text-ink">
      <div className="mx-auto grid max-w-[1440px] gap-12 border-t border-ink/15 px-6 pt-16 pb-10 md:grid-cols-[1.2fr_1fr_1fr_1fr] md:gap-10 md:px-10 md:pt-20">
        <div>
          <p className="inline-block border-b-2 border-ink pb-0.5 font-display text-xl font-light tracking-[0.32em] uppercase">{hero.title}</p>
          <Swallow data-loop="breathe-y" className="mt-8 w-40 text-ink md:w-52" />
        </div>

        <nav aria-labelledby="footer-nav">
          <h2 id="footer-nav" className={labelClass}>
            {invitation.navLabel}
          </h2>
          <ul className="mt-2">
            {links.map((l) => (
              <li key={l.label}>
                {/* page courante : en couleur d'accent, comme chez Fleur */}
                <a
                  href={'section' in l ? sectionHref(page, l.section) : l.href}
                  aria-current={'page' in l && l.page === page ? 'page' : undefined}
                  className={`${linkClass} aria-[current=page]:text-cobalt`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div id="acces">
          <h2 className={labelClass}>{invitation.eyebrow}</h2>
          <address className="mt-3 leading-relaxed not-italic">
            <a href={contact.mapsHref} target="_blank" rel="noopener noreferrer" className="hover:text-cobalt">
              {invitation.address.street}
              <br />
              {invitation.address.city}
              <span className="sr-only"> (Google Maps, nouvel onglet)</span>
            </a>
          </address>
          <p className="mt-2 leading-relaxed text-ink-soft">{invitation.text}</p>
          <h3 className={`${labelClass} mt-8`}>{invitation.accessLabel}</h3>
          <ul className="mt-3 space-y-1 leading-relaxed">
            {invitation.access.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={labelClass}>{invitation.hoursLabel}</h2>
          <dl className="mt-3 space-y-3 leading-relaxed">
            {invitation.hours.map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd className="text-ink-soft tabular-nums">{row.slots.join(' · ')}</dd>
              </div>
            ))}
          </dl>
          <Suspense>
            <ClosureNotice />
          </Suspense>
          {contact.phone && (
            <a href={`tel:${contact.phone.tel}`} className={`${linkClass} mt-4 tabular-nums`}>
              {contact.phone.display}
            </a>
          )}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-6 pb-8 text-sm text-ink-soft md:flex-row md:justify-between md:px-10">
        <span>{invitation.closing}</span>
        <span>
          {invitation.address.street} · {invitation.address.city}
        </span>
      </div>
    </footer>
  )
}
