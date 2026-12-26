import { type HoursRow, openingHours, WEEK } from './openStatus.ts'

/**
 * Règles de réservation, sans React ni stockage : le jour où un serveur existe, c'est lui qui doit les appliquer
 * (le navigateur ne fait qu'afficher). Dates en « AAAA-MM-JJ », heures en minutes depuis minuit, toujours à l'heure de Bordeaux.
 */
export type ServiceId = 'midi' | 'soir'
export type Status = 'confirmed' | 'seated' | 'noshow' | 'cancelled'
export type Details = { date: string; time: number; party: number; name: string; phone: string; /** Vide si pris par téléphone sans e-mail. */ email: string; note: string }
export type Reservation = Details & { id: string; status: Status; source: 'site' | 'telephone'; /** Un e-mail au client n'a pas pu partir : la maison l'appelle. */ mailFailed?: boolean }
export type Settings = {
  /** Couverts réservables en même temps. */
  seats: number
  /** Durée d'occupation d'une table (minutes). */
  duration: number
  /** Dernière arrivée, en minutes avant la fin du service. */
  lastArrival: number
  /** Au-delà, le client appelle. */
  maxParty: number
  /** Délai minimum entre la réservation en ligne et l'arrivée (minutes). */
  notice: number
}
export type BookingState = { reservations: Reservation[]; /** « date:service » */ closures: string[]; settings: Settings }
export type Now = { date: string; min: number }
export type Slot = { time: number; service: ServiceId; state: 'free' | 'full' | 'past' }
export type Refusal = 'invalid' | 'unavailable'
/** `network` : pas de réponse du serveur. */
export type BookResult = { ok: true; reservation: Reservation } | { ok: false; reason: Refusal | 'network' }

export const STEP = 15
/** Jours ouverts à la réservation en ligne, à partir d'aujourd'hui. */
export const HORIZON = 60

// --- dates ---
const utc = (date: string) => new Date(`${date}T12:00:00Z`)
const iso = (d: Date) => d.toISOString().slice(0, 10)

export function addDays(date: string, n: number) {
  const d = utc(date)
  d.setUTCDate(d.getUTCDate() + n)
  return iso(d)
}
/** Même jour, n mois plus loin, ramené au dernier jour si le mois est plus court. */
export function addMonths(date: string, n: number) {
  const [y, m, d] = date.split('-').map(Number)
  const last = new Date(Date.UTC(y, m + n, 0, 12)).getUTCDate()
  return iso(new Date(Date.UTC(y, m - 1 + n, Math.min(d, last), 12)))
}
/** 0 = lundi … 6 = dimanche. */
export const weekIndex = (date: string) => (utc(date).getUTCDay() + 6) % 7
export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(utc(date))
export const longDate = (date: string) => formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
export const isDate = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(utc(s).getTime()) && iso(utc(s)) === s

export function parisNow(now = new Date()): Now {
  const parts = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { date: `${get('year')}-${get('month')}-${get('day')}`, min: Number(get('hour')) * 60 + Number(get('minute')) }
}

// --- disponibilités ---
export const isActive = (r: Reservation) => r.status === 'confirmed' || r.status === 'seated'
export const closureKey = (date: string, service: ServiceId) => `${date}:${service}`
export const serviceOf = (time: number): ServiceId => (time < 16 * 60 ? 'midi' : 'soir')

/** Services d'un jour selon les horaires de la maison (aucun un jour de fermeture hebdomadaire). */
export function servicesOn(hours: HoursRow[], date: string): { id: ServiceId; start: number; end: number }[] {
  const { closedDays, slots } = openingHours(hours)
  if (closedDays.includes(WEEK[utc(date).getUTCDay()])) return []
  return slots.map(([start, end]) => ({ id: serviceOf(start), start, end }))
}

