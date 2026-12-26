import { useSyncExternalStore } from 'react'
import { invitation, orderSamples } from '../data/content'
import { orderDefaults } from '../data/hours'
import { takeaway } from '../data/takeaway'
import { parisNow } from './booking'
import { closuresNow, useBooking } from './bookingDemo'
import { orderChange } from './changes'
import type { Connection } from './bookingStore'
import { checkOrder, type Line, type Order, type OrderDetails, type OrderResult, type OrderSettings, type OrderState, type OrderStatus, pickupDays, pickupTimes, placedTotal, placeLines, type ShopState } from './order'

/** Commandes de la DÉMO : localStorage, donc propres à ce navigateur, comme bookingDemo.ts. Rien n'arrive au restaurant. Mêmes fonctions que orderApi.ts. */
const KEY = 'hirondelle:commandes-demo'

function samples(): OrderState {
  const now = parisNow()
  const empty: OrderState = { orders: [], paused: false, soldOut: [], closures: [], settings: orderDefaults }
  const date = pickupDays(empty, invitation.hours, now)[0]
  const times = date ? pickupTimes(empty, invitation.hours, date, now) : []
  const items = takeaway.flatMap((s) => s.items)
  const orders = orderSamples.flatMap((o, i): Order[] => {
    const time = times[Math.min(o.slot, times.length - 1)]
    if (time === undefined) return []
    const lines = placeLines(takeaway, o.items.flatMap((l): Line[] => {
      const item = items.find((x) => x.name === l.name)
      return item ? [{ item: item.id, choices: [], note: l.note ?? '', qty: l.qty }] : []
    }))
    return [{ id: crypto.randomUUID(), number: i + 1, date, time, name: o.name, phone: o.phone, email: '', status: o.status, lines, total: placedTotal(lines) }]
  })
  return { ...empty, orders }
}

function read(): OrderState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as OrderState) : null
  } catch {
    return null // stockage bloqué ou illisible : la démo vit en mémoire
  }
}

let state: OrderState = read() ?? samples()
const listeners = new Set<() => void>()
function commit(next: OrderState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // stockage bloqué : l'état reste en mémoire
  }
  listeners.forEach((l) => l())
}
/** Repart de la dernière version enregistrée (un autre onglet a pu écrire). */
const latest = () => read() ?? state

if (!read()) commit(state)
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = latest()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useBoard = () => useSyncExternalStore(subscribe, () => state)
/** Les fermetures se décident dans l'agenda : elles vivent avec les réservations. */
export function useShop(): ShopState {
  const board = useBoard()
  const { closures } = useBooking()
  return { ...board, closures }
}
export const useProgress = (id: string | null): OrderStatus | undefined => useBoard().orders.find((o) => o.id === id)?.status
/** Toujours prête : rien à charger. */
export const useShopConnection = (): Connection => 'ready'
export const useBoardConnection = (): Connection => 'ready'
export const connectShop = () => () => {}
export const connectBoard = () => () => {}

export async function placeOrder(d: OrderDetails): Promise<OrderResult> {
  const s = latest()
  const reason = checkOrder({ ...s, closures: closuresNow() }, takeaway, invitation.hours, d)
  if (reason) {
    commit(s)
    return { ok: false, reason }
  }
  const lines = placeLines(takeaway, d.lines)
  const order: Order = { id: crypto.randomUUID(), number: Math.max(0, ...s.orders.map((o) => o.number)) + 1, date: d.date, time: d.time, name: d.name.trim(), phone: d.phone.trim(), email: d.email, status: 'new', lines, total: placedTotal(lines) }
  commit({ ...s, orders: [...s.orders, order] })
  return { ok: true, order: { ...order, email: '' } } // rien n'est envoyé : la page n'annonce pas d'e-mail
}
export async function setOrderStatus(id: string, status: OrderStatus) {
  commit(orderChange.status(id, status)(latest()))
}
/** Pas d'imprimante en démo : `printer` absent, le bouton ne s'affiche pas. */
export async function reprintTicket(id: string) {
  void id
}
export async function setPaused(paused: boolean) {
  commit(orderChange.paused(paused)(latest()))
}
export async function setSoldOut(item: string, soldOut: boolean) {
  commit(orderChange.soldOut(item, soldOut)(latest()))
}
export async function saveOrderSettings(settings: OrderSettings) {
  commit(orderChange.settings(settings)(latest()))
}
export const resetOrders: (() => Promise<void>) | null = async () => {
  commit(samples())
}
