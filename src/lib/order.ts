import { addDays, isEmail, isPhone, type Now, openServices, parisNow, servicesOn, STEP } from './booking.ts'
import type { HoursRow } from './openStatus.ts'

/**
 * Règles de la commande à emporter, sans React ni stockage (comme booking.ts) : le serveur (api/order.ts) les réapplique.
 * Montants en centimes, heures en minutes à l'heure de Bordeaux.
 */
export type Choice = { label: string; extra: number }
/** Photo d'illustration (pas le plat de la maison) : auteur et licence toujours affichés. */
export type DishPhoto = { src: string; by: string; licence: string; href: string }
export type OrderItem = { photo?: DishPhoto; id: string; name: string; cn?: string; note?: string; spice?: number; price: number; courses: { label: string; choices: Choice[] }[] }
export type OrderSection = { id: string; label: string; items: OrderItem[] }
/** Une ligne du panier. `choices` : le choix de chaque étape d'un menu, dans l'ordre. */
export type Line = { item: string; choices: number[]; note: string; qty: number }
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'collected' | 'cancelled'
export type OrderDetails = { date: string; time: number; name: string; phone: string; email: string; lines: Line[] }
/** Noms et prix figés à la commande : changer la carte ensuite ne change pas ce que le client doit. */
export type PlacedLine = { name: string; cn?: string; choices: string[]; note: string; qty: number; unit: number }
export type Order = Omit<OrderDetails, 'lines'> & { id: string; number: number; status: OrderStatus; lines: PlacedLine[]; total: number; /** Un e-mail au client n'a pas pu partir : la maison l'appelle. */ mailFailed?: boolean; /** Le ticket de cuisine aurait déjà dû sortir. */ ticketLate?: boolean; /** Le client a reçu l'e-mail « prête » (ou il est en route). */ readySent?: boolean }
export type OrderSettings = {
  /** Temps de préparation annoncé (minutes). */
  prep: number
  /** Commandes acceptées par quart d'heure. */
  perSlot: number
  /** Montant minimum d'une commande (euros), 0 = aucun. */
  minimum: number
}
export type OrderState = { orders: Order[]; /** Commandes en ligne suspendues par la maison. */ paused: boolean; /** Plats épuisés. */ soldOut: string[]; /** Services fermés par la maison, « date:service » : ni table, ni retrait. */ closures: string[]; settings: OrderSettings; /** Absent : pas d'imprimante branchée. */ printer?: PrinterState }
/** `unknown` : elle ne nous a encore jamais appelés. */
export type PrinterState = 'ok' | 'unknown' | 'offline' | 'paper' | 'cover' | 'error'
/** Ce qu'un client a le droit de savoir des commandes des autres : les retraits déjà pris, rien de plus. */
export type ShopState = Omit<OrderState, 'orders' | 'printer'> & { orders: Pick<Order, 'date' | 'time' | 'status'>[] }
/** `changed` : la carte ou un prix a changé depuis l'ouverture de la page. */
export type OrderRefusal = 'invalid' | 'unavailable' | 'soldout' | 'paused' | 'minimum' | 'changed'
export type OrderResult = { ok: true; order: Order } | { ok: false; reason: OrderRefusal | 'network' }

/** L'étape d'avant, pour revenir en arrière. Une commande rétablie est acceptée d'office : la maison vient de s'en occuper, inutile de sonner. */
const PREVIOUS: Record<OrderStatus, OrderStatus | null> = { new: null, preparing: 'new', ready: 'preparing', collected: 'ready', cancelled: 'preparing' }
export const previousStatus = (status: OrderStatus) => PREVIOUS[status]

export const MAX_QTY = 20
export const NOTE_MAX = 200
export const MAX_LINES = 40
/** Jours ouverts à la commande, aujourd'hui compris. */
export const ORDER_DAYS = 7

