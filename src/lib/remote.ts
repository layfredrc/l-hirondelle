import { useSyncExternalStore } from 'react'
import type { Connection } from './bookingStore'

export class ApiError extends Error {}
export const codeOf = (e: unknown) => (e instanceof ApiError ? e.message : '')

export async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await response.json()) as T & { error?: string }
  if (!response.ok) throw new ApiError(data.error ?? 'server')
  return data
}

/**
 * État tenu par le serveur, relu régulièrement tant que l'écran est visible.
 * `cleared` : ce qu'il en reste quand la session de la maison est finie (les données quittent la page).
 * `whenHidden` : relire aussi onglet caché (alerte des commandes).
 */
export function remoteStore<S>({ initial, load, every, cleared = (s) => s, whenHidden = () => false }: { initial: S; load: () => Promise<S>; every: () => number; cleared?: (s: S) => S; whenHidden?: () => boolean }) {
  let base = initial // dernière réponse du serveur
  let effects: ((s: S) => S)[] = [] // actions en route
  let state = initial // ce qu'on affiche : la réponse, plus les actions en route
  let connection: Connection = 'loading'
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }

  const render = () => {
    state = effects.reduce((s, effect) => effect(s), base)
  }
  function show(next: S) {
    base = next
    render()
    connection = 'ready'
    emit()
  }

  // Avance au début et à la fin de chaque action : une lecture qui en a croisé une peut être périmée, on ne l'affiche pas.
  let epoch = 0

  /** Session finie (ou mot de passe changé) : l'écran revient à la connexion. */
  function expire() {
    base = cleared(base)
    render()
    epoch++
    connection = 'login'
    emit()
  }
  function expired(e: unknown) {
    if (codeOf(e) !== 'login') return false
    expire()
    return true
  }

  async function refresh() {
    const started = epoch
    try {
      const next = await load()
      if (epoch === started) show(next)
    } catch (e) {
      if (epoch !== started || expired(e)) return
      connection = connection === 'ready' || connection === 'stale' ? 'stale' : 'offline'
      emit()
    }
  }

  // Une action à la fois, dans l'ordre des clics : chaque réponse contient donc aussi les précédentes.
  let queue: Promise<unknown> = Promise.resolve()

  /** `effect` : ce que l'action change, affiché tout de suite ; retiré si le serveur la refuse. */
  function change(request: () => Promise<S>, effect?: (s: S) => S): Promise<void> {
    const settle = () => {
      if (effect) effects = effects.filter((e) => e !== effect)
      render()
    }
    if (effect) {
      effects = [...effects, effect]
      render()
      emit()
    }
    const run = async () => {
      const mine = ++epoch
      try {
        const next = await request()
        if (epoch === mine) base = next
        else setTimeout(() => void refresh()) // session finie entre-temps : on relit
        settle()
        if (epoch === mine) connection = 'ready'
        emit()
      } catch (e) {
        settle()
        emit()
        if (!expired(e)) setTimeout(() => void refresh()) // enregistré ou non ? le serveur le dira
        throw e
      } finally {
        epoch++
      }
    }
    const result = queue.then(run)
    queue = result.catch(() => {})
    return result
  }

  /** Premier chargement puis mise à jour régulière, partagés par tous les blocs de la page qui lisent cet état. */
  let users = 0
  let stop = () => {}
  function connect() {
    if (users++ === 0) stop = start()
    return () => {
      if (--users === 0) stop()
    }
  }
  function start() {
    void refresh()
    const tick = () => {
      if (connection !== 'login' && (document.visibilityState === 'visible' || whenHidden())) void refresh()
    }
    const id = setInterval(tick, every())
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }

  return {
    use: () => useSyncExternalStore(subscribe, () => state),
    useConnection: () => useSyncExternalStore(subscribe, () => connection),
    refresh,
    change,
    connect,
    expire,
    loading: () => {
      connection = 'loading'
      emit()
    },
  }
}

/** La même demande renvoyée après une coupure garde son identifiant : le serveur ne l'enregistre qu'une fois. */
export function requestIds() {
  let pending: { key: string; id: string } | null = null
  return {
    of: (content: unknown) => {
      const key = JSON.stringify(content)
      if (pending?.key !== key) pending = { key, id: crypto.randomUUID() }
      return pending.id
    },
    done: () => {
      pending = null
    },
  }
}
