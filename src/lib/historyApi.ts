import { BATCH, type Contact, type Customer, type CustomerQuery, type CustomerVisits } from './customers'
import type { Day, HistoryPage, HistoryQuery, PastOrder, PastReservation } from './history'
import { call } from './remote'

// en POST : un nom ou un téléphone cherché n'a pas à rester dans une adresse, donc dans les journaux
export const loadDays = async (from: string, to: string) => (await call<{ days: Day[] }>('history', 'POST', { view: 'days', from, to })).days
export const loadOrders = (query: HistoryQuery) => call<HistoryPage<PastOrder>>('history', 'POST', { view: 'orders', ...query })
export const loadReservations = (query: HistoryQuery) => call<HistoryPage<PastReservation>>('history', 'POST', { view: 'reservations', ...query })
export const loadCustomers = (query: CustomerQuery) => call<HistoryPage<Customer>>('history', 'POST', { view: 'customers', ...query })
export const loadCustomer = (key: string) => call<CustomerVisits>('history', 'POST', { view: 'customer', key })
/** Tout le répertoire, page par page (export, et clients déjà connus à l'import). */
export async function loadDirectory(): Promise<Customer[]> {
  const all: Customer[] = []
  for (let page = 0; ; page++) {
    const { rows, total } = await call<HistoryPage<Customer>>('history', 'POST', { view: 'directory', page })
    all.push(...rows)
    if (rows.length === 0 || all.length >= total) return all
  }
}
/** Par paquets. Un paquet renvoyé après une coupure ne crée pas de doublon. */
export async function importCustomers(contacts: Contact[], progress: (done: number) => void = () => undefined) {
  for (let i = 0; i < contacts.length; i += BATCH) {
    await call('customers', 'POST', { action: 'import', contacts: contacts.slice(i, i + BATCH) })
    progress(Math.min(contacts.length, i + BATCH))
  }
}
export async function removeCustomers(keys: string[]) {
  for (let i = 0; i < keys.length; i += BATCH) await call('customers', 'POST', { action: 'remove', keys: keys.slice(i, i + BATCH) })
}
export const resetCustomers: (() => Promise<void>) | null = null
