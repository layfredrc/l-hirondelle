import { useSyncExternalStore } from 'react'
import { bookingSamples, invitation } from '../data/content'
import { bookingDefaults } from '../data/hours'
import { bookingChange } from './changes'
import type { Connection, LoginResult } from './bookingStore'
import { type BookingState, type BookResult, checkOnline, type Details, isBookableDay, addDays, parisNow, type Reservation, type ServiceId, type Settings, type Status } from './booking'

/**
 * Stockage de la DÉMO : localStorage, donc propre à ce navigateur. Rien n'arrive au restaurant.
 * Mêmes fonctions que bookingApi.ts (serveur de test) ; bookingStore.ts choisit l'un ou l'autre.
 */
const KEY = 'hirondelle:reservations-demo'

function samples(): BookingState {
  const now = parisNow()
  const days: string[] = []
  const empty: BookingState = { reservations: [], closures: [], settings: bookingDefaults }
  for (let d = now.date; days.length < 3; d = addDays(d, 1)) if (isBookableDay(empty, invitation.hours, d, now)) days.push(d)
  return { ...empty, reservations: bookingSamples.map(({ day, ...r }) => ({ ...r, email: '', id: crypto.randomUUID(), date: days[day], status: 'confirmed' })) }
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
/** Toujours prête : rien à charger, pas de mot de passe. */
export const useConnection = (): Connection => 'ready'
export const connect = () => () => {}
export const refresh = async () => {}
export const login = async (): Promise<LoginResult> => 'ok'
export const logout: (() => Promise<void>) | null = null
export const useBooking = () => useSyncExternalStore(subscribe, () => state)
export const closuresNow = () => latest().closures

/** Réservation en ligne : contrôlée, confirmée aussitôt. */
export async function book(details: Details): Promise<BookResult> {
  const s = latest()
  const reason = checkOnline(s, invitation.hours, details, parisNow())
  if (reason) {
    commit(s) // les créneaux affichés étaient périmés : on montre l'état réel
    return { ok: false, reason }
  }
  const reservation: Reservation = { ...details, name: details.name.trim(), phone: details.phone.trim(), note: details.note.trim(), id: crypto.randomUUID(), status: 'confirmed', source: 'site' }
  commit({ ...s, reservations: [...s.reservations, reservation] })
  return { ok: true, reservation: { ...reservation, email: '' } } // rien n'est envoyé : la page n'annonce pas d'e-mail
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
export async function setStatus({ id }: Reservation, status: Status) {
  commit(bookingChange.status(id, status)(latest()))
}
export async function moveTime({ id }: Reservation, time: number) {
  commit(bookingChange.moved(id, time)(latest()))
}
export async function seat(r: Reservation) {
  commit(bookingChange.added(r)(latest()))
}
export async function setClosed(date: string, service: ServiceId, closed: boolean) {
  commit(bookingChange.closed(date, service, closed)(latest()))
}
export async function saveSettings(settings: Settings) {
  commit(bookingChange.settings(settings)(latest()))
}
export const resetDemo: (() => Promise<void>) | null = async () => {
  commit(samples())
}
