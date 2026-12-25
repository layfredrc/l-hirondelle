import type { PastOrder, PastReservation } from './history.ts'

/**
 * Répertoire client : rien de plus en base, il se déduit des commandes et des réservations.
 * Un client = un téléphone (écrit avec 0, 33 ou +33) ; à défaut, une adresse e-mail. Sans l'un ni l'autre, on ne devine pas : il reste dans l'historique.
 */
export type Customer = {
  key: string
  /** Nom, téléphone et e-mail de la dernière demande. */
  name: string
  phone: string
  email: string
  /** Commandes non annulées et leur montant (centimes). */
  orders: number
  spent: number
  /** Tables venues ou attendues ; les absences à part. */
  bookings: number
  noshow: number
  /** Dernier passage, aujourd'hui compris, et prochain attendu. */
  last: string | null
  next: string | null
}
export type CustomerSort = 'recent' | 'loyal' | 'name'
export const SORTS: CustomerSort[] = ['recent', 'loyal', 'name']
export type CustomerQuery = { page: number; q: string; sort: CustomerSort }
/** Les dernières commandes et réservations d'un client, passées et à venir. */
export type CustomerVisits = { orders: PastOrder[]; reservations: PastReservation[] }
export const VISITS = 50

/** La même règle est écrite en SQL dans gestion/server/customers.ts ; scripts/check-api.ts vérifie qu'elles s'accordent. */
export const customerKey = (phone: string, email: string) => phone.replace(/\D/g, '').replace(/^(00)?(33)?0?/, '') || email.trim().toLowerCase()

/** Montant tapé à la main : « 42 », « 42,5 » ou « 42.50 » → centimes ; null s'il est illisible, nul ou trop grand. */
export function amount(value: string): number | null {
  const m = /^(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(value.replace(/[\s€]/g, ''))
  const cents = m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : 0
  return cents > 0 ? cents : null
}
