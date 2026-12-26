import { useEffect } from 'react'
import { hours, orderDefaults } from '../data/hours'
import { takeaway } from '../data/takeaway'
import { cartTotal, inService, type OrderDetails, type OrderRefusal, type OrderResult, type OrderSettings, type OrderState, type OrderStatus, placedTotal, placeLines, type ShopState } from './order'
import { orderChange } from './changes'
import { call, codeOf, remoteStore, requestIds } from './remote'

/** Commandes sur le serveur de test (api/order.ts, gestion/api/orders.ts). Le client ne reçoit que les retraits pris et le suivi de sa commande. */
type Progress = { number: number; status: OrderStatus; date: string; time: number }
type Shop = ShopState & { progress: Progress | null }
type Answer = { state: ShopState; progress: Progress | null; /** Un e-mail de confirmation part. */ mail?: boolean }

const empty = { orders: [], paused: false, soldOut: [], closures: [], settings: orderDefaults }

let tracked: string | null = null
const shop = remoteStore<Shop>({
  initial: { ...empty, progress: null },
  load: async () => {
    const { state, progress } = await call<Answer>(tracked ? `order?id=${tracked}` : 'order')
    return { ...state, progress }
  },
  every: () => 30_000,
})
export const useShop = (): ShopState => shop.use()
export const { useConnection: useShopConnection, connect: connectShop } = shop

/** Où en est cette commande, relu avec la boutique. */
export function useProgress(id: string | null): OrderStatus | undefined {
  const { progress } = shop.use()
  useEffect(() => {
    if (tracked === id) return
    tracked = id
    void shop.refresh()
  }, [id])
  return id !== null && id === tracked ? progress?.status : undefined
}

const ids = requestIds()
const REFUSALS: OrderRefusal[] = ['invalid', 'unavailable', 'soldout', 'paused', 'minimum', 'changed']

export async function placeOrder(d: OrderDetails): Promise<OrderResult> {
  const name = d.name.trim()
  const phone = d.phone.trim()
  // sans l'adresse : corrigée après une coupure, elle remplace la première au lieu de créer une seconde commande ;
  // sans l'heure : après une coupure, le premier créneau libre a pu changer, mais c'est toujours la même commande
  const id = ids.of({ name, phone, lines: d.lines })
  try {
    let placed: Progress | null = null
    let email = ''
    await shop.change(async () => {
      const { state, progress, mail } = await call<Answer>('order', 'POST', { id, details: { ...d, name, phone }, total: cartTotal(takeaway, d.lines) })
      placed = progress
      email = mail ? d.email : ''
      tracked = id
      return { ...state, progress }
    })
    if (!placed) return { ok: false, reason: 'network' }
    ids.done()
    const lines = placeLines(takeaway, d.lines)
    return { ok: true, order: { ...(placed as Progress), id, name, phone, email, lines, total: placedTotal(lines) } }
  } catch (e) {
    const reason = REFUSALS.find((r) => r === codeOf(e))
    if (reason) await shop.refresh() // on montre l'état réel avant de redemander
    return { ok: false, reason: reason ?? 'network' }
  }
}

let waiting = false
// onglet caché : on ne relit que pendant les services, ou tant qu'une commande sonne (acceptée ailleurs, elle doit se taire ici), pour laisser la base s'endormir le reste du temps
const board = remoteStore<OrderState>({
  initial: empty,
  load: async () => {
    const { state } = await call<{ state: OrderState }>('orders')
    waiting = state.orders.some((o) => o.status === 'new')
    return state
  },
  every: () => 10_000,
  cleared: (s) => ({ ...s, orders: [] }),
  whenHidden: () => waiting || inService(hours),
})
export const { use: useBoard, useConnection: useBoardConnection, connect: connectBoard } = board

/** Action de la maison ; lève une erreur si elle n'a pas été enregistrée. */
const act = (body: Record<string, unknown>, effect?: (s: OrderState) => OrderState) => board.change(async () => (await call<{ state: OrderState }>('orders', 'POST', body)).state, effect)
export const setOrderStatus = (id: string, status: OrderStatus) => act({ action: 'status', id, status }, orderChange.status(id, status))
export const reprintTicket = (id: string) => act({ action: 'reprint', id })
export const setPaused = (paused: boolean) => act({ action: 'paused', paused }, orderChange.paused(paused))
export const setSoldOut = (item: string, soldOut: boolean) => act({ action: 'soldout', item, soldOut }, orderChange.soldOut(item, soldOut))
export const saveOrderSettings = (settings: OrderSettings) => act({ action: 'settings', settings }, orderChange.settings(settings))
export const resetOrders: (() => Promise<void>) | null = null
