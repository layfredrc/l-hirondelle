import { lazy, Suspense } from 'react'
import { invitation } from '../../data/content'
import { RiceBowl } from '../Doodles'

const BookingBar = lazy(() => import('../booking/BookingBar'))

/** « Réserver » (section 7 de Fleur) : dessin, titre centré, une phrase, puis la barre de réservation en ligne (serveur muet : le téléphone). */
export function Reserve() {
  return (
    <section id="reserver" aria-labelledby="reserver-title" className="relative bg-paper px-6 pt-24 pb-20 text-ink md:px-10 md:pt-28 md:pb-28">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center text-center">
        <RiceBowl className="w-20 text-ink" />
        <h2 id="reserver-title" className="mt-6 max-w-[20ch] text-3xl text-balance uppercase md:text-[2.6rem] md:leading-tight">
          {invitation.heading}
        </h2>
        <p className="mt-5 text-ink-soft">{invitation.text}</p>
      </div>

      <Suspense fallback={<div className="mt-14 h-80 md:h-20" />}>
        <BookingBar />
      </Suspense>
    </section>
  )
}
