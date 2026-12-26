import { useEffect, useSyncExternalStore } from 'react'
import { parisNow } from '../../src/lib/booking'
import type { Order } from '../../src/lib/order'
import { useBoard, useBoardConnection } from '../../src/lib/orderStore'

/**
 * Le bon de cuisine sort tout seul, sur l'imprimante de CET appareil (docs/impression.md). Éteint par défaut : un seul appareil imprime, celui où elle est branchée.
 * L'appareil retient les commandes déjà imprimées : recharger la page ne les réimprime pas, et celles arrivées page fermée sortent à la réouverture.
 */
const KEY = 'hirondelle:bons'
const KEEP = 500
/** `order` absent : essai d'impression. `copy` : redemandé à la main. */
export type Slip = { order?: Order; copy?: boolean }

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Commandes déjà passées par l'imprimante, ou null si cet appareil n'imprime pas. */
let memory: string[] | null = null
function done(): string[] | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]) : null
  } catch {
    return memory // stockage bloqué : le réglage vit le temps de la page
  }
}
function save(ids: string[] | null) {
  memory = ids && ids.slice(-KEEP)
  try {
    if (memory) localStorage.setItem(KEY, JSON.stringify(memory))
    else localStorage.removeItem(KEY)
  } catch {
    // stockage bloqué
  }
  emit()
}
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) emit()
})

let board: Order[] = []
const asked: Slip[] = []
let current: Slip | null = null
let running = false

const isOn = () => done() !== null
export const useAutoPrint = () => useSyncExternalStore(subscribe, isOn)
/** Le bon en cours d'impression, à poser dans la page (Bon, Slips.tsx). */
export const useSlip = () => useSyncExternalStore(subscribe, () => current)

/** Les commandes déjà à l'écran ne sortent pas : seulement les prochaines. Un essai part aussitôt. */
export function setAutoPrint(on: boolean) {
  save(on ? board.map((o) => o.id) : null)
  if (on) printSlip({})
}
export function printSlip(slip: Slip) {
  asked.push(slip)
  void run()
}

function next(): Slip | null {
  const first = asked.shift()
  if (first) return first
  const printed = done()
  if (!printed) return null
  const today = parisNow().date
  // déjà acceptée sur un autre appareil avant d'arriver ici : elle s'imprime quand même
  const order = board.filter((o) => (o.status === 'new' || o.status === 'preparing') && o.date >= today && !printed.includes(o.id)).sort((a, b) => a.number - b.number)[0]
  return order ? { order } : null
}

/** Rend la main quand le navigateur a pris le bon. Chrome bloque pendant `print()` ; Safari revient avant d'avoir fini. */
async function print(slip: Slip) {
  current = slip
  emit()
  await new Promise((r) => setTimeout(r, 50)) // le bon est dans la page
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 60_000)
    window.addEventListener('afterprint', () => { clearTimeout(timer); resolve() }, { once: true })
    window.print()
  })
  current = null
  emit()
}

/** Un bon à la fois, donc une coupe par commande. Notée « imprimée » après coup : page fermée au milieu, elle ressort plutôt que de se perdre. */
async function run() {
  if (running) return
  running = true
  const all = async () => {
    for (let slip = next(); slip; slip = next()) {
      await print(slip)
      const printed = done()
      if (slip.order && printed && !printed.includes(slip.order.id)) save([...printed, slip.order.id])
    }
  }
  try {
    // deux onglets sur le même ordinateur : le second attend, puis voit que c'est déjà fait
    await ('locks' in navigator ? navigator.locks.request(KEY, all) : all())
  } finally {
    running = false
    if (asked.length > 0) void run()
  }
}

/** Suit les commandes, quel que soit l'écran. */
export function useAutoPrinting() {
  const { orders } = useBoard()
  const connection = useBoardConnection()
  const on = useAutoPrint()
  useEffect(() => {
    if (connection !== 'ready') return
    board = orders
    if (on) void run()
  }, [orders, connection, on])
}

/**
 * Windows : ouvre le back-office dans une fenêtre qui imprime sans rien demander, sur l'imprimante par défaut.
 * Profil à part (`user-data-dir`) : sinon l'option est ignorée quand le navigateur est déjà ouvert. Les deux dernières options évitent qu'une fenêtre recouverte par la caisse soit ralentie.
 */
export const isWindows = navigator.userAgent.includes('Windows')
export const kioskCommand = () =>
  `cmd /c start "" ${navigator.userAgent.includes('Edg/') ? 'msedge' : 'chrome'} --kiosk-printing --user-data-dir="%LOCALAPPDATA%\\Hirondelle" --disable-background-timer-throttling --disable-backgrounding-occluded-windows ${window.location.origin}/#commandes`
