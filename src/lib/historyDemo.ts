import { bookingSamples, invitation, orderSamples } from '../data/content'
import { takeaway } from '../data/takeaway'
import { addDays, parisNow, type Reservation, servicesOn } from './booking'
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
