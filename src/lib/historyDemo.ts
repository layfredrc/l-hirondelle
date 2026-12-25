import { bookingSamples, invitation, orderSamples } from '../data/content'
import { takeaway } from '../data/takeaway'
import { addDays, parisNow, type Reservation, servicesOn } from './booking'
import { type Contact, type Customer, customerKey, type CustomerQuery, type CustomerVisits, VISITS } from './customers'
import { type Day, type HistoryPage, type HistoryQuery, NONE, PAGE, type PastOrder, type PastReservation, searchTerms } from './history'
import { type OrderState, placedTotal, placeLines } from './order'

/** Historique FICTIF de la démo : toujours le même pour une date donnée, complété par ce que le visiteur fait dans la démo. */
function past() {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]
  const items = takeaway.flatMap((s) => s.items).filter((i) => i.courses.length === 0)
  const orders: PastOrder[] = []
  const reservations: PastReservation[] = []
  const today = parisNow().date
  for (let back = 182; back > 0; back--) {
    const date = addDays(today, -back)
    for (const s of servicesOn(invitation.hours, date)) {
      const busy = s.id === 'soir' ? 1.6 : 1
      for (let n = Math.floor(random() * 4 * busy); n > 0; n--) {
        const { name, phone } = pick(orderSamples)
        const lines = placeLines(takeaway, Array.from({ length: 1 + Math.floor(random() * 3) }, () => ({ item: pick(items).id, choices: [], note: '', qty: 1 + Math.floor(random() * 2) })))
        orders.push({ id: `c${orders.length}`, number: 0, date, time: s.start + 30 + 15 * Math.floor(random() * 6), name, phone, lines, total: placedTotal(lines), status: random() < 0.06 ? 'cancelled' : 'collected' })
      }
      for (let n = Math.floor(random() * 5 * busy); n > 0; n--) {
        const { name, phone, party, source } = pick(bookingSamples)
        const r = random()
        reservations.push({ id: `r${reservations.length}`, date, time: s.start + 15 * Math.floor(random() * 7), party, name, phone, note: '', source, status: r < 0.05 ? 'noshow' : r < 0.11 ? 'cancelled' : 'seated' })
      }
    }
  }
  return { orders, reservations }
}
const invented = past()

function stored<T>(key: string, pick: (s: never) => T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? pick(JSON.parse(raw) as never) : []
  } catch {
    return []
  }
}
const orders = () => [...invented.orders, ...stored('hirondelle:commandes-demo', (s: OrderState) => s.orders)]
const reservations = () => [...invented.reservations, ...stored('hirondelle:reservations-demo', (s: { reservations: Reservation[] }) => s.reservations)]

export async function loadDays(from: string, to: string): Promise<Day[]> {
  const days = new Map<string, Day>()
  const on = (date: string) => days.get(date) ?? days.set(date, { date, ...NONE }).get(date)!
  for (const o of orders()) {
    if (o.date < from || o.date > to) continue
    if (o.status === 'cancelled') on(o.date).cancelled++
    else {
      on(o.date).orders++
      on(o.date).revenue += o.total
    }
  }
  for (const r of reservations()) {
    if (r.date < from || r.date > to) continue
    if (r.status === 'noshow') on(r.date).noshow++
    else if (r.status !== 'cancelled') {
      on(r.date).reservations++
      on(r.date).covers += r.party
    }
  }
  return [...days.values()]
}

function page<T extends { date: string; time: number; name: string; phone: string; status: string; number?: number }>(all: T[], { page, q, status }: HistoryQuery): HistoryPage<T> {
  const { name, phone, number } = searchTerms(q)
  const today = parisNow().date
  const rows = all
    .filter((x) => x.date <= today && (!status || x.status === status) && (!name || x.name.toLowerCase().includes(name) || (phone !== '' && x.phone.replace(/\D/g, '').includes(phone)) || (number > 0 && x.number === number)))
    .sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time)
  return { rows: rows.slice(page * PAGE, (page + 1) * PAGE), total: rows.length }
}
export const loadOrders = async (query: HistoryQuery): Promise<HistoryPage<PastOrder>> => page(orders(), query)
export const loadReservations = async (query: HistoryQuery): Promise<HistoryPage<PastReservation>> => page(reservations(), query)

