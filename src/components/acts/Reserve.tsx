import { useState } from 'react'
import { contact, invitation, ui } from '../../data/content'
import { invitation as frInvitation } from '../../data/content.fr'
import { locale } from '../../lib/locale'
import { openStatus } from '../../lib/openStatus'
import { RiceBowl } from '../Doodles'

const labelClass = 'text-sm uppercase tracking-[0.08em] text-ink-soft'
const valueClass = 'mt-1 text-lg'
const linkClass = 'mt-1 inline-flex min-h-11 items-center gap-2 text-lg text-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt'

/**
 * « Réserver » (section 7 de Fleur) : dessin, titre centré, une phrase, puis une rangée façon widget compact.
 * Réservation par téléphone (docs/fleur-audit.md §10) : la rangée donne des faits, pas de faux champs de formulaire.
 */
export function Reserve() {
  const [status] = useState(() => openStatus(frInvitation.hours, undefined, locale))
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
            <span className="sr-only"> ({invitation.secondaryCta.label}) {ui.newTab}</span>
          </a>
        </div>
        <a
          href={action.href}
          {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="inline-flex h-12 items-center justify-center gap-3 border border-ink px-6 text-base uppercase tracking-[0.06em] transition-colors duration-200 ease-in-out hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {action.label}
          <span aria-hidden="true">→</span>
          {action.external && <span className="sr-only"> {ui.newTab}</span>}
        </a>
      </div>
    </section>
  )
}
