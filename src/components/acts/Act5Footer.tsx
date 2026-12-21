import { useRef } from 'react'
import { contact, hero, invitation, nav } from '../../data/content'
import { loopDrawings, useMotion } from '../../lib/motion'
import { Swallow } from '../Doodles'

const labelClass = 'text-sm uppercase tracking-[0.08em] text-ink'
const linkClass =
  'group inline-flex min-h-11 items-center gap-3 uppercase tracking-[0.06em] text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/**
 * Footer « venir » : le nom souligné et l'hirondelle au trait à gauche, puis adresse, horaires, accès,
 * et les actions (appeler dès qu'un numéro existe, itinéraire). #reserver et #acces sont les ancres du header.
 */
export function Act5Footer() {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, loopDrawings)
  return (
    <footer ref={ref} id="reserver" aria-labelledby="reserver-title" className="text-ink">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 pt-20 pb-10 md:grid-cols-[1.2fr_1fr_1fr_1fr] md:gap-10 md:px-10 md:pt-24">
        <div>
          <p className="inline-block border-b-2 border-ink pb-0.5 font-display text-xl font-light tracking-[0.32em] uppercase">{hero.title}</p>
          <Swallow data-loop="breathe-y" className="mt-8 w-40 text-ink md:w-52" />
        </div>

        <div id="acces">
          <h2 id="reserver-title" className={labelClass}>
            {invitation.eyebrow}
          </h2>
          <address className="mt-3 leading-relaxed not-italic">
            {invitation.address.street}
            <br />
            {invitation.address.city}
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
          <h3 className={labelClass}>{invitation.hoursLabel}</h3>
          <dl className="mt-3 space-y-3 leading-relaxed">
            {invitation.hours.map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd className="text-ink-soft tabular-nums">{row.slots.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col items-start gap-1">
          <h3 className={labelClass}>{invitation.title}</h3>
          {contact.phone && (
            <a href={`tel:${contact.phone.tel}`} className={`${linkClass} mt-2`}>
              {invitation.callCta} · <span className="tabular-nums">{contact.phone.display}</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
          <a href={invitation.secondaryCta.href} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-2`}>
            {invitation.secondaryCta.label}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
          <a href={contact.mapsHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {invitation.mapLabel}
            <span aria-hidden="true">↗</span>
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
          <a href="#la-carte" className={linkClass}>
            {nav.menuLabel}
            <span aria-hidden="true">→</span>
          </a>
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
