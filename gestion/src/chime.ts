import { useEffect, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { staffOrders } from '../../src/data/content'
import { useBoard, useBoardConnection } from '../../src/lib/orderStore'

/** Le son des nouvelles commandes : allumé par défaut, réglable par appareil. Les navigateurs le bloquent tant qu'on n'a pas touché la page. */
const KEY = 'hirondelle:son'
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

let audio: AudioContext | null = null
let on = true
try {
  on = localStorage.getItem(KEY) !== 'non'
} catch {
  // stockage bloqué : le réglage vit le temps de la page
}

function unlock() {
  audio ??= new AudioContext()
  if (audio.state !== 'running') void audio.resume().then(emit)
}
window.addEventListener('pointerdown', unlock)
window.addEventListener('keydown', unlock)

/** Trois notes montantes. */
function ring() {
  if (!on || audio?.state !== 'running') return
  const start = audio.currentTime
  for (const [i, frequency] of [660, 880, 1175].entries()) {
    const note = audio.createOscillator()
    const volume = audio.createGain()
    const at = start + i * 0.18
    note.frequency.value = frequency
    volume.gain.setValueAtTime(0.0001, at)
    volume.gain.exponentialRampToValueAtTime(0.5, at + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.5)
    note.connect(volume).connect(audio.destination)
    note.start(at)
    note.stop(at + 0.5)
  }
}

export function setSound(next: boolean) {
  on = next
  try {
    localStorage.setItem(KEY, next ? 'oui' : 'non')
  } catch {
    // stockage bloqué
  }
  emit()
  unlock()
  ring() // on entend tout de suite à quoi s'attendre
}
const read = () => (!on ? 'off' : audio?.state === 'running' ? 'on' : 'blocked')
export const useSound = (): 'on' | 'off' | 'blocked' => useSyncExternalStore(subscribe, read)

// commandes déjà vues par cet écran : seules les suivantes sonnent
let seen: Set<string> | null = null
const TOAST = 'commandes'
/**
 * Sonne à chaque nouvelle commande, quel que soit l'écran ; rend le nombre de commandes à prendre.
 * `onOrders` : le ticket s'affiche déjà, pas de message (il couvrirait les boutons).
 */
export function useArrivals(onOrders: boolean) {
  const { orders } = useBoard()
  const connection = useBoardConnection()
  const waiting = orders.filter((o) => o.status === 'new').length
  useEffect(() => {
    if (connection !== 'ready') return
    const fresh = seen ? orders.filter((o) => o.status === 'new' && !seen?.has(o.id)) : []
    seen = new Set([...(seen ?? []), ...orders.map((o) => o.id)])
    if (fresh.length === 0) return
    ring()
    const last = fresh[fresh.length - 1]
    if (!onOrders) toast(staffOrders.arrived(last.number, last.name), { id: TOAST, duration: 10_000 })
  }, [orders, connection, onOrders])
  useEffect(() => {
    if (onOrders) toast.dismiss(TOAST)
  }, [onOrders])
  useEffect(() => {
    const title = document.title.replace(/^\(\d+\) /, '')
    document.title = waiting > 0 ? `(${waiting}) ${title}` : title
  }, [waiting])
  return waiting
}
