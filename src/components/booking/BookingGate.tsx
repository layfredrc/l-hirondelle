import { useEffect, type ReactNode } from 'react'
import { booking, contact } from '../../data/content'
import { connect, useConnection } from '../../lib/bookingStore'

/** Attend les disponibilités avant d'afficher la réservation. Serveur muet : on renvoie vers le téléphone, jamais vers un formulaire mort. */
export function BookingGate({ children, fallback }: { children: ReactNode; fallback: (message: ReactNode) => ReactNode }) {
  const connection = useConnection()
  useEffect(() => connect('public'), [])
  if (connection === 'ready' || connection === 'stale') return children
  return fallback(
    <p role="status">
      {connection === 'loading' ? (
        booking.loading
      ) : (
        <>
          {booking.offline}{' '}
          {contact.phone && (
            <a href={`tel:${contact.phone.tel}`} className="whitespace-nowrap underline underline-offset-4">
              {contact.phone.display}
            </a>
          )}
        </>
      )}
    </p>,
  )
}
