import { addDays } from './booking.ts'
import type { Order, OrderStatus } from './order.ts'
import type { Reservation, Status } from './booking.ts'

/** Activité d'un jour. Commandes et chiffre d'affaires (centimes) : tout sauf les annulées ; réservations et couverts : attendus ou arrivés. */
export type Day = { date: string; orders: number; revenue: number; cancelled: number; reservations: number; covers: number; noshow: number }
export type HistoryQuery = { page: number; /** Nom, téléphone ou numéro de commande. */ q: string; status: string }
export type PastOrder = Omit<Order, 'email' | 'mailFailed' | 'ticketLate'>
export type PastReservation = Omit<Reservation, 'email' | 'mailFailed'>
export type HistoryPage<T> = { rows: T[]; total: number }

export const PAGE = 20
export const ORDER_STATUSES: OrderStatus[] = ['new', 'preparing', 'ready', 'collected', 'cancelled']
export const STATUSES: Status[] = ['confirmed', 'seated', 'noshow', 'cancelled']

/** Recherche découpée : « n° 12 » ou « 12 » désigne une commande ; à partir de 4 chiffres, un téléphone, avec ou sans 0 ou +33. */
export function searchTerms(q: string) {
  const text = q.trim()
  const digits = /^[+\d\s.()-]+$/.test(text) ? text.replace(/\D/g, '') : ''
  const number = /^(?:n°?\s*)?(\d{1,9})$/i.exec(text)
  return { name: text.toLowerCase(), phone: digits.length >= 4 ? digits.replace(/^(?:0033|33|0)/, '') : '', number: number ? Number(number[1]) : 0 }
}

export type Totals = Omit<Day, 'date'>
export const NONE: Totals = { orders: 0, revenue: 0, cancelled: 0, reservations: 0, covers: 0, noshow: 0 }
export const add = (a: Totals, b: Totals): Totals => ({ orders: a.orders + b.orders, revenue: a.revenue + b.revenue, cancelled: a.cancelled + b.cancelled, reservations: a.reservations + b.reservations, covers: a.covers + b.covers, noshow: a.noshow + b.noshow })

/** `count` jours finissant à `to`, regroupés par `step` ; les jours sans activité comptent zéro. */
export function buckets(days: Day[], to: string, count: number, step: number): { from: string; to: string; totals: Totals }[] {
  const byDate = new Map(days.map((d) => [d.date, d]))
  return Array.from({ length: count / step }, (_, i) => {
    const from = addDays(to, 1 - count + i * step)
    const dates = Array.from({ length: step }, (_, j) => addDays(from, j))
    return { from, to: dates[step - 1], totals: dates.reduce((sum, d) => add(sum, byDate.get(d) ?? NONE), NONE) }
  })
}
