import { type ReactNode, useDeferredValue } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { staff, staffHistory } from '../../src/data/content'
import { PAGE } from '../../src/lib/history'
import { Button } from './ui/button'
import { Card } from './ui/card'

/** Tableau, états vides et pagination, communs à l'historique et au répertoire. */
export function Paged({ result, page, onPage, onClear, children }: { page: number; onPage: (page: number) => void; onClear: (() => void) | null; result: { data?: { total: number }; isError: boolean; isPlaceholderData: boolean; refetch: () => unknown }; children: ReactNode }) {
  const total = result.data?.total
  const waiting = useDeferredValue(result.isPlaceholderData)
  if (total === undefined)
    return result.isError ? (
      <Card role="alert" className="items-start gap-3 px-6"><p>{staff.offline}</p><Button variant="outline" onClick={() => void result.refetch()}>{staff.retry}</Button></Card>
    ) : (
      <div role="status" className="h-96 rounded-xl bg-muted motion-safe:animate-pulse"><span className="sr-only">{staff.loading}</span></div>
    )
  if (total === 0) return <Card className="items-center gap-3 px-6 py-12 text-muted-foreground"><p role="status">{staffHistory.none}</p>{onClear && <Button variant="outline" onClick={onClear}>{staffHistory.clear}</Button>}</Card>
  const last = Math.ceil(total / PAGE) - 1
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div aria-busy={waiting} className={`px-2 transition-opacity ${waiting ? 'opacity-60' : ''}`}>{children}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
        <p role="status" className="text-sm text-muted-foreground tabular-nums">{staffHistory.range(page * PAGE + 1, Math.min(total, (page + 1) * PAGE), total)}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeftIcon />{staffHistory.prev}</Button>
          <Button variant="outline" size="sm" disabled={page >= last} onClick={() => onPage(page + 1)}>{staffHistory.next}<ChevronRightIcon /></Button>
        </div>
      </div>
    </Card>
  )
}
