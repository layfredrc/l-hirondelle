import { lazy, Suspense, useState } from 'react'
import { contact, invitation } from '../../data/content'
import { openStatus } from '../../lib/openStatus'
import { RiceBowl } from '../Doodles'

// condition écrite en toutes lettres : le build publié la remplace par `false` et n'embarque rien de la démo
const BookingBar = import.meta.env.VITE_BOOKING === 'demo' ? lazy(() => import('../booking/BookingBar')) : null

const labelClass = 'text-sm uppercase tracking-[0.08em] text-ink-soft'
const valueClass = 'mt-1 text-lg'
const linkClass = 'mt-1 inline-flex min-h-11 items-center gap-2 text-lg text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/**
 * « Réserver » (section 7 de Fleur) : dessin, titre centré, une phrase, puis une rangée façon widget compact.
 * Mode démo : la barre de réservation en ligne (BookingBar) remplace la rangée.
 * Réservation par téléphone (docs/fleur-audit.md §10) : la rangée donne des faits, pas de faux champs de formulaire.
 */
export function Reserve() {
  const [status] = useState(() => openStatus(invitation.hours))
  const action = contact.phone
    ? { href: `tel:${contact.phone.tel}`, label: invitation.callCta, external: false }
    : { href: invitation.secondaryCta.href, label: invitation.secondaryCta.label, external: true }

  return (
    <section id="reserver" aria-labelledby="reserver-title" className="relative bg-paper px-6 pt-24 pb-20 text-ink md:px-10 md:pt-28 md:pb-28">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center text-center">
        <RiceBowl className="w-20 text-ink" />
        <h2 id="reserver-title" className="mt-6 max-w-[20ch] text-3xl text-balance uppercase md:text-[2.6rem] md:leading-tight">
          {invitation.heading}
        </h2>
        <p className="mt-5 text-ink-soft">{invitation.text}</p>
      </div>

      {BookingBar ? (
        <Suspense fallback={<div className="mt-14 h-80 md:h-20" />}>
          <BookingBar />
        </Suspense>
      ) : (
        <div className="mx-auto mt-14 grid max-w-[1120px] gap-8 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end md:gap-6">
          {contact.phone && (
            <div>
              <p className={labelClass}>{invitation.phoneLabel}</p>
              <a href={`tel:${contact.phone.tel}`} className={`${linkClass} tabular-nums`}>
                {contact.phone.display}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          )}
          <div>
            <p className={labelClass}>{invitation.todayLabel}</p>
            <p className={`${valueClass} flex min-h-11 items-center`}>{status}</p>
          </div>
          <div>
            <p className={labelClass}>{invitation.addressLabel}</p>
            <a href={invitation.secondaryCta.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {invitation.address.street}
              <span aria-hidden="true">↗</span>
              <span className="sr-only"> ({invitation.secondaryCta.label}, nouvel onglet)</span>
            </a>
          </div>
          <a
            href={action.href}
            {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex h-12 items-center justify-center gap-3 border border-ink px-6 text-base uppercase tracking-[0.06em] transition-colors duration-200 ease-in-out hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {action.label}
            <span aria-hidden="true">→</span>
            {action.external && <span className="sr-only"> (nouvel onglet)</span>}
          </a>
        </div>
      )}
    </section>
  )
}
