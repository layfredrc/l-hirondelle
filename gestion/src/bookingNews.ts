import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { staff } from '../../src/data/content'
import { longDate, type Reservation } from '../../src/lib/booking'
import { useBooking, useConnection } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { covers } from './words'

// réservations déjà connues de cet écran : seules les suivantes s'annoncent
let seen: Set<string> | null = null

const fromSite = (r: Reservation) => r.source === 'site' && r.status === 'confirmed'

function announce(fresh: Reservation[]) {
  const last = fresh[fresh.length - 1]
  toast(fresh.length > 1 ? staff.newBookings(fresh.length) : staff.newBooking(last.name, longDate(last.date), fmt(last.time), covers(last.party)), {
    id: 'reservations',
    duration: 10_000,
    action: { label: staff.see, onClick: () => { window.location.hash = `reservations/${last.date}` } },
  })
}

/** Une réservation prise sur le site s'affiche en message, sans son ; rend le nombre de celles pas encore vues. `onScreen` : l'agenda est ouvert. */
export function useBookingNews(onScreen: boolean) {
  const { reservations } = useBooking()
  const connection = useConnection()
  const [read, setRead] = useState<Set<string> | null>(null)
  useEffect(() => {
    if (connection !== 'ready') return
    const fresh = seen ? reservations.filter((r) => fromSite(r) && !seen?.has(r.id)) : []
    seen = new Set([...(seen ?? []), ...reservations.map((r) => r.id)])
    if (fresh.length > 0) announce(fresh)
  }, [reservations, connection])
  if (connection !== 'ready') return 0
  const unread = reservations.filter((r) => fromSite(r) && !read?.has(r.id)).length
  if (read && (unread === 0 || !onScreen)) return unread
  if (!read || unread > 0) setRead(new Set(reservations.map((r) => r.id)))
  return 0
}
