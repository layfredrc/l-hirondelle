import { useEffect } from 'react'
import { connect, useBooking } from './bookingStore'

/** Fermetures décidées par la maison, tenues à jour. Serveur muet : aucune, le site garde ses horaires habituels. */
export function useClosures() {
  useEffect(() => connect('public'), [])
  return useBooking().closures
}
