import { bookingDefaults } from '../data/hours'
import type { BookingState, BookResult, Details, Reservation, ServiceId, Settings, Status } from './booking'
import type { LoginResult } from './bookingStore'
import { bookingChange } from './changes'
import { call, codeOf, remoteStore, requestIds } from './remote'

/**
 * Données venues du serveur de test (api/). Les clients ne reçoivent que les couverts pris, sans nom ni téléphone ;
 * la maison reçoit tout, après connexion.
 */
type View = 'public' | 'staff'
const REFRESH = { public: 60_000, staff: 20_000 }

let view: View = 'public'
const store = remoteStore<BookingState>({
  initial: { reservations: [], closures: [], settings: bookingDefaults },
  load: async () => (view === 'staff' ? (await call<{ state: BookingState }>('staff')).state : call<BookingState>('booking')),
  every: () => REFRESH[view],
  cleared: (s) => ({ ...s, reservations: [] }),
})
export const { use: useBooking, useConnection, refresh } = store
export function connect(next: View) {
  view = next
  return store.connect()
}

const ids = requestIds()
/** Sans l'adresse : corrigée après une coupure, elle remplace la première au lieu de créer une seconde réservation. */
const idOf = (d: Details) => ids.of({ ...d, email: '' })

export async function book(details: Details): Promise<BookResult> {
  try {
    let reservation: Reservation | null = null
    await store.change(async () => {
      const result = await call<{ reservation: Reservation; state: BookingState }>('booking', 'POST', { id: idOf(details), details })
      reservation = result.reservation
      return result.state
    })
    ids.done()
    return reservation ? { ok: true, reservation } : { ok: false, reason: 'network' }
  } catch (e) {
    const code = codeOf(e)
    if (code !== 'unavailable') return { ok: false, reason: code === 'invalid' ? 'invalid' : 'network' }
    await refresh() // on montre les créneaux réels avant de redemander l'heure
    return { ok: false, reason: 'unavailable' }
  }
}

/** Action de la maison ; lève une erreur si elle n'a pas été enregistrée. */
const act = (body: Record<string, unknown>, effect?: (s: BookingState) => BookingState) => store.change(async () => (await call<{ state: BookingState }>('staff', 'POST', body)).state, effect)

export async function saveByStaff(details: Details, id?: string) {
  await act({ action: id ? 'edit' : 'add', id: id ?? ids.of(details), details })
  if (!id) ids.done()
}
export const setStatus = ({ id, date }: Reservation, status: Status) => act({ action: 'status', id, date, status }, bookingChange.status(id, status))
/** Client qui prévient de son retard : l'heure change, sans e-mail (il vient d'appeler). */
export const moveTime = ({ id, date }: Reservation, time: number) => act({ action: 'move', id, date, time }, bookingChange.moved(id, time))
/** Client de passage, déjà assis. */
export const seat = (r: Reservation) => act({ action: 'add', id: r.id, details: r, seated: true }, bookingChange.added(r))
export const setClosed = (date: string, service: ServiceId, closed: boolean) => act({ action: 'closed', date, service, closed }, bookingChange.closed(date, service, closed))
export const saveSettings = (settings: Settings) => act({ action: 'settings', settings }, bookingChange.settings(settings))

export async function login(password: string): Promise<LoginResult> {
  try {
    await call('session', 'POST', { password })
  } catch (e) {
    const code = codeOf(e)
    return code === 'password' || code === 'busy' ? code : 'offline'
  }
  store.loading()
  await refresh()
  return 'ok'
}
export const logout: (() => Promise<void>) | null = async () => {
  await call('session', 'DELETE')
  store.expire()
}
export const resetDemo: (() => Promise<void>) | null = null