export const euros = (cents: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
/** « 20,90 € » → 2090 ; null si le prix n'est pas confirmé. */
export function cents(price?: string): number | null {
  const m = /^(\d+)(?:,(\d{1,2}))?\s*€$/.exec(price?.trim() ?? '')
  return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : null
}
/** « Canard au curry rouge (+ 2 €) » → supplément à part. */
export function choice(text: string): Choice {
  const m = /^(.*?)\s*\(\+\s*([\d,]+\s*€)\)$/.exec(text)
  return m ? { label: m[1], extra: cents(m[2]) ?? 0 } : { label: text, extra: 0 }
}

export const findItem = (menu: OrderSection[], id: string) => menu.flatMap((s) => s.items).find((i) => i.id === id)
export const unitPrice = (item: OrderItem, choices: number[]) => item.courses.reduce((sum, c, i) => sum + (c.choices[choices[i]]?.extra ?? 0), item.price)
export const cartTotal = (menu: OrderSection[], lines: Line[]) => lines.reduce((sum, l) => {
  const item = findItem(menu, l.item)
  return item ? sum + unitPrice(item, l.choices) * l.qty : sum
}, 0)
export const cartCount = (lines: Line[]) => lines.reduce((n, l) => n + l.qty, 0)

const sameLine = (a: Line, b: Line) => a.item === b.item && a.note === b.note && a.choices.join() === b.choices.join()
/** Le même plat, avec les mêmes choix, s'ajoute à la ligne existante. */
export function addLine(lines: Line[], line: Line): Line[] {
  const at = lines.findIndex((l) => sameLine(l, line))
  return at < 0 ? [...lines, line] : lines.map((l, i) => (i === at ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l))
}

/** Heures de retrait encore libres un jour donné. Dernier retrait : la fin du service. */
export function pickupTimes(state: ShopState, hours: HoursRow[], date: string, now: Now): number[] {
  if (state.paused || date < now.date || date >= addDays(now.date, ORDER_DAYS)) return []
  return openServices(state.closures, hours, date).flatMap((s) => {
    const times: number[] = []
    for (let t = s.start + Math.ceil(state.settings.prep / STEP) * STEP; t <= s.end; t += STEP) {
      const taken = state.orders.filter((o) => o.date === date && o.time === t && o.status !== 'cancelled').length
      if ((date > now.date || t >= now.min + state.settings.prep) && taken < state.settings.perSlot) times.push(t)
    }
    return times
  })
}
export const pickupDays = (state: ShopState, hours: HoursRow[], now: Now) =>
  Array.from({ length: ORDER_DAYS }, (_, i) => addDays(now.date, i)).filter((d) => pickupTimes(state, hours, d, now).length > 0)
/** Premier retrait possible (« dès que possible »). */
export function firstPickup(state: ShopState, hours: HoursRow[], now: Now) {
  const date = pickupDays(state, hours, now)[0]
  return date ? { date, time: pickupTimes(state, hours, date, now)[0] } : null
}

/** Pendant un service, ou dans l'heure qui précède : le moment où la maison doit répondre. */
export const inService = (hours: HoursRow[], now: Now = parisNow()) => servicesOn(hours, now.date).some((s) => now.min >= s.start - 60 && now.min <= s.end)

export const validLine = (menu: OrderSection[], l: Line) => {
  const item = findItem(menu, l.item)
  return !!item && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_QTY && l.note.length <= NOTE_MAX
    && l.choices.length === item.courses.length && item.courses.every((c, i) => c.choices[l.choices[i]] !== undefined)
}
/** Contrôle refait au moment d'enregistrer : plat épuisé ou heure prise entre-temps. */
export function checkOrder(state: ShopState, menu: OrderSection[], hours: HoursRow[], d: OrderDetails, now: Now = parisNow()): OrderRefusal | null {
  if (state.paused) return 'paused'
  if (!d.name.trim() || !isPhone(d.phone) || !isEmail(d.email) || d.lines.length === 0 || d.lines.length > MAX_LINES || !d.lines.every((l) => validLine(menu, l))) return 'invalid'
  if (d.lines.some((l) => state.soldOut.includes(l.item))) return 'soldout'
  if (cartTotal(menu, d.lines) < state.settings.minimum * 100) return 'minimum'
  return pickupTimes(state, hours, d.date, now).includes(d.time) ? null : 'unavailable'
}

export const placeLines = (menu: OrderSection[], lines: Line[]): PlacedLine[] => lines.flatMap((l) => {
  const item = findItem(menu, l.item)
  return item ? [{ name: item.name, cn: item.cn, choices: item.courses.map((c, i) => c.choices[l.choices[i]].label), note: l.note.trim(), qty: l.qty, unit: unitPrice(item, l.choices) }] : []
})
export const placedTotal = (lines: PlacedLine[]) => lines.reduce((sum, l) => sum + l.unit * l.qty, 0)
