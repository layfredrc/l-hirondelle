import type { Customer, CustomerQuery, CustomerVisits } from './customers'
import type { Day, HistoryPage, HistoryQuery, PastOrder, PastReservation } from './history'
import { call } from './remote'

// en POST : un nom ou un téléphone cherché n'a pas à rester dans une adresse, donc dans les journaux
export const loadDays = async (from: string, to: string) => (await call<{ days: Day[] }>('history', 'POST', { view: 'days', from, to })).days
export const loadOrders = (query: HistoryQuery) => call<HistoryPage<PastOrder>>('history', 'POST', { view: 'orders', ...query })
export const loadReservations = (query: HistoryQuery) => call<HistoryPage<PastReservation>>('history', 'POST', { view: 'reservations', ...query })
export const loadCustomers = (query: CustomerQuery) => call<HistoryPage<Customer>>('history', 'POST', { view: 'customers', ...query })
export const loadCustomer = (key: string) => call<CustomerVisits>('history', 'POST', { view: 'customer', key })