/** Services réellement assurés ce jour-là : les horaires, moins les fermetures décidées par la maison. */
export const openServices = (closures: string[], hours: HoursRow[], date: string) => servicesOn(hours, date).filter((s) => !closures.includes(closureKey(date, s.id)))

/** Service fini, et un autre à suivre le même jour : l'écran passe au suivant. Le dernier reste en cours jusqu'à minuit. */
export function isOver(hours: HoursRow[], date: string, service: ServiceId, now: Now) {
  const services = servicesOn(hours, date)
  const end = services.find((s) => s.id === service)?.end
  return date === now.date && end !== undefined && end <= now.min && services.some((s) => s.end > end)
}

/** Couverts assis à un instant donné. */
const seatedAt = (state: BookingState, date: string, t: number, ignoreId?: string) =>
  state.reservations.reduce((n, r) => (r.date === date && r.id !== ignoreId && isActive(r) && r.time <= t && t < r.time + state.settings.duration ? n + r.party : n), 0)

/** Moment le plus chargé entre deux heures. */
export function peak(state: BookingState, date: string, from: number, to: number, ignoreId?: string) {
  let best = { time: from, covers: 0 }
  for (let t = from; t < to; t += STEP) {
    const covers = seatedAt(state, date, t, ignoreId)
    if (covers > best.covers) best = { time: t, covers }
  }
  return best
}

/** Tous les créneaux d'un jour pour un nombre de couverts ; les services fermés n'y figurent pas. */
export function slotsOn(state: BookingState, hours: HoursRow[], date: string, party: number, now: Now, ignoreId?: string): Slot[] {
  const { seats, duration, lastArrival, notice } = state.settings
  return openServices(state.closures, hours, date).flatMap((s) => {
    const slots: Slot[] = []
    for (let time = s.start; time <= s.end - lastArrival; time += STEP) {
      const past = date < now.date || (date === now.date && time < now.min + notice)
      const full = peak(state, date, time, time + duration, ignoreId).covers + party > seats
      slots.push({ time, service: s.id, state: past ? 'past' : full ? 'full' : 'free' })
    }
    return slots
  })
}

/** Jour proposé dans le calendrier public : ouvert, dans la période, et encore au moins un créneau à venir (même complet). */
export function isBookableDay(state: BookingState, hours: HoursRow[], date: string, now: Now) {
  return date >= now.date && date <= addDays(now.date, HORIZON) && slotsOn(state, hours, date, 1, now).some((s) => s.state !== 'past')
}

/** Premier jour, à partir de `from`, où il reste une table pour ce nombre de couverts. */
export function nextFreeDay(state: BookingState, hours: HoursRow[], from: string, party: number, now: Now): string | null {
  for (let date = from < now.date ? now.date : from; date <= addDays(now.date, HORIZON); date = addDays(date, 1))
    if (slotsOn(state, hours, date, party, now).some((s) => s.state === 'free')) return date
  return null
}

export const isPhone = (s: string) => /^[+\d][\d\s.()-]+$/.test(s.trim()) && /^\d{10,15}$/.test(s.replace(/\D/g, ''))

/** Forme seulement : c'est l'envoi qui dira si l'adresse existe. */
export const isEmail = (s: string) => s.length <= 254 && /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\.]+(\.[^\s@<>()[\],;:"\\.]+)+$/.test(s)

/** Contrôle d'une demande en ligne, refait au moment d'enregistrer : le créneau a pu partir entre-temps. */
export function checkOnline(state: BookingState, hours: HoursRow[], d: Details, now: Now): Refusal | null {
  if (!d.name.trim() || !isPhone(d.phone) || !isEmail(d.email) || !isDate(d.date)) return 'invalid'
  if (!Number.isInteger(d.party) || d.party < 1 || d.party > state.settings.maxParty) return 'invalid'
  if (d.date > addDays(now.date, HORIZON)) return 'unavailable'
  return slotsOn(state, hours, d.date, d.party, now).some((s) => s.time === d.time && s.state === 'free') ? null : 'unavailable'
}
