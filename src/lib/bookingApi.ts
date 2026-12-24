import { useSyncExternalStore } from 'react'
import { bookingDefaults } from '../data/hours'
import type { BookingState, BookResult, Details, Reservation, ServiceId, Settings, Status } from './booking'
import type { Connection, LoginResult } from './bookingStore'

/**
 * Données venues du serveur de test (api/). Les clients ne reçoivent que les couverts pris, sans nom ni téléphone ;
 * la maison reçoit tout, après connexion. L'écran se met à jour tout seul tant qu'il est visible.
 */
type View = 'public' | 'staff'
const REFRESH = { public: 60_000, staff: 20_000 }

let view: View = 'public'
let state: BookingState = { reservations: [], closures: [], settings: bookingDefaults }
let connection: Connection = 'loading'
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useBooking = () => useSyncExternalStore(subscribe, () => state)
export const useConnection = () => useSyncExternalStore(subscribe, () => connection)

class ApiError extends Error {}

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await response.json()) as T & { error?: string }
  if (!response.ok) throw new ApiError(data.error ?? 'server')
  return data
}

function show(next: BookingState) {
  state = next
  connection = 'ready'
  emit()
}

// Avance au début et à la fin de chaque action : une lecture qui en a croisé une peut être périmée, on ne l'affiche pas.
let epoch = 0
async function change(request: () => Promise<BookingState>) {
  const mine = ++epoch
  try {
    const next = await request()
    if (epoch === mine) show(next)
    else setTimeout(() => void refresh()) // deux actions se sont croisées : on relit
  } catch (e) {
    if (!expired(e)) setTimeout(() => void refresh()) // enregistré ou non ? le serveur le dira
    throw e
  } finally {
    epoch++
  }
}

/** Session finie (ou mot de passe changé) : l'écran revient à la connexion, les données quittent la page. */
function expired(e: unknown) {
  if (!(e instanceof ApiError) || e.message !== 'login') return false
  state = { ...state, reservations: [] }
  epoch++
  connection = 'login'
  emit()
  return true
}

export async function refresh() {
  const started = epoch
  try {
    const next = view === 'staff' ? (await call<{ state: BookingState }>('staff')).state : await call<BookingState>('booking')
    if (epoch === started) show(next)
  } catch (e) {
    if (epoch !== started || expired(e)) return
    connection = connection === 'ready' || connection === 'stale' ? 'stale' : 'offline'
    emit()
  }
}

/** Premier chargement puis mise à jour régulière, tant que la page est visible. */
export function connect(next: View) {
  view = next
  void refresh()
  const tick = () => {
    if (document.visibilityState === 'visible' && connection !== 'login') void refresh()
  }
  const id = setInterval(tick, REFRESH[view])
  document.addEventListener('visibilitychange', tick)
  return () => {
    clearInterval(id)
    document.removeEventListener('visibilitychange', tick)
  }
}

// La même demande renvoyée après une coupure garde son identifiant : le serveur ne l'enregistre qu'une fois.
let pending: { key: string; id: string } | null = null
function requestId(details: Details) {
  const key = JSON.stringify(details)
  if (pending?.key !== key) pending = { key, id: crypto.randomUUID() }
  return pending.id
}

export async function book(details: Details): Promise<BookResult> {
  try {
    let reservation: Reservation | null = null
    await change(async () => {
      const result = await call<{ reservation: Reservation; state: BookingState }>('booking', 'POST', { id: requestId(details), details })
      reservation = result.reservation
      return result.state
    })
    pending = null
    return reservation ? { ok: true, reservation } : { ok: false, reason: 'network' }
  } catch (e) {
    const code = e instanceof ApiError ? e.message : ''
    if (code !== 'unavailable') return { ok: false, reason: code === 'invalid' ? 'invalid' : 'network' }
    await refresh() // on montre les créneaux réels avant de redemander l'heure
    return { ok: false, reason: 'unavailable' }
  }
}

/** Action de la maison ; lève une erreur si elle n'a pas été enregistrée. */
const act = (body: Record<string, unknown>) => change(async () => (await call<{ state: BookingState }>('staff', 'POST', body)).state)

export async function saveByStaff(details: Details, id?: string) {
  await act({ action: id ? 'edit' : 'add', id: id ?? requestId(details), details })
  if (!id) pending = null
}
export const setStatus = ({ id, date }: Reservation, status: Status) => act({ action: 'status', id, date, status })
export const setClosed = (date: string, service: ServiceId, closed: boolean) => act({ action: 'closed', date, service, closed })
export const saveSettings = (settings: Settings) => act({ action: 'settings', settings })

export async function login(password: string): Promise<LoginResult> {
  try {
    await call('session', 'POST', { password })
  } catch (e) {
    const code = e instanceof ApiError ? e.message : ''
    return code === 'password' || code === 'busy' ? code : 'offline'
  }
  connection = 'loading'
  emit()
  await refresh()
  return 'ok'
}
export const logout: (() => Promise<void>) | null = async () => {
  await call('session', 'DELETE')
  expired(new ApiError('login'))
}
export const resetDemo: (() => Promise<void>) | null = null
