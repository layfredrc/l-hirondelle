import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { formatDate, parisNow } from '../../src/lib/booking'
import { type HistoryPage, PAGE } from '../../src/lib/history'
import { queries } from './attempt'

/** L'année seulement quand ce n'est pas la nôtre. */
export const shortDate = (date: string) => formatDate(date, { weekday: 'short', day: 'numeric', month: 'short', ...(date.slice(0, 4) === parisNow().date.slice(0, 4) ? {} : { year: 'numeric' }) })

/** La frappe attend une courte pause avant d'interroger le serveur. */
export function useSettled(value: string) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setSettled(value), 250)
    return () => clearTimeout(id)
  }, [value])
  return settled
}

/** Page affichée ; la suivante est déjà demandée, et l'ancienne reste visible en attendant. */
export function usePage<T, Q extends { page: number; q: string }>(kind: string, load: (query: Q) => Promise<HistoryPage<T>>, query: Q) {
  const result = useQuery({ queryKey: ['historique', kind, query], queryFn: () => load(query), placeholderData: keepPreviousData })
  const more = !!result.data && (query.page + 1) * PAGE < result.data.total
  const wanted = JSON.stringify(query)
  useEffect(() => {
    if (!more) return
    const current = JSON.parse(wanted) as Q
    const next = { ...current, page: current.page + 1 }
    void queries.prefetchQuery({ queryKey: ['historique', kind, next], queryFn: () => load(next) })
  }, [more, kind, load, wanted])
  return result
}
