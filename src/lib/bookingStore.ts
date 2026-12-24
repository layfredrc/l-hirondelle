import { useSyncExternalStore } from 'react'
import { bookingDefaults, bookingSamples, invitation } from '../data/content'
import { type BookingState, checkOnline, type Details, isBookableDay, addDays, parisNow, type Refusal, type Reservation, type ServiceId, type Settings, type Status, closureKey } from './booking'

/**
 * Stockage de la DÉMO : localStorage, donc propre à ce navigateur. Rien n'arrive au restaurant.
 * Seul fichier à remplacer par des appels au serveur ; les actions sont déjà asynchrones pour ça.
 */
const KEY = 'hirondelle:reservations-demo'

function samples(): BookingState {
  const now = parisNow()
  const days: string[] = []
  const empty: BookingState = { reservations: [], closures: [], settings: bookingDefaults }
  for (let d = now.date; days.length < 3; d = addDays(d, 1)) if (isBookableDay(empty, invitation.hours, d, now)) days.push(d)
  return { ...empty, reservations: bookingSamples.map(({ day, ...r }) => ({ ...r, id: crypto.randomUUID(), date: days[day], status: 'confirmed' })) }
}

function read(): BookingState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as BookingState) : null
  } catch {
    return null // stockage bloqué ou illisible : la démo vit en mémoire
  }
}

let state: BookingState = read() ?? samples()
const listeners = new Set<() => void>()

function commit(next: BookingState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // stockage bloqué : l'état reste en mémoire
  }
  listeners.forEach((l) => l())
}
/** Repart toujours de la dernière version enregistrée (un autre onglet a pu écrire). */
const latest = () => read() ?? state

if (!read()) commit(state)
// l'autre onglet (client ou restaurant) se met à jour sans recharger
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = latest()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useBooking = () => useSyncExternalStore(subscribe, () => state)

/** Réservation en ligne : contrôlée, confirmée aussitôt. */
export async function book(details: Details): Promise<{ ok: true; reservation: Reservation } | { ok: false; reason: Refusal }> {
  const s = latest()
  const reason = checkOnline(s, invitation.hours, details, parisNow())
  if (reason) {
    commit(s) // les créneaux affichés étaient périmés : on montre l'état réel
    return { ok: false, reason }
  }
  const reservation: Reservation = { ...details, name: details.name.trim(), phone: details.phone.trim(), note: details.note.trim(), id: crypto.randomUUID(), status: 'confirmed', source: 'site' }
  commit({ ...s, reservations: [...s.reservations, reservation] })
  return { ok: true, reservation }
}

/** Côté restaurant : pas de contrôle de capacité, la maison décide (le formulaire signale les créneaux complets). */
export async function saveByStaff(details: Details, id?: string) {
  const s = latest()
  commit({
    ...s,
    reservations: id
      ? s.reservations.map((r) => (r.id === id ? { ...r, ...details } : r))
      : [...s.reservations, { ...details, id: crypto.randomUUID(), status: 'confirmed', source: 'telephone' }],
  })
}
export async function setStatus(id: string, status: Status) {
  const s = latest()
  commit({ ...s, reservations: s.reservations.map((r) => (r.id === id ? { ...r, status } : r)) })
}
export async function setClosed(date: string, service: ServiceId, closed: boolean) {
  const s = latest()
  const key = closureKey(date, service)
  commit({ ...s, closures: [...s.closures.filter((c) => c !== key), ...(closed ? [key] : [])] })
}
export async function saveSettings(settings: Settings) {
  commit({ ...latest(), settings })
}
export async function resetDemo() {
  commit(samples())
}