// --- répertoire client : mêmes règles que gestion/server/customers.ts
const IMPORTED = 'hirondelle:clients-demo'
const imported = () => stored<Contact>(IMPORTED, (list: Contact[]) => list)
const keep = (list: Contact[]) => localStorage.setItem(IMPORTED, JSON.stringify(list))
type Person = { phone: string; email?: string }
const keyOf = (x: Person) => customerKey(x.phone, x.email ?? '')

function directory(): Customer[] {
  const today = parisNow().date
  const all = new Map<string, Customer>()
  const meet = (x: Person & { name: string; date: string }, active: boolean) => {
    const key = keyOf(x)
    if (!key) return null
    const c = all.get(key) ?? { key, name: '', phone: '', email: '', note: '', imported: false, orders: 0, spent: 0, bookings: 0, noshow: 0, last: null, next: null }
    all.set(key, c)
    Object.assign(c, { name: x.name, phone: x.phone || c.phone, email: x.email || c.email })
    if (active && x.date <= today && (!c.last || x.date > c.last)) c.last = x.date
    if (active && x.date > today && (!c.next || x.date < c.next)) c.next = x.date
    return c
  }
  for (const o of orders()) {
    const c = meet(o, o.status !== 'cancelled')
    if (!c || o.status === 'cancelled') continue
    c.orders++
    c.spent += o.total
  }
  for (const r of reservations()) {
    const active = r.status === 'confirmed' || r.status === 'seated'
    const c = meet(r, active)
    if (!c) continue
    if (active) c.bookings++
    if (r.status === 'noshow') c.noshow++
  }
  for (const x of imported()) {
    const c = meet({ ...x, name: x.name || all.get(keyOf(x))?.name || '', date: '' }, false)
    if (c) Object.assign(c, { note: x.note, imported: true })
  }
  return [...all.values()]
}

const ORDER: Record<CustomerQuery['sort'], (a: Customer, b: Customer) => number> = {
  recent: (a, b) => (b.last ?? b.next ?? '').localeCompare(a.last ?? a.next ?? ''),
  loyal: (a, b) => b.orders + b.bookings - a.orders - a.bookings,
  name: () => 0,
}
export async function loadCustomers({ page, q, sort }: CustomerQuery): Promise<HistoryPage<Customer>> {
  const { name, phone } = searchTerms(q)
  const rows = directory()
    .filter((c) => !name || c.name.toLowerCase().includes(name) || c.email.toLowerCase().includes(name) || (phone !== '' && c.phone !== '' && c.key.includes(phone)))
    .sort((a, b) => ORDER[sort](a, b) || a.name.localeCompare(b.name, 'fr'))
  return { rows: rows.slice(page * PAGE, (page + 1) * PAGE), total: rows.length }
}
export async function loadCustomer(key: string): Promise<CustomerVisits> {
  const mine = <T extends Person & { date: string; time: number }>(all: T[]) =>
    all.filter((x) => keyOf(x) === key).sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time).slice(0, VISITS)
  return { orders: mine(orders()), reservations: mine(reservations()) }
}
export const loadDirectory = async (): Promise<Customer[]> => directory().sort((a, b) => a.name.localeCompare(b.name, 'fr'))
export async function importCustomers(contacts: Contact[], progress: (done: number) => void = () => undefined) {
  const all = new Map(imported().map((c) => [keyOf(c), c]))
  for (const c of contacts) {
    const old = all.get(keyOf(c))
    all.set(keyOf(c), { name: c.name || old?.name || '', phone: c.phone || old?.phone || '', email: c.email || old?.email || '', note: c.note || old?.note || '' })
  }
  keep([...all.values()])
  progress(contacts.length)
}
export async function removeCustomers(keys: string[]) {
  keep(imported().filter((c) => !keys.includes(keyOf(c))))
}
export const resetCustomers: (() => Promise<void>) | null = async () => keep([])
