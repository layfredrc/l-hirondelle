import { isEmail, isPhone } from './booking.ts'
import type { PastOrder, PastReservation } from './history.ts'

/**
 * Répertoire client : il se déduit des commandes et des réservations, complétées par les clients importés d'un fichier (table `customers`).
 * Un client = un téléphone (écrit avec 0, 33 ou +33) ; à défaut, une adresse e-mail. Sans l'un ni l'autre, on ne devine pas : il reste dans l'historique.
 */
export type Customer = {
  key: string
  /** Nom, téléphone et e-mail de la dernière demande. */
  name: string
  phone: string
  email: string
  /** Note du fichier importé ; celles des réservations restent avec elles. */
  note: string
  /** Présent dans un fichier importé : ces informations-là peuvent être retirées. */
  imported: boolean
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

/** Un client tel qu'un fichier le donne. */
export type Contact = Pick<Customer, 'name' | 'phone' | 'email' | 'note'>
/** Clients envoyés au serveur en une fois, et lus en une fois pour l'export. */
export const BATCH = 500
export const EXPORT_PAGE = 5000
/** Même contrôle à l'écran et sur le serveur. */
export const validContact = (c: Contact) => c.name.length <= 80 && c.note.length <= 300 && (c.phone !== '' || c.email !== '') && (c.phone === '' || (c.phone.length <= 24 && isPhone(c.phone))) && (c.email === '' || isEmail(c.email))

/** La même règle est écrite en SQL dans gestion/server/customers.ts ; scripts/check-api.ts vérifie qu'elles s'accordent. */
export const customerKey = (phone: string, email: string) => phone.replace(/\D/g, '').replace(/^(00)?(33)?0?/, '') || email.trim().toLowerCase()

/** Montant tapé à la main : « 42 », « 42,5 » ou « 42.50 » → centimes ; null s'il est illisible, nul ou trop grand. */
export function amount(value: string): number | null {
  const m = /^(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(value.replace(/[\s€]/g, ''))
  const cents = m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : 0
  return cents > 0 ? cents : null
}

/** « 0612345678 » se lit « 06 12 34 56 78 » ; les autres formats restent tels que saisis. */
export const readablePhone = (phone: string) => (/^0\d{9}$/.test(phone.replace(/[\s.-]/g, '')) ? phone.replace(/\D/g, '').replace(/(\d\d)(?=\d)/g, '$1 ') : phone)
